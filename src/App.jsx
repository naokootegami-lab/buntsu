import { useState, useEffect } from 'react'
import './App.css'
import Login from './components/Login'
import DiaryList from './components/DiaryList'
import CreateDiary from './components/CreateDiary'
import JoinDiary from './components/JoinDiary'
import DiaryRoom from './components/DiaryRoom'

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('diary-user')
    return saved ? JSON.parse(saved) : null
  })

  const [screen, setScreen] = useState('list')
  const [selectedDiary, setSelectedDiary] = useState(null)
  const [inviteCodeFromUrl, setInviteCodeFromUrl] = useState('')

  // URLから招待コードを取得
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    if (code) {
      setInviteCodeFromUrl(code.toUpperCase())
      // URLからcodeパラメータを削除
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  // 招待コードがあり、ログイン済みなら参加画面へ
  useEffect(() => {
    if (user && inviteCodeFromUrl) {
      setScreen('join')
    }
  }, [user, inviteCodeFromUrl])

  useEffect(() => {
    if (user) {
      localStorage.setItem('diary-user', JSON.stringify(user))
    }
  }, [user])

  const handleLogin = (userData) => {
    setUser(userData)
    setScreen('list')
  }

  const handleLogout = () => {
    localStorage.removeItem('diary-user')
    setUser(null)
    setScreen('list')
  }

  const handleSelectDiary = (diary) => {
    setSelectedDiary(diary)
    setScreen('room')
  }

  const handleJoined = (diary) => {
    setSelectedDiary(diary)
    setScreen('room')
  }

  if (!user) {
    return (
      <div className="app">
        <Login onLogin={handleLogin} />
      </div>
    )
  }

  return (
    <div className="app">
      {screen === 'list' && (
        <DiaryList
          user={user}
          onSelectDiary={handleSelectDiary}
          onCreateNew={() => setScreen('create')}
          onJoin={() => setScreen('join')}
        />
      )}

      {screen === 'create' && (
        <CreateDiary
          user={user}
          onBack={() => setScreen('list')}
          onCreated={(diary) => {
            setSelectedDiary(diary)
            setScreen('room')
          }}
        />
      )}

      {screen === 'join' && (
        <JoinDiary
          user={user}
          initialCode={inviteCodeFromUrl}
          onBack={() => {
            setInviteCodeFromUrl('')
            setScreen('list')
          }}
          onJoined={(diary) => {
            setInviteCodeFromUrl('')
            handleJoined(diary)
          }}
        />
      )}

      {screen === 'room' && selectedDiary && (
        <DiaryRoom
          user={user}
          diary={selectedDiary}
          onBack={() => {
            setSelectedDiary(null)
            setScreen('list')
          }}
        />
      )}

      {/* ログアウトボタン（list画面のみ） */}
      {screen === 'list' && (
        <button className="logout-btn" onClick={handleLogout}>
          ログアウト
        </button>
      )}
    </div>
  )
}

export default App
