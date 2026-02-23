import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { collection, addDoc, doc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore'

export default function WriteView({ user, diary, partnerName, existingEntry, isEditing, onSent, onDeleted }) {
  const [content, setContent] = useState(existingEntry?.content || '')
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)

  // 自動保存（編集モードのみ）
  useEffect(() => {
    if (!isEditing || !existingEntry) return

    const timeout = setTimeout(async () => {
      if (content !== existingEntry.content && content.trim()) {
        try {
          await updateDoc(doc(db, 'entries', existingEntry.id), {
            content: content,
            updatedAt: serverTimestamp()
          })
          setLastSaved(new Date())
        } catch (error) {
          console.error('自動保存エラー:', error)
        }
      }
    }, 2000)

    return () => clearTimeout(timeout)
  }, [content, isEditing, existingEntry])

  const handleSend = async () => {
    if (!content.trim() || saving) return

    setSaving(true)
    try {
      const unlockDate = new Date()
      unlockDate.setDate(unlockDate.getDate() + diary.waitDays)

      if (isEditing && existingEntry) {
        // 既存エントリーを更新（送信済みの場合は変更なし）
        await updateDoc(doc(db, 'entries', existingEntry.id), {
          content: content,
          updatedAt: serverTimestamp()
        })
      } else {
        // 新規エントリーを作成
        await addDoc(collection(db, 'entries'), {
          diaryId: diary.id,
          fromUserId: user.id,
          content: content,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          unlockAt: Timestamp.fromDate(unlockDate),
          openedAt: null,
          isLocked: false
        })
      }

      setContent('')
      if (onSent) onSent()
    } catch (error) {
      console.error('送信エラー:', error)
      alert('エラーが発生しました')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!existingEntry || saving) return
    if (!confirm('このメッセージを削除しますか？')) return

    setSaving(true)
    try {
      await deleteDoc(doc(db, 'entries', existingEntry.id))
      if (onDeleted) onDeleted()
    } catch (error) {
      console.error('削除エラー:', error)
      alert('エラーが発生しました')
    } finally {
      setSaving(false)
    }
  }

  const getUnlockDateText = () => {
    if (isEditing && existingEntry?.unlockAt) {
      const date = existingEntry.unlockAt.toDate()
      return `${date.getMonth() + 1}/${date.getDate()} に届きます`
    }
    const date = new Date()
    date.setDate(date.getDate() + diary.waitDays)
    return `${date.getMonth() + 1}/${date.getDate()} に届きます`
  }

  return (
    <div className="write-view">
      <div className="write-header">
        <p className="to-label">{partnerName}へ</p>
        {isEditing && (
          <p className="status">
            {lastSaved ? `保存済み ${lastSaved.toLocaleTimeString('ja-JP')}` : '編集中...'}
          </p>
        )}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="今日あったことや、伝えたいことを書いてね..."
        disabled={saving}
      />

      <div className="write-footer">
        <p className="unlock-info">{getUnlockDateText()}</p>

        <div className="actions">
          {isEditing && (
            <button
              className="delete-btn"
              onClick={handleDelete}
              disabled={saving}
            >
              削除
            </button>
          )}
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={saving || !content.trim()}
          >
            {saving ? '...' : isEditing ? '更新' : '送信'}
          </button>
        </div>
      </div>
    </div>
  )
}
