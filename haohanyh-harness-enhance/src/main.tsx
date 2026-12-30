import { createRoot } from 'react-dom/client'
import '@shared/app/theme.css'
import '@shared/app/global.css'
import css from '@shared/components/plugins/Plugins.module.css'
import { Enhance } from './Enhance.js'
import { initialize, call, useAlert } from './host.js'
function Alert() {
  const message = useAlert()
  return message ? (
    <div
      role="status"
      style={{
        position: 'fixed',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        background: '#252830',
        padding: '8px 16px',
        color: 'white',
        borderRadius: 10,
        zIndex: 9999,
      }}
    >
      {message}
    </div>
  ) : null
}
initialize((tab) => {
  const root = document.getElementById('root')!
  root.className = css.page + ' ' + css.enhancePage
  root.style.cssText = 'padding:0;overflow:auto'
  createRoot(root).render(
    <>
      <Enhance initialTab={tab} />
      <Alert />
    </>
  )
  document.addEventListener(
    'click',
    (event) => {
      const link = event.target instanceof Element && event.target.closest('a')
      if (link && link.target === '_blank') {
        event.preventDefault()
        if (link.protocol === 'https:') {
          void call('page.link', { url: link.href })
        }
      }
    },
    true
  )
  const modalKeys = new WeakSet<KeyboardEvent>()
  window.addEventListener(
    'keydown',
    (e) => {
      if (document.querySelector('[role=dialog]')) modalKeys.add(e)
    },
    true
  )
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented && !modalKeys.has(e)) {
      void call('page.close', {})
    }
  })
})
