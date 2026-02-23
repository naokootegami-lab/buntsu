import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { collection, query, where, onSnapshot, or } from 'firebase/firestore'

export default function DiaryList({ user, onSelectDiary, onCreateNew, onJoin }) {
  const [diaries, setDiaries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const diariesRef = collection(db, 'diaries')
    const q = query(
      diariesRef,
      or(
        where('user1Id', '==', user.id),
        where('user2Id', '==', user.id)
      )
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setDiaries(items)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user.id])

  const getPartnerName = (diary) => {
    const name = diary.user1Id === user.id ? diary.user2Name : diary.user1Name
    return name || null
  }

  const getStatusText = (diary) => {
    const partnerName = getPartnerName(diary)
    if (partnerName) {
      return `${partnerName}との日記`
    }
    // 自分が作成者の場合、招待中と表示
    return '招待中...'
  }

  if (loading) {
    return <div className="loading">読み込み中...</div>
  }

  return (
    <div className="diary-list">
      <header className="header">
        <h1>昭和のAIRMAIL</h1>
        <p className="user-name">{user.name}</p>
      </header>

      <div className="diaries">
        {diaries.length === 0 ? (
          <div className="empty">
            <p>まだ日記がありません</p>
            <p className="hint">新しく始めるか、招待コードで参加しよう</p>
          </div>
        ) : (
          diaries.map(diary => (
            <div
              key={diary.id}
              className="diary-item"
              onClick={() => onSelectDiary(diary)}
            >
              <div className="diary-icon">
                {getPartnerName(diary)?.charAt(0) || '✉'}
              </div>
              <div className="diary-info">
                <span className="partner-name">{getStatusText(diary)}</span>
                <span className="wait-days">{diary.waitDays}日ルール</span>
              </div>
              <span className="arrow">›</span>
            </div>
          ))
        )}
      </div>

      <div className="bottom-actions">
        <button className="action-btn primary" onClick={onCreateNew}>
          新しく始める
        </button>
        <button className="action-btn secondary" onClick={onJoin}>
          招待コードで参加
        </button>
      </div>
    </div>
  )
}
