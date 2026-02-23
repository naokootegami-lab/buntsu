import { useState } from 'react'
import { db } from '../firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

export default function CreateDiary({ user, onBack, onCreated }) {
  const [waitDays, setWaitDays] = useState(7)
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const generateCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase()
  }

  const handleCreate = async () => {
    if (loading) return

    setLoading(true)
    try {
      const code = generateCode()
      await addDoc(collection(db, 'diaries'), {
        user1Id: user.id,
        user1Name: user.name,
        user2Id: null,
        user2Name: null,
        waitDays: waitDays,
        inviteCode: code,
        createdAt: serverTimestamp()
      })
      setInviteCode(code)
    } catch (error) {
      console.error('作成エラー:', error)
      alert('エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const getInviteUrl = () => {
    return `${window.location.origin}${window.location.pathname}?code=${inviteCode}`
  }

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(getInviteUrl())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert(getInviteUrl())
    }
  }

  if (inviteCode) {
    return (
      <div className="create-diary">
        <header className="header">
          <button className="back-btn" onClick={onBack}>‹ 戻る</button>
          <h1>招待コード</h1>
        </header>

        <div className="content">
          <div className="success-icon">✓</div>
          <p>日記を作成しました！</p>
          <p className="hint">このURLを相手に送ってね</p>

          <div className="url-display">
            <input
              type="text"
              value={getInviteUrl()}
              readOnly
              onClick={(e) => e.target.select()}
            />
            <button className="copy-btn" onClick={copyUrl}>
              {copied ? 'コピー済み' : 'URLをコピー'}
            </button>
          </div>

          <p className="code-hint">または招待コード: <strong>{inviteCode}</strong></p>

          <p className="rule-info">{waitDays}日ルール</p>

          <button className="done-btn" onClick={onBack}>
            完了
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="create-diary">
      <header className="header">
        <button className="back-btn" onClick={onBack}>‹ 戻る</button>
        <h1>新しい日記</h1>
      </header>

      <div className="content">
        <div className="form-group">
          <label>開封までの日数</label>
          <p className="hint">相手がメッセージを読めるまでの待ち時間</p>

          <div className="days-selector">
            {[1, 3, 7, 14, 30].map(days => (
              <button
                key={days}
                className={`day-btn ${waitDays === days ? 'active' : ''}`}
                onClick={() => setWaitDays(days)}
              >
                {days}日
              </button>
            ))}
          </div>
        </div>

        <div className="preview">
          <p>あなたがメッセージを送信すると、</p>
          <p><strong>{waitDays}日後</strong>に相手が読めるようになります</p>
        </div>

        <button
          className="create-btn"
          onClick={handleCreate}
          disabled={loading}
        >
          {loading ? '作成中...' : '日記を作成'}
        </button>
      </div>
    </div>
  )
}
