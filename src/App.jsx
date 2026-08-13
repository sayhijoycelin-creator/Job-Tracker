import { useState, useEffect } from 'react'
import MacroSection from './components/MacroSection.jsx'
import MicroSection from './components/MicroSection.jsx'
import './App.css'

const SAMPLE_ENTRIES = [
  { id: 1, date: '2024-10-01', platform: 'LinkedIn', keywords: '"SWE" OR "SDE"', location: 'Toronto, CA', count: 85, notes: 'Tuesday, normal volume' },
  { id: 2, date: '2024-10-02', platform: 'LinkedIn', keywords: '"SWE" OR "SDE"', location: 'Toronto, CA', count: 92, notes: '' },
  { id: 3, date: '2024-10-03', platform: 'LinkedIn', keywords: '"SWE" OR "SDE"', location: 'Toronto, CA', count: 78, notes: '' },
  { id: 4, date: '2024-10-04', platform: 'LinkedIn', keywords: '"SWE" OR "SDE"', location: 'Toronto, CA', count: 65, notes: 'Friday, volume dropping' },
  { id: 5, date: '2024-10-05', platform: 'LinkedIn', keywords: '"SWE" OR "SDE"', location: 'Toronto, CA', count: 15, notes: 'Saturday, weekend effect' },
]

export default function App() {
  const [entries, setEntries] = useState(() => {
    try {
      const saved = localStorage.getItem('jmt-entries')
      return saved ? JSON.parse(saved) : SAMPLE_ENTRIES
    } catch {
      return SAMPLE_ENTRIES
    }
  })

  const [macroData, setMacroData] = useState(() => {
    try {
      const saved = localStorage.getItem('jmt-macro')
      return saved ? JSON.parse(saved) : {
        openings: '7.6M', quits: '2.1%', hires: '5.3M', layoffs: '1.8M', period: 'Oct 2024'
      }
    } catch {
      return { openings: '7.6M', quits: '2.1%', hires: '5.3M', layoffs: '1.8M', period: 'Oct 2024' }
    }
  })

  useEffect(() => {
    localStorage.setItem('jmt-entries', JSON.stringify(entries))
  }, [entries])

  useEffect(() => {
    localStorage.setItem('jmt-macro', JSON.stringify(macroData))
  }, [macroData])

  const addEntry = (entry) => {
    const newEntry = { ...entry, id: Date.now() }
    setEntries(prev => [...prev, newEntry])
  }

  const deleteEntry = (id) => {
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  return (
    <div>
      <header className="app-header">
        <div className="header-eyebrow">Dashboard</div>
        <h1 className="header-title">Job Market Demand Tracker</h1>
        <p className="header-sub">Macro indicators from JOLTS + daily micro job opening log</p>
      </header>

      <MacroSection data={macroData} onChange={setMacroData} />

      <div className="section-divider" />

      <MicroSection entries={entries} onAdd={addEntry} onDelete={deleteEntry} />
    </div>
  )
}
