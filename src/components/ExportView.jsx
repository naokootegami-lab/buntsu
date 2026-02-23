export default function ExportView({ diary, entries, user, partnerName, onBack }) {
  // 開封済みのエントリーのみ（時系列順）
  const lockedEntries = entries
    .filter(e => e.isLocked)
    .sort((a, b) => {
      const aTime = a.createdAt?.toDate().getTime() || 0
      const bTime = b.createdAt?.toDate().getTime() || 0
      return aTime - bTime
    })

  const exportAsText = () => {
    let text = `=== ${partnerName}との交換日記 ===\n\n`

    lockedEntries.forEach(entry => {
      const author = entry.fromUserId === user.id ? user.name : partnerName
      const date = entry.createdAt?.toDate().toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) || '日付不明'

      text += `--- ${date} ---\n`
      text += `${author}:\n`
      text += `${entry.content}\n\n`
    })

    text += `\n=== ここまで ===\n`
    text += `エクスポート日: ${new Date().toLocaleDateString('ja-JP')}\n`

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `交換日記_${partnerName}_${new Date().toISOString().split('T')[0]}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="export-view">
      <header className="header">
        <button className="back-btn" onClick={onBack}>‹ 戻る</button>
        <h1>エクスポート</h1>
      </header>

      <div className="content">
        <div className="export-preview">
          <h3>{partnerName}との交換日記</h3>
          <p className="entry-count">{lockedEntries.length}件のやりとり</p>

          {lockedEntries.length === 0 ? (
            <p className="empty">まだエクスポートできるやりとりがありません</p>
          ) : (
            <div className="preview-list">
              {lockedEntries.slice(0, 5).map(entry => (
                <div key={entry.id} className="preview-entry">
                  <span className="author">
                    {entry.fromUserId === user.id ? 'あなた' : partnerName}
                  </span>
                  <span className="preview-content">
                    {entry.content.substring(0, 30)}...
                  </span>
                </div>
              ))}
              {lockedEntries.length > 5 && (
                <p className="more">...他 {lockedEntries.length - 5}件</p>
              )}
            </div>
          )}
        </div>

        <button
          className="export-btn"
          onClick={exportAsText}
          disabled={lockedEntries.length === 0}
        >
          テキストファイルで保存
        </button>
      </div>
    </div>
  )
}
