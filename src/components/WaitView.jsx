import { useState, useEffect } from 'react'

export default function WaitView({ entry, partnerName }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    const unlockAt = entry.unlockAt?.toDate()
    if (!unlockAt) return

    const updateCountdown = () => {
      const now = new Date()
      const diff = unlockAt.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds })
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [entry.unlockAt])

  const isReady = timeLeft.days === 0 && timeLeft.hours === 0 &&
                  timeLeft.minutes === 0 && timeLeft.seconds === 0

  return (
    <div className="wait-view">
      <div className="envelope-icon">
        <span>💌</span>
      </div>

      <p className="wait-message">
        {partnerName}からの<br />メッセージが届いています
      </p>

      {!isReady ? (
        <>
          <div className="countdown">
            <div className="time-unit">
              <span className="number">{timeLeft.days}</span>
              <span className="label">日</span>
            </div>
            <div className="time-unit">
              <span className="number">{String(timeLeft.hours).padStart(2, '0')}</span>
              <span className="label">時間</span>
            </div>
            <div className="time-unit">
              <span className="number">{String(timeLeft.minutes).padStart(2, '0')}</span>
              <span className="label">分</span>
            </div>
            <div className="time-unit">
              <span className="number">{String(timeLeft.seconds).padStart(2, '0')}</span>
              <span className="label">秒</span>
            </div>
          </div>
          <p className="wait-hint">もう少し待ってね</p>
        </>
      ) : (
        <p className="ready-message">開封できます！</p>
      )}
    </div>
  )
}
