import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import './LineChart.css'

export default function LineChart({ entries }) {
  const dataMap = {}
  entries.forEach(e => {
    if (!dataMap[e.date]) dataMap[e.date] = { date: e.date }
    if (e.keywords === 'Data Analyst Alert') dataMap[e.date].analyst = e.new_job_opening_amount
    if (e.keywords === 'Data Scientist Alert') dataMap[e.date].scientist = e.new_job_opening_amount
  })
  const chartData = Object.values(dataMap).sort((a, b) => a.date.localeCompare(b.date))
  const hasEnough = chartData.length >= 2

  return (
    <div className="chart-card">
      <div className="chart-title">Job Openings Trend</div>
      {!hasEnough ? (
        <div className="chart-placeholder">Add more entries to see the trend</div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <RechartsLineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}
            />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
            <Tooltip
              contentStyle={{
                fontSize: 12,
                background: 'var(--surface)',
                border: '0.5px solid var(--border-strong)',
                borderRadius: 8,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Line
              type="monotone"
              dataKey="analyst"
              name="Data Analyst Alert"
              stroke="#185fa5"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="scientist"
              name="Data Scientist Alert"
              stroke="#639922"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
