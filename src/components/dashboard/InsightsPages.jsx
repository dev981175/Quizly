import { useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Compass,
  CheckCircle2,
  Clock3,
  Flame,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'

function dateKey(value) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatMonth(date) {
  return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date)
}

function getCategoryStats(attempts) {
  const categories = new Map()
  attempts.forEach((attempt) => {
    const name = attempt.quiz?.category || 'Other'
    const current = categories.get(name) || { name, total: 0, count: 0, best: 0 }
    current.total += Number(attempt.percentage) || 0
    current.count += 1
    current.best = Math.max(current.best, Number(attempt.percentage) || 0)
    categories.set(name, current)
  })
  return [...categories.values()]
    .map((item) => ({ ...item, average: Math.round(item.total / item.count) }))
    .sort((first, second) => second.average - first.average)
}

export function InsightsPage({ attempts, onExplore }) {
  const categories = useMemo(() => getCategoryStats(attempts), [attempts])
  const recent = attempts.slice(0, 5).reverse()
  const average = attempts.length
    ? Math.round(
        attempts.reduce((sum, attempt) => sum + (Number(attempt.percentage) || 0), 0) /
          attempts.length
      )
    : 0
  const previousAverage =
    recent.length > 1
      ? Math.round(
          recent.slice(0, -1).reduce((sum, attempt) => sum + attempt.percentage, 0) /
            (recent.length - 1)
        )
      : null
  const recentAverage = recent.length
    ? Math.round(
        recent.reduce((sum, attempt) => sum + (Number(attempt.percentage) || 0), 0) / recent.length
      )
    : 0
  const change = previousAverage === null ? null : recentAverage - previousAverage

  const activeDays = new Set(attempts.map((attempt) => dateKey(attempt.createdAt)).filter(Boolean))
    .size
  const bestCategory = categories[0]
  const focusCategory = categories.length ? categories[categories.length - 1] : null

  return (
    <section className="learning-page insight-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> SMALL SIGNALS, REAL PROGRESS
          </div>
          <h1>
            Study insights<span className="title-period">.</span>
          </h1>
          <p>See what&apos;s clicking, where you&apos;re growing, and what to practice next.</p>
        </div>
        <div className="plan-progress-badge">
          <Sparkles size={16} /> Based on your practice
        </div>
      </header>

      {attempts.length ? (
        <>
          <section className="insight-summary-grid" aria-label="Learning insights summary">
            <article className="insight-summary insight-summary-featured">
              <span className="section-kicker">YOUR AVERAGE SCORE</span>
              <div className="insight-score-line">
                <strong>{average}%</strong>
                {change !== null && (
                  <span
                    className={change >= 0 ? 'insight-change-positive' : 'insight-change-negative'}
                  >
                    {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {Math.abs(change)} pts vs. recent attempts
                  </span>
                )}
              </div>
              <div
                className="insight-score-track"
                role="progressbar"
                aria-label="Average quiz score"
                aria-valuenow={average}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${average}%` }} />
              </div>
              <p>
                {average >= 80
                  ? 'Your recall is looking strong. Keep stretching into new topics.'
                  : 'Every session is building a clearer picture of what you know.'}
              </p>
            </article>
            <article className="insight-summary">
              <span className="insight-summary-icon">
                <CalendarDays size={17} />
              </span>
              <span className="section-kicker">DAYS IN PRACTICE</span>
              <strong>{activeDays}</strong>
              <p>{attempts.length} sessions across your learning journey</p>
            </article>
            <article className="insight-summary">
              <span className="insight-summary-icon insight-summary-icon-gold">
                <Trophy size={17} />
              </span>
              <span className="section-kicker">PERSONAL BEST</span>
              <strong>
                {Math.max(...attempts.map((attempt) => Number(attempt.percentage) || 0))}%
              </strong>
              <p>Your highest score across all attempts</p>
            </article>
          </section>

          <div className="insight-columns">
            <section className="insight-panel insight-topic-panel">
              <div className="section-head compact-head">
                <div>
                  <div className="section-kicker">TOPIC BY TOPIC</div>
                  <h2>Where you&apos;re growing</h2>
                </div>
                <span className="insight-panel-note">{categories.length} skill areas</span>
              </div>
              <div className="insight-topic-list">
                {categories.map((category, index) => (
                  <article className="insight-topic-row" key={category.name}>
                    <span
                      className={`insight-topic-rank ${index === 0 ? 'insight-topic-rank-top' : ''}`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="insight-topic-detail">
                      <div className="insight-topic-title">
                        <strong>{category.name}</strong>
                        <span>
                          {category.count} {category.count === 1 ? 'session' : 'sessions'}
                        </span>
                      </div>
                      <div
                        className="insight-topic-track"
                        role="progressbar"
                        aria-label={`${category.name} average score`}
                        aria-valuenow={category.average}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span style={{ width: `${category.average}%` }} />
                      </div>
                    </div>
                    <strong className="insight-topic-score">{category.average}%</strong>
                  </article>
                ))}
              </div>
              {focusCategory && (
                <div className="insight-nudge">
                  <span className="insight-nudge-icon">
                    <Target size={16} />
                  </span>
                  <p>
                    <strong>A good next focus</strong>
                    {focusCategory.average === bestCategory?.average
                      ? 'Explore another skill area to broaden your practice.'
                      : `A short ${focusCategory.name} refresh could help strengthen your recall.`}
                  </p>
                </div>
              )}
            </section>

            <section className="insight-panel insight-trend-panel">
              <div className="section-head compact-head">
                <div>
                  <div className="section-kicker">YOUR LATEST SESSIONS</div>
                  <h2>Score rhythm</h2>
                </div>
                <span className="insight-panel-note">Last {recent.length}</span>
              </div>
              <div
                className="insight-trend-chart"
                role="img"
                aria-label={`Recent scores: ${recent.map((attempt) => `${attempt.percentage} percent`).join(', ')}`}
              >
                {recent.map((attempt, index) => (
                  <div
                    className="insight-trend-column"
                    key={attempt._id || `${attempt.createdAt}-${index}`}
                  >
                    <span className="insight-trend-value">{attempt.percentage}%</span>
                    <div className="insight-trend-bar-wrap">
                      <span
                        className="insight-trend-bar"
                        style={{ height: `${Math.max(8, Number(attempt.percentage) || 0)}%` }}
                      />
                    </div>
                    <span className="insight-trend-date">
                      {new Intl.DateTimeFormat(undefined, {
                        month: 'short',
                        day: 'numeric',
                      }).format(new Date(attempt.createdAt))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="insight-trend-foot">
                <span>
                  <Clock3 size={14} /> Most recent first
                </span>
                <span>
                  {attempts.length} total {attempts.length === 1 ? 'attempt' : 'attempts'}
                </span>
              </div>
              <button className="subtle-link insight-calendar-link" onClick={onExplore}>
                Keep the momentum going <ArrowRight size={14} />
              </button>
            </section>
          </div>
        </>
      ) : (
        <div className="insight-empty">
          <span className="practice-empty-icon">
            <Sparkles size={22} />
          </span>
          <h2>Your learning patterns start with one quiz</h2>
          <p>
            Complete a practice session to see topic strengths, score trends, and personal
            milestones here.
          </p>
          <button className="button button-primary" onClick={onExplore}>
            Explore quizzes <ArrowRight size={15} />
          </button>
        </div>
      )}
    </section>
  )
}

export function TopicExplorerPage({ quizzes, attempts, onSelect, onExplore }) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const topics = useMemo(() => {
    const byTopic = new Map()
    quizzes.forEach((quiz) => {
      const topic = byTopic.get(quiz.category) || { name: quiz.category, quizzes: [], scores: [] }
      topic.quizzes.push(quiz)
      byTopic.set(quiz.category, topic)
    })
    attempts.forEach((attempt) => {
      const category = attempt.quiz?.category
      const topic = byTopic.get(category)
      if (topic && Number.isFinite(Number(attempt.percentage)))
        topic.scores.push(Number(attempt.percentage))
    })
    return [...byTopic.values()].map((topic) => ({
      ...topic,
      average: topic.scores.length
        ? Math.round(topic.scores.reduce((total, score) => total + score, 0) / topic.scores.length)
        : null,
      best: topic.scores.length ? Math.max(...topic.scores) : null,
    }))
  }, [quizzes, attempts])
  const filteredTopics = topics.filter((topic) => {
    const matchesQuery = topic.name.toLowerCase().includes(query.trim().toLowerCase())
    const matchesFilter =
      filter === 'all' ||
      (filter === 'started' ? topic.scores.length > 0 : topic.scores.length === 0)
    return matchesQuery && matchesFilter
  })
  const practicedCount = topics.filter((topic) => topic.scores.length).length
  const nextTopic =
    topics.find((topic) => topic.average !== null && topic.average < 80) || topics[0]

  return (
    <section className="learning-page topic-explorer-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> FOLLOW YOUR CURIOSITY
          </div>
          <h1>
            Topic explorer<span className="title-period">.</span>
          </h1>
          <p>Find a subject to practice and see how each skill is taking shape.</p>
        </div>
        <div className="plan-progress-badge">
          <Compass size={16} /> {practicedCount} of {topics.length} topics explored
        </div>
      </header>

      <section className="topic-explorer-banner" aria-label="Your learning map">
        <div className="topic-explorer-banner-copy">
          <span className="section-kicker">YOUR LEARNING MAP</span>
          <h2>
            {practicedCount ? 'Every topic opens a new path.' : 'Start anywhere. Keep discovering.'}
          </h2>
          <p>
            {practicedCount
              ? `You have explored ${practicedCount} ${practicedCount === 1 ? 'topic' : 'topics'} so far. Pick up a familiar skill or try something completely new.`
              : 'Choose a topic below to begin. Your completed quizzes will build a personal progress map here.'}
          </p>
          <div className="topic-explorer-stats">
            <span>
              <strong>{topics.length}</strong> topics
            </span>
            <span>
              <strong>{quizzes.length}</strong> quizzes
            </span>
            <span>
              <strong>{attempts.length}</strong> sessions
            </span>
          </div>
        </div>
        <div className="topic-explorer-mark" aria-hidden="true">
          <Compass size={44} strokeWidth={1.25} />
          <span>
            <i />
            <i />
            <i />
          </span>
        </div>
      </section>

      <div className="topic-explorer-toolbar">
        <div className="topic-filter-tabs" role="group" aria-label="Filter topics">
          {[
            ['all', 'All topics'],
            ['started', 'In progress'],
            ['new', 'Not started'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={filter === id ? 'topic-filter-active' : ''}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
              <span>
                {id === 'all'
                  ? topics.length
                  : id === 'started'
                    ? practicedCount
                    : topics.length - practicedCount}
              </span>
            </button>
          ))}
        </div>
        <label className="topic-search">
          <input
            type="search"
            aria-label="Search topics"
            placeholder="Find a topic"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {filteredTopics.length ? (
        <div className="topic-explorer-grid">
          {filteredTopics.map((topic, index) => {
            const quiz = topic.quizzes[0]
            const completed = topic.scores.length > 0
            return (
              <article className="topic-explorer-card" key={topic.name}>
                <div className="topic-explorer-card-top">
                  <span className="topic-explorer-index">{String(index + 1).padStart(2, '0')}</span>
                  <span
                    className={`topic-explorer-status ${completed ? 'topic-status-active' : ''}`}
                  >
                    {completed ? 'IN PRACTICE' : 'READY TO EXPLORE'}
                  </span>
                </div>
                <h2>{topic.name}</h2>
                <p>
                  {topic.quizzes.length} {topic.quizzes.length === 1 ? 'quiz' : 'quizzes'} ·{' '}
                  {topic.quizzes.reduce((total, item) => total + item.questions.length, 0)}{' '}
                  questions
                </p>
                <div className="topic-explorer-score">
                  <span>{completed ? 'Your average' : 'A good place to start'}</span>
                  <strong>{completed ? `${topic.average}%` : '—'}</strong>
                </div>
                <div
                  className="topic-explorer-track"
                  role="progressbar"
                  aria-label={`${topic.name} progress`}
                  aria-valuenow={topic.average ?? 0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${topic.average ?? 0}%` }} />
                </div>
                <div className="topic-explorer-card-footer">
                  <span>
                    {completed
                      ? `${topic.scores.length} ${topic.scores.length === 1 ? 'session' : 'sessions'} · best ${topic.best}%`
                      : `${quiz.durationMinutes} min · ${quiz.level}`}
                  </span>
                  <button
                    type="button"
                    className="topic-explorer-action"
                    onClick={() => onSelect(quiz)}
                    aria-label={`Start ${topic.name} quiz`}
                  >
                    <BookOpen size={15} /> Practice <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="topic-explorer-empty">
          <Compass size={22} />
          <strong>No topics match that view</strong>
          <span>Try another filter or search term to find a new direction.</span>
          <button
            type="button"
            className="subtle-link"
            onClick={() => {
              setFilter('all')
              setQuery('')
            }}
          >
            Show all topics <ArrowRight size={14} />
          </button>
        </div>
      )}

      {nextTopic && (
        <section className="topic-next-step">
          <span className="topic-next-step-icon">
            <Sparkles size={17} />
          </span>
          <div>
            <span className="section-kicker">A SUGGESTED NEXT STEP</span>
            <strong>
              {nextTopic.average === null
                ? `Explore ${nextTopic.name}`
                : `Give ${nextTopic.name} another round`}
            </strong>
            <p>
              {nextTopic.average === null
                ? 'A fresh topic is a simple way to discover what you enjoy.'
                : `Your current average is ${nextTopic.average}%. A focused session can help make it stick.`}
            </p>
          </div>
          <button
            type="button"
            className="button button-primary"
            onClick={() => onSelect(nextTopic.quizzes[0])}
          >
            Start practicing <ArrowRight size={15} />
          </button>
        </section>
      )}
      {!topics.length && (
        <div className="topic-explorer-empty">
          <Compass size={22} />
          <strong>Your topic map is waiting</strong>
          <span>Browse the library to find your first quiz.</span>
          <button type="button" className="button button-primary" onClick={onExplore}>
            Browse quizzes <ArrowRight size={15} />
          </button>
        </div>
      )}
    </section>
  )
}

