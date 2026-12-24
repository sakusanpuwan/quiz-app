// Starts the service worker and tells you when a new version of the app has downloaded.
import { useRegisterSW } from 'virtual:pwa-register/react'
import UpdateBanner from './UpdateBanner'

export default function Updater() {
  const {
    needRefresh: [ready],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // An app reopened from the background is not reloaded, so look for updates then too.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => {}) // fails offline
      })
    },
  })
  return <UpdateBanner ready={ready} onReload={() => updateServiceWorker(true)} />
}
