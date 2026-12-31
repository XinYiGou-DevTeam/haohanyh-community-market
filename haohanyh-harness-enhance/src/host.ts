import { create } from 'zustand'
import { configureTranslationLocale, getMessageTranslator } from '@shared/i18n/messages.js'
import type { Capability } from '@shared/services/enhance/versions.js'
import type { EnhanceTab } from '@shared/services/enhance/slash.js'
import type { Library } from '@shared/services/enhance/browser/library.js'
import type { Config } from '@shared/services/enhance/state.js'
import { api, type Method, type PageArgs, type PageViews, type Reply } from './contract.js'
export type { Preferences, Range } from '@shared/services/enhance/state.js'
export type { Site } from '@shared/services/enhance/browser/client.js'
export type { Skill } from '@shared/services/harness/skills.js'
export type Server = PageViews['enhance']['servers'][number]
declare global {
  interface Window {
    enhancePort: MessagePort
  }
}
const port = window.enhancePort
Reflect.deleteProperty(window, 'enhancePort')
let seq = 0
const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>()
const progress = new Set<(event: { index: number; n: number; status: string }) => void>()
export function onProgress(fn: Parameters<typeof progress.add>[0]) {
  progress.add(fn)
  return () => progress.delete(fn)
}
export function call<K extends Method>(
  method: K,
  params: PageArgs[K],
  signal?: AbortSignal
): Promise<Reply<K>> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted()
    const id = ++seq
    const stop = () => {
      void call('cancel', { request: id })
      pending.delete(id)
      reject(Error('Cancelled'))
    }
    signal?.addEventListener('abort', stop, { once: true })
    const clear = () => signal?.removeEventListener('abort', stop)
    pending.set(id, {
      resolve: (v) => {
        clear()
        resolve(v as Reply<K>)
      },
      reject: (e) => {
        clear()
        reject(e)
      },
    })
    port.postMessage({ id, api, method, params: JSON.parse(JSON.stringify(params)) })
  })
}
const view = create<PageViews>(() => ({}) as PageViews)
export const useSecurity = () => view((v) => v.security)
export const useChatStore = <T>(select: (chat: PageViews['chat']) => T) =>
  view((v) => select(v.chat))
export const useLinks = <T>(select: (mcp: PageViews['mcp']) => T) => view((v) => select(v.mcp))
export function useWorkspace<T = PageViews['workspaces']>(
  select?: (work: PageViews['workspaces']) => T
) {
  return view((v) => (select ? select(v.workspaces) : (v.workspaces as T)))
}
export function useBrowser<T = PageViews['companion']>(
  select?: (browser: PageViews['companion']) => T
) {
  return view((v) => (select ? select(v.companion) : (v.companion as T)))
}
export function useSettings<T = PageViews['preferences']>(
  select?: (s: PageViews['preferences']) => T
) {
  return view((v) => (select ? select(v.preferences) : (v.preferences as T)))
}
export const useTheme = () => useSettings((s) => s.theme)
export const useTranslate = () => getMessageTranslator(useSettings((s) => s.locale))
const alerts = create<{ message: string }>(() => ({ message: '' }))
export const useAlert = () => alerts((s) => s.message)
let timer = 0
export function showToast(value: string | { key: 'copyFailed' }) {
  alerts.setState({
    message:
      typeof value === 'string'
        ? value
        : getMessageTranslator(view.getState().preferences.locale)(value.key),
  })
  clearTimeout(timer)
  timer = window.setTimeout(() => alerts.setState({ message: '' }), 4000)
}
const access = { current: true }
type PageState = PageViews['enhance'] & { access: typeof access }
export const useEnhance = create<PageState>(() => ({}) as PageState)
export const state = useEnhance.getState
export const can = (key: Capability, grant = access) =>
  grant === access && grant.current && view.getState().security.capabilities.includes(key)
export const canOpen = (tab: EnhanceTab, grant = access) =>
  can(tab === 'scripts' || tab === 'settings' || tab === 'extensions' ? tab : 'base', grant)
export const canNavigate = (tab: EnhanceTab) =>
  can('settings') &&
  canOpen(tab) &&
  (!['scripts', 'extensions'].includes(tab) || can('integration'))
