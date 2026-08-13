import { useState } from 'react'
import './MacroSection.css'

function formatJoltsValue(val) {
  if (val == null || val === '.' || val === '') return '—'
  const n = parseFloat(val)
  if (isNaN(n)) return '—'
  if (n > 1000) return `${(n / 1000).toFixed(1)}M`
  return String(n)
}

function formatQuitRate(val) {
  if (val == null || val === '.' || val === '') return '—'
  const n = parseFloat(val)
  if (isNaN(n)) return '—'
  return `${n.toFixed(1)}%`
}

export default function MacroSection({ data, onRefresh }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleRefresh() {
    setLoading(true)
    setError('')
    setSuccess(false)
    const result = await onRefresh()
    setLoading(false)
    if (result?.error) {
      setError(result.error)
    } else {
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  const quitRateNum = data?.quit_rate ? parseFloat(data.quit_rate) : null
  const quitSignal = quitRateNum !== null && !isNaN(quitRateNum)
    ? quitRateNum >= 2.0
      ? { label: 'High', color: 'green', desc: 'Workers confident in job market — active resignation means people believe they can find better roles' }
      : { label: 'Low', color: 'red', desc: 'Workers cautious — reluctance to quit signals soft market conditions' }
    : null

  return (
    <section>
      <div className="section-eyebrow">
        <span>Macro overview</span>
        <span className="data-source">FRED — BLS JOLTS</span>
      </div>

      <div className="macro-card">
        <div className="macro-card-header">
          <div>
            <div className="macro-card-title">JOLTS Indicators</div>
            <div className="macro-period">
              {data?.period ? data.period : 'No data — click Refresh to fetch'}
            </div>
          </div>
          <button className="btn-primary" onClick={handleRefresh} disabled={loading}>
            {loading ? 'Fetching…' : 'Refresh JOLTS data'}
          </button>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-label">Job openings</div>
            <div className="metric-value">{formatJoltsValue(data?.job_openings)}</div>
            <div className="metric-hint">Total unfilled positions</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Quit rate</div>
            <div className="metric-value">{formatQuitRate(data?.quit_rate)}</div>
            <div className="metric-hint">
              {quitSignal
                ? `${quitSignal.label} — ${quitSignal.color === 'green' ? 'confident market' : 'cautious market'}`
                : 'Voluntary resignations (%)'}
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Hires</div>
            <div className="metric-value">{formatJoltsValue(data?.hires)}</div>
            <div className="metric-hint">Monthly new hires</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Layoffs &amp; discharges</div>
            <div className="metric-value">{formatJoltsValue(data?.layoffs)}</div>
            <div className="metric-hint">Monthly separations</div>
          </div>
        </div>

        {error && <div className="form-error" style={{ marginBottom: 12 }}>{error}</div>}
        {success && <div className="form-success">JOLTS data updated successfully</div>}

        <div className="quit-section">
          <div className="quit-title">Quit rate interpretation</div>
          <div className="quit-grid">
            <div className={`quit-card quit-green${quitSignal?.color === 'green' ? ' quit-active' : ''}`}>
              <div className="quit-level">High quit rate (≥2.0%)</div>
              <div className="quit-desc">Workers confident in job market — active resignation means people believe they can find better roles</div>
            </div>
            <div className={`quit-card quit-red${quitSignal?.color === 'red' ? ' quit-active' : ''}`}>
              <div className="quit-level">Low quit rate (&lt;2.0%)</div>
              <div className="quit-desc">Workers cautious — reluctance to quit signals soft market conditions</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