export function PracticeCalendarPage({ attempts, onExplore }) {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDay, setSelectedDay] = useState(dateKey(new Date()))
  const today = new Date()
  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1)
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const currentMonth =
    month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const activityByDay = useMemo(() => {
    const map = new Map()
    attempts.forEach((attempt) => {
      const key = dateKey(attempt.createdAt)
      if (key) map.set(key, [...(map.get(key) || []), attempt])
    })
    return map
  }, [attempts])
  const days = Array.from({ length: monthStart.getDay() + daysInMonth }, (_, index) => {
    const day = index - monthStart.getDay() + 1
    return day > 0 ? day : null
  })
  const monthAttempts = [...activityByDay.entries()]
    .filter(([key]) =>
      key.startsWith(`${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-`)
    )
    .flatMap(([, values]) => values)
  const studyDays = [...activityByDay.keys()].filter((key) =>
    key.startsWith(`${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-`)
  ).length
  const selectedAttempts = activityByDay.get(selectedDay) || []
  const weekdayCounts = Array(7).fill(0)
  monthAttempts.forEach((attempt) => (weekdayCounts[new Date(attempt.createdAt).getDay()] += 1))
  const bestWeekday = weekdayCounts.indexOf(Math.max(...weekdayCounts))
  const bestDayName = monthAttempts.length
    ? new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(new Date(2024, 0, bestWeekday))
    : '—'

  function changeMonth(direction) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1))
    setSelectedDay('')
  }

  return (
    <section className="learning-page calendar-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> SHOW UP, IN YOUR OWN TIME
          </div>
          <h1>
            Practice calendar<span className="title-period">.</span>
          </h1>
          <p>A gentle view of the days you made time to learn.</p>
        </div>
        <div className="plan-progress-badge">
          <Flame size={16} /> {studyDays} active {studyDays === 1 ? 'day' : 'days'} this month
        </div>
      </header>

      <div className="calendar-layout">
        <section className="calendar-board" aria-label="Practice calendar">
          <div className="calendar-board-head">
            <div>
              <span className="section-kicker">YOUR PRACTICE HISTORY</span>
              <h2>{formatMonth(month)}</h2>
            </div>
            <div className="calendar-month-actions">
              <button
                className="icon-button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <ArrowRight className="calendar-previous-icon" size={17} />
              </button>
              <button
                className="icon-button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                disabled={currentMonth}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div className="calendar-grid" role="grid" aria-label={formatMonth(month)}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <span className="calendar-weekday" role="columnheader" key={day}>
                {day}
              </span>
            ))}
            {days.map((day, index) => {
              if (!day)
                return (
                  <span
                    className="calendar-day calendar-day-blank"
                    role="gridcell"
                    key={`blank-${index}`}
                  />
                )
              const key = dateKey(new Date(month.getFullYear(), month.getMonth(), day))
              const count = activityByDay.get(key)?.length || 0
              const isToday = key === dateKey(today)
              const isSelected = selectedDay === key
              const isFuture =
                new Date(month.getFullYear(), month.getMonth(), day) >
                new Date(today.getFullYear(), today.getMonth(), today.getDate())
              const intensity = count ? Math.min(4, count) : 0
              return (
                <button
                  className={`calendar-day calendar-level-${intensity} ${isToday ? 'calendar-day-today' : ''} ${isSelected ? 'calendar-day-selected' : ''}`}
                  role="gridcell"
                  aria-label={`${formatMonth(month)} ${day}${count ? `, ${count} ${count === 1 ? 'practice session' : 'practice sessions'}` : ', no practice sessions'}`}
                  aria-pressed={isSelected}
                  disabled={isFuture}
                  onClick={() => setSelectedDay(key)}
                  key={key}
                >
                  <span>{day}</span>
                  {count > 0 && <i aria-hidden="true" />}
                </button>
              )
            })}
          </div>
          <div className="calendar-legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <i className={`calendar-level-${level}`} key={level} />
            ))}
            <span>More</span>
          </div>
        </section>

        <aside className="calendar-side">
          <article className="calendar-stat-card calendar-stat-accent">
            <span className="calendar-stat-icon">
              <CheckCircle2 size={17} />
            </span>
            <span className="section-kicker">THIS MONTH</span>
            <strong>{monthAttempts.length}</strong>
            <p>
              {monthAttempts.length === 1
                ? 'practice session completed'
                : 'practice sessions completed'}
            </p>
          </article>
          <article className="calendar-stat-card">
            <span className="calendar-stat-icon calendar-stat-icon-muted">
              <Target size={17} />
            </span>
            <span className="section-kicker">DAYS YOU SHOWED UP</span>
            <strong>{studyDays}</strong>
            <p>
              out of {daysInMonth} days in{' '}
              {new Intl.DateTimeFormat(undefined, { month: 'long' }).format(month)}
            </p>
          </article>
          <article className="calendar-stat-card calendar-day-detail" aria-live="polite">
            <span className="section-kicker">
              {selectedDay
                ? new Intl.DateTimeFormat(undefined, {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  }).format(new Date(`${selectedDay}T12:00:00`))
                : 'PICK A DAY'}
            </span>
            {selectedAttempts.length ? (
              <>
                <strong>
                  {selectedAttempts.length} {selectedAttempts.length === 1 ? 'session' : 'sessions'}
                </strong>
                <div className="calendar-day-sessions">
                  {selectedAttempts.map((attempt, index) => (
                    <span key={attempt._id || index}>
                      {attempt.quiz?.title || 'Quiz practice'} <small>{attempt.percentage}%</small>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p>
                {selectedDay
                  ? 'A quiet day is part of a balanced learning rhythm.'
                  : 'Select any day to see your practice details.'}
              </p>
            )}
          </article>
        </aside>
      </div>
      <section className="calendar-reflection">
        <span className="calendar-reflection-icon">
          <Sparkles size={17} />
        </span>
        <div>
          <span className="section-kicker">A LITTLE REFLECTION</span>
          <p>
            {monthAttempts.length
              ? `You tend to practice most on ${bestDayName}s. Keep making room for the rhythm that works for you.`
              : 'Every learning rhythm starts somewhere. One small session is enough to light up your calendar.'}
          </p>
        </div>
        {!monthAttempts.length && (
          <button className="subtle-link" onClick={onExplore}>
            Find a quick quiz <ArrowRight size={14} />
          </button>
        )}
      </section>
    </section>
  )
}
