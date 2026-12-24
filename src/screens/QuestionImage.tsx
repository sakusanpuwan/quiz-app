import { useEffect, useState } from 'react'
import styles from './screens.module.css'

export type GetImage = (name: string) => Promise<Blob | undefined>

/** Reads a picture from the database and gives the <img> a temporary address for it. */
export default function QuestionImage({ name, getImage }: { name: string; getImage: GetImage }) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    let made: string | undefined
    let gone = false
    getImage(name).then((blob) => {
      if (blob && !gone) setUrl((made = URL.createObjectURL(blob)))
    })
    return () => {
      gone = true
      if (made) URL.revokeObjectURL(made) // frees the memory
    }
  }, [name, getImage])

  return <img className={styles.image} src={url} alt="Question picture" />
}
