import { useEffect, useRef, useState } from 'react'
import { usageRows, call, can, useEnhance } from '@page/host.js'
import type { SessionSummary } from '@shared/services/chat/types.js'
import type { Preview } from '@shared/services/enhance/sessionView.js'
import { summarize } from '@shared/services/enhance/usageView.js'
import type { Reply } from './contract.js'
// Read small batches without selecting chats, connecting workspaces or retaining full sessions.
export function usePreviews(sessions: SessionSummary[]) {
  const access = useEnhance((s) => s.access)
  const previous = useRef(new WeakMap<SessionSummary, Preview>())
  const [data, set] = useState({ index: new Map<string, Preview>(), loading: true, failed: false })
  useEffect(() => {
    let active = true
    const current = () => active && !!access && can('review', access)
    async function scan() {
      const index = new Map<string, Preview>()
      const pending: SessionSummary[] = []
      for (const row of sessions) {
        const known = previous.current.get(row)
        if (known) {
          index.set(row.id, known)
        } else {
          pending.push(row)
        }
      }
      let failed = false
      if (current()) {
        set({ index: new Map(index), loading: !!pending.length, failed })
      }
      for (let i = 0; i < pending.length && current(); i += 12) {
        if (i) {
          await new Promise((resolve) => setTimeout(resolve, 12))
          if (!current()) return
        }
        const batch = pending.slice(i, i + 12)
        try {
          const previews = await call('session.previews', { ids: batch.map((r) => r.id) })
          if (!current()) {
            return
          }
          batch.forEach((row, k) => {
            previous.current.set(row, previews[k])
            index.set(row.id, previews[k])
          })
        } catch {
          failed = true
        }
        if (current() && (i === 0 || i % 96 === 0 || i + 12 >= pending.length)) {
          set({ index: new Map(index), loading: i + 12 < pending.length, failed })
        }
      }
    }
    if (current()) {
      void scan()
    } else {
      set({ index: new Map(), loading: false, failed: false })
    }
    return () => {
      active = false
    }
  }, [access, sessions])
  return data
}

export function useSessionDetail(id: string) {
  const [stored, set] = useState<Reply<'session.turns'> | null>()
  useEffect(() => {
    let active = true
    void call('session.turns', { id })
      .then((value) => {
        if (active) {
          set(value)
        }
      })
      .catch(() => {
        if (active) {
          set(null)
        }
      })
    return () => {
      active = false
    }
  }, [id])
  return stored
}

export function useSessionUsage(id: string, created: number) {
  const revision = useEnhance((s) => s.revision)
  const access = useEnhance((s) => s.access)
  const [usage, set] = useState<ReturnType<typeof summarize> & { lastRequest: number }>()
  useEffect(() => {
    let active = true
    if (!access || !can('review', access)) {
      return
    }
    void usageRows(created, Number.MAX_SAFE_INTEGER, () => active)
      .then((rows) => {
        if (active && can('review', access)) {
          const requests = rows.filter((r) => r.sessionId === id)
          const lastRequest = requests.reduce(
            (time, r) => Math.max(time, r.time + (r.durationMs ?? 0)),
            0
          )
          set({ ...summarize(requests), lastRequest })
        }
      })
      .catch(() => {
        if (active) {
          set(undefined)
        }
      })
    return () => {
      active = false
    }
  }, [access, id, created, revision])
  return usage
}
