import styles from './screens/screens.module.css'

export default function UpdateBanner({ ready, onReload }: { ready: boolean; onReload: () => void }) {
  if (!ready) return null
  return (
    <button className={styles.banner} onClick={onReload}>
      Update available · Tap to reload
    </button>
  )
}
