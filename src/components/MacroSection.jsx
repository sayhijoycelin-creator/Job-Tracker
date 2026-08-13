import { useState } from 'react'
import './MacroSection.css'

const QUIT_SIGNALS = [
  { level: 'High', desc: 'Workers confident in job market — active resignation means people believe they can find better roles', color: 'green' },
  { level: 'Low', desc: 'Workers cautious — reluctance to quit signals soft market conditions', color: 'red' },
]

export default function MacroSection({ data, onChange }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(data)

  const handleSave = () => {
    onChange(draft)
    setEditing(false)
  }

  const handleCancel = () => {
    setDraft(data)
    setEditing(false)
  }

  return (
    <section>
      <div className="section-eyebrow">
        <span>Job Market Overview</span>
        <span className="data-source">Sources: FRED JOLTS · Indeed Hiring Lab</span>
      </div>

      <div className="macro-card">
        <div className="macro-card-header">
          <div>
            <div className="macro-card-title">JOLTS Indicators</div>
            <div className="macro-period">{data.period}</div>
          </div>
          {!editing
            ? <button className="btn-ghost" onClick={() => { setDraft(data); setEditing(true) }}>Edit values</button>
            : <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-ghost" onClick={handleCancel}>Cancel</button>
                <button className="btn-primary" onClick={handleSave}>Save</button>
              </div>
          }
        </div>

        <div className="metrics-grid">
          {[
            { key: 'openings', label: 'Job openings', hint: 'Total unfilled positions' },
            { key: 'quits', label: 'Quit rate', hint: 'Voluntary resignations' },
            { key: 'hires', label: 'Hires', hint: 'Monthly new hires' },
            { key: 'layoffs', label: 'Layoffs & discharges', hint: 'Monthly separations' },
          ].map(({ key, label, hint }) => (
            <div key={key} className="metric-card">
              <div className="metric-label">{label}</div>
              {editing
                ? <input
                    className="metric-input"
                    value={draft[key]}
                    onChange={e => setDraft(d => ({ ...d, [key]: e.target.value }))}
                  />
                : <div className="metric-value">{data[key]}</div>
              }
              <div className="metric-hint">{hint}</div>
            </div>
          ))}
        </div>

        {editing && (
          <div style={{ marginTop: 12 }}>
            <label className="field-label">Period</label>
            <input
              className="text-input"
              style={{ maxWidth: 180 }}
              value={draft.period}
              onChange={e => setDraft(d => ({ ...d, period: e.target.value }))}
              placeholder="e.g. Oct 2024"
            />
          </div>
        )}

        <div className="quit-section">
          <div className="quit-title">Quit rate interpretation</div>
          <div className="quit-grid">
            {QUIT_SIGNALS.map(s => (
              <div key={s.level} className={`quit-card quit-${s.color}`}>
                <div className="quit-level">{s.level} quit rate</div>
                <div className="quit-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
