import { useState } from 'react'
import { db } from '../firebase'
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore'

export default function Login({ onLogin }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || loading) return

    setLoading(true)
    try {
      // 既存ユーザーを検索
      const usersRef = collection(db, 'users')
      const q = query(usersRef, where('name', '==', name.trim()))
      const snapshot = await getDocs(q)

      let userId
      if (snapshot.empty) {
        // 新規ユーザー作成
        const docRef = await addDoc(usersRef, {
          name: name.trim(),
          createdAt: serverTimestamp()
        })
        userId = docRef.id
      } else {
        userId = snapshot.docs[0].id
      }

      onLogin({ id: userId, name: name.trim() })
    } catch (error) {
      console.error('ログインエラー:', error)
      alert('エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <div className="login-card">
        <h1>まちぶみ</h1>
        <p className="subtitle">― 昭和のAIRMAIL ―</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="あなたの名前"
            disabled={loading}
          />
          <button type="submit" disabled={loading || !name.trim()}>
            {loading ? '...' : 'はじめる'}
          </button>
        </form>
      </div>
    </div>
  )
}
