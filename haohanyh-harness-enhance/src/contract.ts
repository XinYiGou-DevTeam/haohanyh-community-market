// Type-only imports pin the page compiler to the same DTOs and request schemas as Harness.
import type { PageArgs, Method } from '@shared/services/enhance/pageApi.js'
import type { PageViews, transcript } from '@shared/services/enhance/pageViews.js'
import type { Preview } from '@shared/services/enhance/sessionProjection.js'
import type { UsageRow } from '@shared/services/enhance/usageView.js'
import type { Result, ElementInfo } from '@shared/services/enhance/automation/library.js'
export type { PageArgs, Method, PageViews }
export const api = '1.0.0'
type Results = {
  'security.read': PageViews['security']
  'usage.list': { rows: UsageRow[]; next?: PageArgs['usage.list']['after'] }
  'usage.backfill': number
  'session.previews': Preview[]
  'session.turns': Awaited<ReturnType<typeof transcript>>
  'session.remove': boolean
  'session.export': boolean
  'assistant.run': Result[]
  'assistant.trial': Result[]
  'assistant.pick': ElementInfo
  'assistant.check': ElementInfo
  'mcp.call': { status: string; content: string }
  'mcp.save': boolean
  'mcp.import': boolean
  'mcp.remove': boolean
  'model.review': string
  'browser.patch': boolean
  'config.patch': boolean
  'skill.read': string
  'skill.save': boolean
  'skill.enable': boolean
  'skill.remove': boolean
  'clipboard.copy': boolean
  'clipboard.paste': string
}
export type Reply<K extends Method> = K extends keyof Results ? Results[K] : void
