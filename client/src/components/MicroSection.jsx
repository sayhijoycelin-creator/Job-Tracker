import { useState, useMemo } from 'react'
import LineChart from './LineChart.jsx'
import './MicroSection.css'

const ALERTS = ['Data Analyst Alert', 'Data Scientist Alert']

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
  const [form, setForm] = useState({ date: today(), alert: 'Data Analyst Alert', amount: '' })
  const [filters, setFilters] = useState({ alert: '', dateFrom: '', dateTo: '' })
  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)

  const filtered = useMemo(() => {
    return entries.filter(e => {
      if (filters.alert && e.keywords !== filters.alert) return false
      if (filters.dateFrom && e.date < filters.dateFrom) return false
      if (filters.dateTo && e.date > filters.dateTo) return false
      return true
    })
  }, [entries, filters])

  const avg = entries.length
    ? Math.round(entries.reduce((s, e) => s + e.new_job_opening_amount, 0) / entries.length)
    : null
  const status = getMarketStatus(avg)
  const peak = entries.length ? Math.max(...entries.map(e => e.new_job_opening_amount)) : null
  const daysTracked = new Set(entries.map(e => e.date)).size

  async function handleSubmit() {
    const amount = Number(form.amount)
    if (!form.amount || isNaN(amount) || amount < 0) {
      return setFormError('Enter a valid number of openings.')
    }
    setFormError('')
    await onAdd({
      date: form.date,
      platform: 'LinkedIn',
      keywords: form.alert,
      location: 'San Francisco Bay Area',
      new_job_opening_amount: amount,
    })
    setForm(f => ({ ...f, amount: '', date: today() }))
    setShowForm(false)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  return (
    <section>
      <div className="section-eyebrow-row">
        <span className="section-eyebrow-label">Daily Job Opening Log</span>
        <button className="btn-primary" onClick={() => { setShowForm(v => !v); setFormError('') }}>
          {showForm ? 'Cancel' : '+ Log entry'}
        </button>
      </div>

      {saveSuccess && <div className="form-success" style={{ marginBottom: 12 }}>Entry saved successfully</div>}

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
              <label className="field-label">Alert</label>
              <select
                className="text-input"
                value={form.alert}
                onChange={e => setForm(f => ({ ...f, alert: e.target.value }))}
              >
                {ALERTS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">New job opening amount</label>
              <input
                type="number"
                min="0"
                className="text-input"
                placeholder="e.g. 42"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Auto-filled</label>
              <div className="auto-fill-badge">LinkedIn · San Francisco Bay Area</div>
            </div>
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <button className="btn-primary" onClick={handleSubmit}>Save entry</button>
          </div>
        </div>
      )}

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-label">Avg daily openings</div>
          <div className="summary-value">{avg !== null ? avg : '—'}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Market status</div>
          <div style={{ marginTop: 8 }}>
            {status
              ? <><span className={`status-tag status-${status.color}`}>{status.label}</span><div className="summary-hint">{status.desc}</div></>
              : <span className="summary-empty">no data</span>}
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Days tracked</div>
          <div className="summary-value">{daysTracked}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Peak openings</div>
          <div className="summary-value">{peak !== null ? peak : '—'}</div>
        </div>
      </div>

      <LineChart entries={entries} />

      <div className="filter-row" style={{ marginTop: '1rem' }}>
        <div className="field-group">
          <label className="field-label">Filter by alert</label>
          <select
            className="text-input"
            value={filters.alert}
            onChange={e => setFilters(f => ({ ...f, alert: e.target.value }))}
          >
            <option value="">All alerts</option>
            {ALERTS.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">Date from</label>
          <input
            type="date"
            className="text-input"
            value={filters.dateFrom}
            onChange={e => setFilters(f => ({ ...f, dateFrom: e.target.value }))}
          />
        </div>
        <div className="field-group">
          <label className="field-label">Date to</label>
          <input
            type="date"
            className="text-input"
            value={filters.dateTo}
            onChange={e => setFilters(f => ({ ...f, dateTo: e.target.value }))}
          />
        </div>
        {(filters.alert || filters.dateFrom || filters.dateTo) && (
          <div className="field-group" style={{ alignSelf: 'flex-end' }}>
            <button className="btn-ghost" onClick={() => setFilters({ alert: '', dateFrom: '', dateTo: '' })}>
              Clear filters
            </button>
          </div>
        )}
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
                <th>New job opening amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={6} className="table-empty">No entries yet. Log your first entry above.</td></tr>
                : filtered.map(e => (
                    <tr key={e.id}>
                      <td className="td-date">{e.date}</td>
                      <td>{e.platform}</td>
                      <td className="td-keywords" title={e.keywords}>{e.keywords}</td>
                      <td>{e.location}</td>
                      <td><strong>{e.new_job_opening_amount}</strong></td>
                      <td>
                        <button className="btn-remove" onClick={() => onDelete(e.id)} title="Delete entry">✕</button>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
