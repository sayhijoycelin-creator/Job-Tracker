import { useState, useMemo } from 'react'
import './MicroSection.css'

const PLATFORMS = ['LinkedIn', 'Indeed', 'Glassdoor', 'Other']

function getMarketStatus(avg) {
  if (avg === null) return null
  if (avg >= 50) return { label: 'Active', color: 'green', desc: '50+ openings/day' }
  if (avg >= 10) return { label: 'Normal', color: 'amber', desc: '10–49 openings/day' }
  return { label: 'Harsh', color: 'red', desc: '<10 openings/day' }
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export default function MicroSection({ entries, onAdd, onDelete }) {
  const [form, setForm] = useState({
    keywords: '', platform: 'LinkedIn', location: '', count: '', notes: '', date: today()
  })
  const [filters, setFilters] = useState({ date: '', platform: '', location: '' })
  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')

  const filtered = useMemo(() => {
    return entries.filter(e => {
      if (filters.date && e.date !== filters.date) return false
      if (filters.platform && e.platform !== filters.platform) return false
      if (filters.location && !e.location.toLowerCase().includes(filters.location.toLowerCase())) return false
      return true
    }).slice().sort((a, b) => b.date.localeCompare(a.date))
  }, [entries, filters])

  const avg = filtered.length
    ? Math.round(filtered.reduce((s, e) => s + e.count, 0) / filtered.length)
    : null

  const status = getMarketStatus(avg)

  const handleSubmit = () => {
    if (!form.keywords.trim()) return setFormError('Position keywords are required.')
    if (!form.platform) return setFormError('Please select a platform.')
    if (!form.location.trim()) return setFormError('Location is required.')
    if (!form.count || isNaN(Number(form.count)) || Number(form.count) < 0)
      return setFormError('Enter a valid number of openings.')
    setFormError('')
    onAdd({
      date: form.date,
      platform: form.platform,
      keywords: form.keywords,
      location: form.location,
      count: Number(form.count),
      notes: form.notes,
    })
    setForm(f => ({ ...f, count: '', notes: '', date: today() }))
    setShowForm(false)
  }

  return (
    <section>
      <div className="section-eyebrow-row">
        <span className="section-eyebrow-label">Micro — daily job opening log</span>
        <button className="btn-primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Log entry'}
        </button>
      </div>

      {showForm && (
        <div className="log-form-card">
          <div className="log-form-grid">
            <div className="field-group">
              <label className="field-label">Date</label>
              <input
                type="date"
                className="text-input"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Platform</label>
              <select
                className="text-input"
                value={form.platform}
                onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}
              >
                {PLATFORMS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="field-group" style={{ gridColumn: 'span 2' }}>
              <label className="field-label">Position keywords</label>
              <input
                type="text"
                className="text-input"
                placeholder='"Data Scientist" OR "Data Analyst"'
                value={form.keywords}
                onChange={e => setForm(f => ({ ...f, keywords: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Location</label>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Toronto, CA"
                value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">New openings (last 24h)</label>
              <input
                type="number"
                min="0"
                className="text-input"
                placeholder="e.g. 85"
                value={form.count}
                onChange={e => setForm(f => ({ ...f, count: e.target.value }))}
              />
            </div>
            <div className="field-group" style={{ gridColumn: 'span 2' }}>
              <label className="field-label">Notes (optional)</label>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Tuesday, volume seems normal"
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              />
            </div>
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <button className="btn-primary" onClick={handleSubmit}>Save entry</button>
          </div>
        </div>
      )}

      <div className="filter-row">
        <div className="field-group">
          <label className="field-label">Filter by date</label>
          <input
            type="date"
            className="text-input"
            value={filters.date}
            onChange={e => setFilters(f => ({ ...f, date: e.target.value }))}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Filter by platform</label>
          <select
            className="text-input"
            value={filters.platform}
            onChange={e => setFilters(f => ({ ...f, platform: e.target.value }))}
          >
            <option value="">All platforms</option>
            {PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">Filter by location</label>
          <input
            type="text"
            className="text-input"
            placeholder="Search location…"
            value={filters.location}
            onChange={e => setFilters(f => ({ ...f, location: e.target.value }))}
          />
        </div>
        {(filters.date || filters.platform || filters.location) && (
          <div className="field-group" style={{ alignSelf: 'flex-end' }}>
            <button
              className="btn-ghost"
              onClick={() => setFilters({ date: '', platform: '', location: '' })}
            >Clear filters</button>
          </div>
        )}
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-label">Avg daily openings</div>
          <div className="summary-value">{avg !== null ? avg : '—'}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Market status</div>
          <div style={{ marginTop: 8 }}>
            {status
              ? <span className={`status-tag status-${status.color}`}>{status.label}</span>
              : <span className="summary-empty">no data</span>
            }
            {status && <div className="summary-hint">{status.desc}</div>}
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Days tracked</div>
          <div className="summary-value">{filtered.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Peak openings</div>
          <div className="summary-value">
            {filtered.length ? Math.max(...filtered.map(e => e.count)) : '—'}
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Platform</th>
                <th>Keywords</th>
                <th>Location</th>
                <th>Openings (24h)</th>
                <th>Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={7} className="table-empty">No entries match your filters.</td></tr>
                : filtered.map(e => {
                    const st = getMarketStatus(e.count)
                    return (
                      <tr key={e.id}>
                        <td className="td-date">{e.date}</td>
                        <td>{e.platform}</td>
                        <td className="td-keywords" title={e.keywords}>{e.keywords}</td>
                        <td>{e.location}</td>
                        <td>
                          <span className={`status-dot dot-${st.color}`} />
                          <strong>{e.count}</strong>
                        </td>
                        <td className="td-notes">{e.notes}</td>
                        <td>
                          <button
                            className="btn-remove"
                            onClick={() => onDelete(e.id)}
                            title="Remove entry"
                          >✕</button>
                        </td>
                      </tr>
                    )
                  })
              }
            </tbody>
          </table>
        </div>
      </div>

      <div className="tracking-guide">
        <div className="guide-title">How to track daily</div>
        <ol className="guide-steps">
          <li>Set a fixed search timestamp each day (e.g. 9am)</li>
          <li>Open LinkedIn (or your chosen platform)</li>
          <li>Filter by: position keywords → location → Date Posted: Past 24 hours</li>
          <li>Log the result count here</li>
        </ol>
        <div className="guide-thresholds">
          <span className="status-tag status-green">50+ / day → Active market</span>
          <span className="status-tag status-amber">10–49 / day → Normal</span>
          <span className="status-tag status-red">&lt; 10 / day → Harsh</span>
        </div>
      </div>
    </section>
  )
}
