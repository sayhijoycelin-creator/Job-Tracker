import { useState, useEffect } from 'react'
import MacroSection from './components/MacroSection.jsx'
import MicroSection from './components/MicroSection.jsx'
import './App.css'

export default function App() {
  const [entries, setEntries] = useState([])
  const [macroData, setMacroData] = useState(null)

  useEffect(() => {
    fetchEntries()
    fetchMacro()
  }, [])

  async function fetchEntries() {
    try {
      const res = await fetch('/api/entries')
      const data = await res.json()
      setEntries(data)
    } catch (err) {
      console.error('Failed to fetch entries:', err)
    }
  }

  async function fetchMacro() {
    try {
      const res = await fetch('/api/macro/latest')
      const data = await res.json()
      setMacroData(data)
    } catch (err) {
      console.error('Failed to fetch macro data:', err)
    }
  }

  async function addEntry(entry) {
    await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    })
    fetchEntries()
  }

  async function deleteEntry(id) {
    await fetch(`/api/entries/${id}`, { method: 'DELETE' })
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  async function refreshMacro() {
    const res = await fetch('/api/macro/refresh', { method: 'POST' })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Refresh failed' }))
      return err
    }
    await fetchMacro()
    return {}
  }

  return (
    <div>
      <header className="app-header">
        <div className="header-eyebrow">Dashboard</div>
        <h1 className="header-title">Job Market Demand Tracker</h1>
        <p className="header-sub">Job Market Overview + Daily Job Opening Log</p>
      </header>

      <MacroSection data={macroData} onRefresh={refreshMacro} />

      <div className="section-divider" />

      <MicroSection entries={entries} onAdd={addEntry} onDelete={deleteEntry} />
    </div>
  )
}
