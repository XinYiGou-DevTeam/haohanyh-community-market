import { useState, useRef } from 'react'
import { Modal } from '@shared/components/base/Modal.js'
import { useText } from './common.js'
import s from './Browser.module.css'
export function useQuestion() {
  const input = useRef<HTMLInputElement>(null)
  const l = useText(),
    [q, set] = useState<{ title: string; initial?: string; done: (v: string | null) => void }>()
  function ask(title: string, initial?: string) {
    return new Promise<string | null>((done) => set({ title, initial, done }))
  }
  function close(v: string | null) {
    q?.done(v)
    set(undefined)
  }
  const dialog = q && (
    <Modal className={s.dialog} title={q.title} onClose={() => close(null)} closable>
      <div>
        {q.initial !== undefined && (
          <input
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing)
                close(event.currentTarget.value)
            }}
            ref={input}
            aria-label={q.title}
            maxLength={100}
            defaultValue={q.initial}
          />
        )}
        <div className={s.row}>
          <button
            className={s.primary}
            type="button"
            onClick={() => close(input.current?.value ?? 'yes')}
          >
            {l('确认', 'Confirm')}
          </button>
          <button type="button" onClick={() => close(null)}>
            {l('取消', 'Cancel')}
          </button>
        </div>
      </div>
    </Modal>
  )
  return { ask, dialog }
}
