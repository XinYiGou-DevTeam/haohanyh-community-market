import { can, useEnhance, saveBrowser, state } from '@page/host.js'
import { useText } from './common.js'
import { newScript } from '@shared/services/enhance/scripts/library.js'
export { ScriptSource } from '@shared/components/enhance/SaveCode.js'
import { createSaveCode } from '@shared/components/enhance/SaveCode.js'
export const SaveCode = createSaveCode(useText, () => {
  const access = useEnhance((x) => x.access)
  if (!access || !can('integration', access)) return
  return async (code, session, label) => {
    if (!can('integration', access)) return false
    const { scripts, manager } = state().browser
    return saveBrowser({ scripts: [newScript(code, manager, label, 'chat', session), ...scripts] })
  }
})