// Rebase edits still awaiting their transaction result over the most recent host view.
const edits = new Map<number, (s: PageState) => PageState>()
let serial = 0
function refreshView() {
  let next: PageState = { ...view.getState().enhance, access }
  for (const edit of edits.values()) {
    next = edit(next)
  }
  useEnhance.setState(next, true)
}
async function edit(apply: (s: PageState) => PageState, write: () => Promise<boolean>) {
  const id = ++serial
  edits.set(id, apply)
  refreshView()
  try {
    if (!(await write())) {
      throw Error('Save failed / 保存失败')
    }
    return true
  } catch (e) {
    showToast(String(e))
    return false
  } finally {
    edits.delete(id)
    refreshView()
  }
}
export function updateServer({ id, name, url, enabled, disabled }: Server) {
  return edit(
    (s) => ({
      ...s,
      servers: s.servers.map((row) => (row.id === id ? { ...row, enabled, disabled } : row)),
    }),
    () => call('mcp.save', { id, name, url, enabled, disabled, keepToken: true })
  )
}
export function change(patch: Partial<Omit<Config, 'servers'>>) {
  return edit(
    (s) => ({ ...s, ...patch }),
    () =>
      call(
        'config.patch',
        ('columns' in patch && !patch.columns
          ? { ...patch, columns: null }
          : patch) as PageArgs['config.patch']
      )
  )
}
export function saveBrowser(patch: Partial<Library>) {
  return edit(
    (s) => ({ ...s, browser: { ...s.browser, ...patch } }),
    () => call('browser.patch', patch as PageArgs['browser.patch'])
  )
}
export const saveSkill = (text: string, source: string, previous?: { id: string }) =>
  call('skill.save', { text, source, id: previous?.id })
export const removeSkill = (id: string) => call('skill.remove', { id })
export const skillSource = (id: string) => call('skill.read', { id })
export const setSkillEnabled = (id: string, enabled: boolean) =>
  edit(
    (s) => ({ ...s, skills: s.skills.map((row) => (row.id === id ? { ...row, enabled } : row)) }),
    () => call('skill.enable', { id, enabled })
  )
export async function usageRows(start: number, end: number, active: () => boolean) {
  const rows: Reply<'usage.list'>['rows'] = []
  let after: PageArgs['usage.list']['after']
  do {
    const page = await call('usage.list', { start, end, after })
    rows.push(...page.rows)
    after = page.next
  } while (active() && after)
  return rows
}
export const backfillUsage = (signal: AbortSignal) => call('usage.backfill', {}, signal)
export const selectSession = (id: string) => call('session.open', { id })
export const copyText = (text: string) => call('clipboard.copy', { text }).catch(() => false)
export const refresh = () => call('assistant.refresh', {})
export function connect() {
  void call('assistant.watch', { enabled: true })
  return () => {
    void call('assistant.watch', { enabled: false })
  }
}
export const apply = (states: Record<string, boolean>, mode: PageArgs['assistant.apply']['mode']) =>
  call('assistant.apply', { states, mode })
export function command(
  type: 'settings' | 'disconnect' | 'options' | 'revoke',
  data?: string | { id: string }
) {
  if (type === 'options' && typeof data === 'string') {
    return call('assistant.options', { id: data })
  }
  if (type === 'revoke' && typeof data === 'object') {
    return call('assistant.revoke', data)
  }
  return type === 'settings'
    ? call('assistant.settings', {})
    : type === 'disconnect'
      ? call('assistant.disconnect', {})
      : undefined
}
export function initialize(mount: (tab?: EnhanceTab) => void) {
  let ready = false
  port.onmessage = ({ data }) => {
    if (data.views && data.api === api) {
      const next: PageViews = data.views
      const { theme, locale } = next.preferences
      const { documentElement, body } = document
      documentElement.style.colorScheme = theme
      documentElement.lang = locale
      body.classList.toggle('dark', theme === 'dark')
      body.classList.toggle('light', theme === 'light')
      body.toggleAttribute('data-ds-dark-theme', theme === 'dark')
      // Preserve array identities across unrelated store changes, including preview scans.
      const old = view.getState()
      for (const k of Object.keys(next) as (keyof PageViews)[]) {
        if (JSON.stringify(next[k]) === JSON.stringify(old[k])) {
          Object.assign(next, { [k]: old[k] })
        }
      }
      view.setState(next, true)
      refreshView()
      if (!ready) {
        ready = true
        configureTranslationLocale(() => view.getState().preferences.locale)
        mount(data.tab)
      }
    } else if (data.progress) {
      for (const listener of progress) {
        listener(data.progress)
      }
    } else {
      const task = pending.get(data.id)
      pending.delete(data.id)
      if (data.error) {
        task?.reject(Error(data.error))
      } else {
        task?.resolve(data.result)
      }
    }
  }
  window.addEventListener(
    'pagehide',
    () => {
      access.current = false
      port.close()
    },
    { once: true }
  )
  port.postMessage({ ready: api })
}
