import React from 'react'
import LinkCard from './LinkCard'

const LinksList= ({ links = [], onUpdate, onDelete, onLog }) =>{
  const totalClicks = links.reduce((s, l) => s + (l.clicks || 0), 0)

  return (
    <div>
      <div className="stats card">
        <div>
          <div className="stat-number">{links.length}</div>
          <div className="stat-label">Links</div>
        </div>
        <div>
          <div className="stat-number">{totalClicks}</div>
          <div className="stat-label">Total clicks</div>
        </div>
      </div>

      <div className="links-grid">
        {links.length === 0 && <div className="card muted">No shortlinks yet — create one!</div>}
        {links.map(link => (
          <LinkCard
            key={link.shortcode}
            link={link}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onLog={onLog}
          />
        ))}
      </div>
    </div>
  )
}
export default LinksList;