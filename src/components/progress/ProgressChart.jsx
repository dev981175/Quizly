import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const ranges = [
  { id: 'all', label: 'All time' },
  { id: '30d', label: '30 days' },
]

function scoreDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export default function ProgressChart({ attempts, onExplore }) {
  const [range, setRange] = useState('all')
  const data = useMemo(() => {
    const cutoff = range === '30d' ? Date.now() - 30 * 24 * 60 * 60 * 1000 : 0
    return attempts
      .map((attempt, index) => {
        const date = scoreDate(attempt.createdAt)
        return date && Number.isFinite(attempt.percentage)
          ? {
              id: attempt._id || `${date.getTime()}-${index}`,
              label: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
              fullDate: date.toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }),
              timestamp: date.getTime(),
              score: attempt.percentage,
            }
          : null
      })
      .filter((point) => point && (range !== '30d' || point.timestamp >= cutoff))
      .sort((first, second) => first.timestamp - second.timestamp)
      .slice(-16)
  }, [attempts, range])
  const latest = data.at(-1)
  const previous = data.at(-2)
  const delta = latest && previous ? latest.score - previous.score : null

  return (
    <section className="progress-chart-card" aria-labelledby="progress-chart-title">
      <div className="progress-chart-heading">
        <div>
          <div className="section-kicker">YOUR SCORE STORY</div>
          <h2 id="progress-chart-title">Progress over time</h2>
          <p>
            {data.length
              ? `${data.length} recent ${data.length === 1 ? 'result' : 'results'} · newest attempt on the right`
              : 'Your scores will trace a pattern as you practice.'}
          </p>
        </div>
        <div className="chart-range" role="group" aria-label="Choose progress chart date range">
          {ranges.map((item) => (
            <button
              key={item.id}
              type="button"
              className={range === item.id ? 'chart-range-active' : ''}
              aria-pressed={range === item.id}
              onClick={() => setRange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {data.length ? (
        <>
          <div className="chart-insight" aria-live="polite">
            <span className="chart-latest">
              <strong>{latest.score}%</strong>
              <span>latest score</span>
            </span>
            <span
              className={`chart-delta ${delta > 0 ? 'chart-delta-up' : delta < 0 ? 'chart-delta-down' : ''}`}
            >
              {delta > 0 ? (
                <ArrowUpRight size={15} />
              ) : delta < 0 ? (
                <ArrowDownRight size={15} />
              ) : (
                <Minus size={15} />
              )}
              {delta === null
                ? 'One result so far'
                : delta === 0
                  ? 'Holding steady'
                  : `${Math.abs(delta)} pts ${delta > 0 ? 'up' : 'down'} from your last quiz`}
            </span>
            <span className="chart-target-key">
              <i /> 80% goal
            </span>
          </div>
          <div
            className="progress-chart-plot"
            role="img"
            aria-label={`Quiz score progress chart. ${data.map((point) => `${point.fullDate}: ${point.score} percent`).join('; ')}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: -18 }}>
                <CartesianGrid vertical={false} stroke="#e8eee9" strokeDasharray="3 5" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#87928a', fontSize: 10 }}
                  minTickGap={22}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#87928a', fontSize: 10 }}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Score']}
                  labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullDate || _label}
                  contentStyle={{
                    border: '1px solid #e7ebe7',
                    borderRadius: 10,
                    boxShadow: '0 12px 28px rgba(39,58,48,.12)',
                    color: '#23332e',
                    fontSize: 12,
                  }}
                />
                <ReferenceLine y={80} stroke="#e2ac59" strokeDasharray="4 5" />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#167a59"
                  strokeWidth={3}
                  dot={{ r: 3, fill: '#fff', stroke: '#167a59', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: '#167a59', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-caption">
            Each point is a completed quiz. The gold line marks your 80% goal.
          </p>
        </>
      ) : (
        <div className="chart-empty">
          <span className="chart-empty-mark">
            <Minus size={20} />
          </span>
          <strong>
            {range === '30d'
              ? 'No scores in the last 30 days'
              : 'Your first score starts the graph'}
          </strong>
          <span>
            {range === '30d'
              ? 'Switch to all time or complete a quiz to see your trend.'
              : 'Complete a quiz and your score history will appear here.'}
          </span>
          {onExplore && (
            <button type="button" className="subtle-link" onClick={onExplore}>
              Explore quizzes <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
    </section>
  )
}
