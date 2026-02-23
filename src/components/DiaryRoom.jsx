import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { collection, query, where, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore'
import WriteView from './WriteView'
import WaitView from './WaitView'
import ReadView from './ReadView'
import ExportView from './ExportView'

export default function DiaryRoom({ user, diary, onBack }) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [showExport, setShowExport] = useState(false)
  const [showWrite, setShowWrite] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState(null)

  const partnerName = diary.user1Id === user.id ? diary.user2Name : diary.user1Name
  const partnerId = diary.user1Id === user.id ? diary.user2Id : diary.user1Id
  const [deleting, setDeleting] = useState(false)

  const handleCancelInvite = async () => {
    if (deleting) return
    if (!confirm('この招待を取り消しますか？')) return

    setDeleting(true)
    try {
      await deleteDoc(doc(db, 'diaries', diary.id))
      onBack()
    } catch (error) {
      console.error('削除エラー:', error)
      alert('エラーが発生しました')
      setDeleting(false)
    }
  }

  useEffect(() => {
    const entriesRef = collection(db, 'entries')
    const q = query(
      entriesRef,
      where('diaryId', '==', diary.id),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setEntries(items)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [diary.id])

  if (showExport) {
    return (
      <ExportView
        diary={diary}
        entries={entries}
        user={user}
        partnerName={partnerName}
        onBack={() => setShowExport(false)}
      />
    )
  }

  if (loading) {
    return <div className="loading">読み込み中...</div>
  }

  // 相手がまだ参加していない場合
  if (!partnerId) {
    return (
      <div className="diary-room">
        <header className="header">
          <button className="back-btn" onClick={onBack}>‹ 戻る</button>
          <h1>待機中</h1>
          <button className="export-btn" onClick={() => setShowExport(true)}>書出</button>
        </header>
        <div className="waiting-partner">
          <p>相手の参加を待っています...</p>
          <p className="invite-code">招待コード: <strong>{diary.inviteCode}</strong></p>
          <button
            className="cancel-invite-btn"
            onClick={handleCancelInvite}
            disabled={deleting}
          >
            {deleting ? '取り消し中...' : '招待を取り消す'}
          </button>
        </div>
      </div>
    )
  }

  // 書く画面を表示中
  if (showWrite) {
    return (
      <div className="diary-room">
        <header className="header">
          <button className="back-btn" onClick={() => setShowWrite(false)}>‹ 戻る</button>
          <h1>新しいメッセージ</h1>
          <div style={{ width: 40 }} />
        </header>
        <WriteView
          user={user}
          diary={diary}
          partnerName={partnerName}
          onSent={() => setShowWrite(false)}
        />
      </div>
    )
  }

  // 編集画面を表示中
  if (selectedEntry && selectedEntry.fromUserId === user.id) {
    return (
      <div className="diary-room">
        <header className="header">
          <button className="back-btn" onClick={() => setSelectedEntry(null)}>‹ 戻る</button>
          <h1>メッセージを編集</h1>
          <div style={{ width: 40 }} />
        </header>
        <WriteView
          user={user}
          diary={diary}
          partnerName={partnerName}
          existingEntry={selectedEntry}
          isEditing={true}
          onSent={() => setSelectedEntry(null)}
          onDeleted={() => setSelectedEntry(null)}
        />
      </div>
    )
  }

  // 読む画面を表示中
  if (selectedEntry && selectedEntry.fromUserId !== user.id) {
    return (
      <div className="diary-room">
        <header className="header">
          <button className="back-btn" onClick={() => setSelectedEntry(null)}>‹ 戻る</button>
          <h1>{partnerName}からの手紙</h1>
          <div style={{ width: 40 }} />
        </header>
        <ReadView
          entry={selectedEntry}
          partnerName={partnerName}
          onOpened={() => setSelectedEntry(null)}
        />
      </div>
    )
  }

  const now = new Date()

  // 自分が送ったメッセージ（未開封のもの）
  const myPendingEntries = entries.filter(e =>
    e.fromUserId === user.id && !e.isLocked
  )

  // 相手から届いたメッセージ（未開封のもの）
  const incomingEntries = entries.filter(e =>
    e.fromUserId !== user.id && !e.isLocked
  )

  // 開封可能なメッセージ
  const readableEntries = incomingEntries.filter(e => {
    const unlockAt = e.unlockAt?.toDate() || new Date(0)
    return now >= unlockAt
  })

  // まだロック中のメッセージ
  const lockedEntries = incomingEntries.filter(e => {
    const unlockAt = e.unlockAt?.toDate() || new Date(0)
    return now < unlockAt
  })

  // 過去のやりとり（開封済み）
  const pastEntries = entries.filter(e => e.isLocked)

  return (
    <div className="diary-room">
      <header className="header">
        <button className="back-btn" onClick={onBack}>‹ 戻る</button>
        <h1>{partnerName}との日記</h1>
        <button className="export-btn" onClick={() => setShowExport(true)}>書出</button>
      </header>

      <div className="room-content">
        {/* 新しいメッセージを書くボタン */}
        <button className="new-message-btn" onClick={() => setShowWrite(true)}>
          ✉ 新しいメッセージを書く
        </button>

        {/* 開封可能なメッセージ */}
        {readableEntries.length > 0 && (
          <div className="message-section">
            <h3 className="section-title">届いた手紙</h3>
            {readableEntries.map(entry => (
              <div
                key={entry.id}
                className="message-card readable"
                onClick={() => setSelectedEntry(entry)}
              >
                <div className="message-icon">💌</div>
                <div className="message-info">
                  <span className="message-from">{partnerName}からの手紙</span>
                  <span className="message-status">開封できます</span>
                </div>
                <span className="arrow">›</span>
              </div>
            ))}
          </div>
        )}

        {/* ロック中のメッセージ */}
        {lockedEntries.length > 0 && (
          <div className="message-section">
            <h3 className="section-title">届くのを待っている手紙</h3>
            {lockedEntries.map(entry => {
              const unlockAt = entry.unlockAt?.toDate() || new Date()
              const diff = unlockAt - now
              const days = Math.floor(diff / (1000 * 60 * 60 * 24))
              const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
              return (
                <div key={entry.id} className="message-card locked">
                  <div className="message-icon">🔒</div>
                  <div className="message-info">
                    <span className="message-from">{partnerName}からの手紙</span>
                    <span className="message-status">
                      あと{days > 0 ? `${days}日` : ''}{hours}時間で届きます
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* 自分が送った未開封メッセージ */}
        {myPendingEntries.length > 0 && (
          <div className="message-section">
            <h3 className="section-title">送った手紙</h3>
            {myPendingEntries.map(entry => {
              const unlockAt = entry.unlockAt?.toDate() || new Date()
              const isDelivered = now >= unlockAt
              return (
                <div
                  key={entry.id}
                  className="message-card sent"
                  onClick={() => setSelectedEntry(entry)}
                >
                  <div className="message-icon">{isDelivered ? '📬' : '📮'}</div>
                  <div className="message-info">
                    <span className="message-from">{partnerName}への手紙</span>
                    <span className="message-status">
                      {isDelivered ? '届いています（未開封）' : '配達中...'}
                    </span>
                  </div>
                  <span className="arrow">›</span>
                </div>
              )
            })}
          </div>
        )}

        {/* 過去のやりとり */}
        {pastEntries.length > 0 && (
          <div className="past-entries">
            <h3>過去のやりとり</h3>
            {pastEntries.map(entry => (
              <div key={entry.id} className="past-entry">
                <span className="entry-author">
                  {entry.fromUserId === user.id ? 'あなた' : partnerName}
                </span>
                <p className="entry-content">{entry.content}</p>
                <span className="entry-date">
                  {entry.createdAt?.toDate().toLocaleDateString('ja-JP')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 何もない場合 */}
        {entries.length === 0 && (
          <div className="empty-room">
            <p>まだメッセージがありません</p>
            <p className="hint">最初の手紙を送ってみましょう</p>
          </div>
        )}
      </div>
    </div>
  )
}
