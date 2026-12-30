import { call, useTranslate, useSecurity, can } from './host.js'
import { compareVersions } from '@shared/services/plugins/version.js'
export function VersionInfo() {
  const t = useTranslate()
  const live = useSecurity()
  const {
    enhanceVersion,
    pageVersion,
    hostApi,
    dataVersion,
    browserProtocol,
    marketVersion: market,
    update,
  } = live
  const pending =
    update && compareVersions(update, enhanceVersion) === 1
      ? t('enhanceHost')
      : live.unreviewed
        ? t('enhanceVersion')
        : undefined
  const status = t('enhanceCompatible')

  return (
    <div>
      <small>
        {t('pluginInstalled')} {live.version} · {t('enhanceModule')} {enhanceVersion} · {status}
      </small>
      {market && (
        <div>
          <small>
            {t('enhanceMarket')} {market}
            {market === live.version && !live.offline && !update && ' · ' + t('pluginLatest')}
          </small>
        </div>
      )}
      {live.offline && <p>{t('enhanceOffline')}</p>}
      {pending && <p role="alert">{pending}</p>}
      {live.version !== enhanceVersion && (
        <div>
          <small>
            {t('enhanceNewer')} {enhanceVersion} · {t('enhanceChanges')}
          </small>
        </div>
      )}

      <p>
        {live.version === enhanceVersion && t('enhanceChanges') + ' · '}
        {can('versioning') && (
          <small>
            {t('enhanceFormat')} {dataVersion} · UI {pageVersion} · API {hostApi} ·{' '}
            {t('enhanceProtocol')} {browserProtocol} ·{' '}
          </small>
        )}
        <a
          href="#plugins"
          onClick={(event) => {
            event.preventDefault()
            void call('page.updates', {})
          }}
        >
          {t('pluginUpdate')}
        </a>
      </p>
    </div>
  )
}
