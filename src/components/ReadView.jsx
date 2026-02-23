import { useState } from 'react'
import { db } from '../firebase'
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore'

export default function ReadView({ entry, partnerName, onOpened }) {
  const [isOpened, setIsOpened] = useState(false)
  const [opening, setOpening] = useState(false)

  const handleOpen = async () => {
    if (opening) return

    setOpening(true)
    try {
      await updateDoc(doc(db, 'entries', entry.id), {
        openedAt: serverTimestamp(),
        isLocked: true
      })
      setIsOpened(true)
      onOpened()
    } catch (error) {
      console.error('開封エラー:', error)
      alert('エラーが発生しました')
    } finally {
      setOpening(false)
    }
  }

  if (!isOpened) {
    return (
      <div className="read-view unopened">
        <div className="envelope-animation">
          <span>💌</span>
        </div>

        <p className="ready-text">
          {partnerName}からの<br />メッセージが届きました！
        </p>

        <button
          className="open-btn"
          onClick={handleOpen}
          disabled={opening}
        >
          {opening ? '開封中...' : '開ける'}
        </button>

        <p className="warning">
          開封すると{partnerName}があなたに返信できるようになります
        </p>
      </div>
    )
  }

  return (
    <div className="read-view opened">
      <div className="from-label">{partnerName}より</div>

      <div className="message-content">
        <p>{entry.content}</p>
      </div>

      <div className="message-date">
        {entry.createdAt?.toDate().toLocaleDateString('ja-JP', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}
      </div>

      <p className="next-hint">
        次はあなたの番です！<br />
        ページを更新すると返信を書けます
      </p>
    </div>
  )
}
