import { useState } from 'react'
import { db } from '../firebase'
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore'

export default function JoinDiary({ user, initialCode = '', onBack, onJoined }) {
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleJoin = async (e) => {
    e.preventDefault()
    if (!code.trim() || loading) return

    setLoading(true)
    setError('')

    try {
      const diariesRef = collection(db, 'diaries')
      const q = query(diariesRef, where('inviteCode', '==', code.trim().toUpperCase()))
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setError('コードが見つかりません')
        return
      }

      const diaryDoc = snapshot.docs[0]
      const diary = diaryDoc.data()

      if (diary.user2Id) {
        setError('この日記は既に2人で使用中です')
        return
      }

      if (diary.user1Id === user.id) {
        setError('自分が作った日記には参加できません')
        return
      }

      // 参加処理
      await updateDoc(doc(db, 'diaries', diaryDoc.id), {
        user2Id: user.id,
        user2Name: user.name
      })

      onJoined({ id: diaryDoc.id, ...diary, user2Id: user.id, user2Name: user.name })
    } catch (error) {
      console.error('参加エラー:', error)
      setError('エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="join-diary">
      <header className="header">
        <button className="back-btn" onClick={onBack}>‹ 戻る</button>
        <h1>参加する</h1>
      </header>

      <div className="content">
        <p className="description">
          相手から教えてもらった招待コードを入力してね
        </p>

        <form onSubmit={handleJoin}>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="招待コード"
            maxLength={6}
            disabled={loading}
          />

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading || code.length < 6}>
            {loading ? '確認中...' : '参加する'}
          </button>
        </form>
      </div>
    </div>
  )
}
