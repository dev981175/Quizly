import { useMemo } from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  LockKeyhole,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'

const MILESTONES = [
  {
    id: 'first-step',
    title: 'First steps',
    description: 'Complete your first quiz',
    icon: BookOpen,
    target: 1,
    value: (attempts) => attempts.length,
  },
  {
    id: 'steady-learner',
    title: 'Steady learner',
    description: 'Complete five practice sessions',
    icon: Flame,
    target: 5,
    value: (attempts) => attempts.length,
  },
  {
    id: 'perfect-score',
    title: 'Perfect recall',
    description: 'Earn a 100% quiz score',
    icon: Target,
    target: 1,
    value: (attempts) => (attempts.some((attempt) => attempt.percentage === 100) ? 1 : 0),
  },
  {
    id: 'curious-mind',
    title: 'Curious mind',
    description: 'Practice in three different topics',
    icon: Sparkles,
    target: 3,
    value: (attempts) =>
      new Set(attempts.map((attempt) => attempt.quiz?.category).filter(Boolean)).size,
  },
]

export function StudyGoalsPage({
  attempts,
  quizzes,
  insight,
  goal,
  onGoalChange,
  onSelect,
  onExplore,
}) {
  const weekDays = useMemo(() => {
    const today = new Date()
    const mondayOffset = (today.getDay() + 6) % 7
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset)
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const sessions = attempts.filter((attempt) => {
        const completedAt = new Date(attempt.createdAt)
        return (
          Number.isFinite(completedAt.getTime()) &&
          `${completedAt.getFullYear()}-${String(completedAt.getMonth() + 1).padStart(2, '0')}-${String(completedAt.getDate()).padStart(2, '0')}` ===
            key
        )
      }).length
      return {
        key,
        date,
        label: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date),
        day: date.getDate(),
        sessions,
        isToday:
          key ===
          `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
      }
    })
  }, [attempts])
  const weekCount = weekDays.reduce((total, day) => total + day.sessions, 0)
  const progress = Math.min(100, Math.round((weekCount / goal) * 100))
  const focusQuiz =
    (insight && quizzes.find((quiz) => quiz.category === insight.category)) ||
    [...quizzes].sort((first, second) => first.durationMinutes - second.durationMinutes)[0]
  const remaining = Math.max(0, goal - weekCount)

  return (
    <section className="learning-page study-goals-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> SMALL STEPS, STEADY MOMENTUM
          </div>
          <h1>
            Weekly goals<span className="title-period">.</span>
          </h1>
          <p>Build a rhythm that fits your week. Every quiz counts as a session.</p>
        </div>
        <div className="plan-progress-badge">
          <Target size={16} /> Weekly practice tracker
        </div>
      </header>

      <section className="weekly-goal-hero" aria-labelledby="weekly-goal-title">
        <div className="weekly-goal-copy">
          <span className="section-kicker">YOUR WEEKLY TARGET</span>
          <h2 id="weekly-goal-title">
            {remaining
              ? `${remaining} ${remaining === 1 ? 'session' : 'sessions'} to go.`
              : 'You made your week.'}
          </h2>
          <p>
            {remaining
              ? 'A short practice session is enough to move your progress forward.'
              : 'Your weekly goal is complete. Celebrate the consistency you built.'}
          </p>
          <div className="weekly-goal-controls" role="group" aria-label="Choose weekly quiz goal">
            {[3, 5, 7].map((target) => (
              <button
                key={target}
                type="button"
                className={
                  goal === target ? 'weekly-goal-option is-selected' : 'weekly-goal-option'
                }
                aria-pressed={goal === target}
                onClick={() => onGoalChange(target)}
              >
                {target} sessions
              </button>
            ))}
          </div>
        </div>
        <div
          className="weekly-goal-meter"
          aria-label={`${weekCount} of ${goal} sessions this week`}
        >
          <div className="weekly-goal-ring" style={{ '--goal-progress': `${progress}%` }}>
            <div>
              <strong>
                {weekCount}
                <span>/{goal}</span>
              </strong>
              <small>SESSIONS</small>
            </div>
          </div>
          <span>{progress}% of your goal</span>
        </div>
      </section>

      <section className="weekly-rhythm-panel" aria-labelledby="weekly-rhythm-title">
        <div className="weekly-rhythm-heading">
          <div>
            <span className="section-kicker">YOUR PRACTICE RHYTHM</span>
            <h2 id="weekly-rhythm-title">This week</h2>
          </div>
          <span className="weekly-rhythm-total">
            <Flame size={15} /> {weekCount} {weekCount === 1 ? 'session' : 'sessions'}
          </span>
        </div>
        <div className="weekly-days-grid">
          {weekDays.map((day) => (
            <div
              className={`weekly-day ${day.sessions ? 'weekly-day-active' : ''} ${day.isToday ? 'weekly-day-today' : ''}`}
              key={day.key}
            >
              <span>{day.label}</span>
              <strong>{day.day}</strong>
              <i
                aria-label={`${day.sessions} practice ${day.sessions === 1 ? 'session' : 'sessions'}`}
              />
              <small>
                {day.sessions
                  ? `${day.sessions} ${day.sessions === 1 ? 'session' : 'sessions'}`
                  : day.isToday
                    ? 'Today'
                    : '—'}
              </small>
            </div>
          ))}
        </div>
        <div
          className="weekly-goal-progress-track"
          role="progressbar"
          aria-label="Weekly goal progress"
          aria-valuenow={Math.min(weekCount, goal)}
          aria-valuemin={0}
          aria-valuemax={goal}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </section>

      <section className="goal-next-step">
        <div className="goal-next-step-icon">
          <Sparkles size={18} />
        </div>
        <div className="goal-next-step-copy">
          <span className="section-kicker">A GOOD NEXT STEP</span>
          <h2>{focusQuiz ? `Try ${focusQuiz.category} next` : 'Find a topic to explore'}</h2>
          <p>
            {insight
              ? `A focused ${insight.category} session is a good way to strengthen your recall.`
              : 'Choose a short quiz and start shaping your weekly practice rhythm.'}
          </p>
        </div>
        {focusQuiz ? (
          <button className="button button-primary" onClick={() => onSelect(focusQuiz)}>
            <BookOpen size={16} /> Start {focusQuiz.durationMinutes}-min quiz{' '}
            <ArrowRight size={15} />
          </button>
        ) : (
          <button className="button button-primary" onClick={onExplore}>
            Explore quizzes <ArrowRight size={15} />
          </button>
        )}
      </section>
    </section>
  )
}

export function StudyPlanPage({ quizzes, attempts, insight, onSelect, onExplore }) {
  const completedCategories = new Set(
    attempts.map((attempt) => attempt.quiz?.category).filter(Boolean)
  )
  const targetQuiz =
    (insight && quizzes.find((quiz) => quiz.category === insight.category)) || quizzes[0]
  const freshQuiz =
    quizzes.find((quiz) => !completedCategories.has(quiz.category)) || quizzes[1] || quizzes[0]
  const quickQuiz = [...quizzes].sort((a, b) => a.durationMinutes - b.durationMinutes)[0]
  const plan = [
    {
      label: 'Focus session',
      title: insight ? `Strengthen ${insight.category}` : 'Build your baseline',
      detail: insight
        ? `Your current average is ${insight.average}%. A short review can help it stick.`
        : 'Take a first quiz to discover where your knowledge is strongest.',
      quiz: targetQuiz,
      icon: Target,
      state: attempts.length ? 'PERSONALIZED' : 'START HERE',
    },
    {
      label: 'Explore something new',
      title: freshQuiz ? `Try ${freshQuiz.category}` : 'Explore the quiz library',
      detail: 'Switch topics to build breadth and keep your practice fresh.',
      quiz: freshQuiz,
      icon: Sparkles,
      state: 'NEW TOPIC',
    },
    {
      label: 'Quick review',
      title: quickQuiz ? `${quickQuiz.durationMinutes}-minute recall` : 'Choose a quick quiz',
      detail: 'A small session is an easy way to keep your momentum going.',
      quiz: quickQuiz,
      icon: Clock3,
      state: 'SHORT SESSION',
    },
  ]

  return (
    <section className="learning-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> A PLAN THAT MEETS YOU WHERE YOU ARE
          </div>
          <h1>
            Study plan<span className="title-period">.</span>
          </h1>
          <p>Three focused ways to make your next practice session count.</p>
        </div>
        <div className="plan-progress-badge">
          <CheckCircle2 size={16} /> {attempts.length} sessions completed
        </div>
      </header>
      <section className="plan-intro" aria-label="Your current learning focus">
        <div className="plan-intro-mark">
          <Sparkles size={20} />
        </div>
        <div>
          <span className="section-kicker">YOUR LEARNING RHYTHM</span>
          <h2>
            {insight
              ? `Let’s give ${insight.category} a little more attention.`
              : 'Start small. Build a learning rhythm.'}
          </h2>
          <p>
            {insight
              ? `Based on your ${insight.count} ${insight.count === 1 ? 'attempt' : 'attempts'} in this topic, this is a useful place to focus next.`
              : 'Complete a quiz and your plan will start adapting to the topics you practice.'}
          </p>
        </div>
      </section>
      <div className="plan-session-list">
        {plan.map(({ label, title, detail, quiz, icon: Icon, state }, index) => (
          <article className="plan-session" key={label}>
            <div className="plan-session-marker">{String(index + 1).padStart(2, '0')}</div>
            <div className="plan-session-copy">
              <span className="plan-session-state">{state}</span>
              <h2>{title}</h2>
              <p>{detail}</p>
              <div className="plan-session-meta">
                <span>
                  <Clock3 size={14} /> {quiz?.durationMinutes ?? '—'} min
                </span>
                <span>
                  <BookOpen size={14} /> {quiz?.questions?.length ?? 0} questions
                </span>
              </div>
            </div>
            <button
              className="plan-session-action"
              onClick={() => (quiz ? onSelect(quiz) : onExplore())}
              aria-label={`${label}: ${title}`}
            >
              <Icon size={18} />
              <span>Start</span>
              <ArrowRight size={15} />
            </button>
          </article>
        ))}
      </div>
      <button className="plan-library-link" onClick={onExplore}>
        Build your own path in the quiz library <ArrowRight size={15} />
      </button>
    </section>
  )
}

export function AchievementsPage({ attempts, streak, onExplore }) {
  const unlocked = MILESTONES.filter(
    (milestone) => milestone.value(attempts) >= milestone.target
  ).length
  const bestScore = attempts.length ? Math.max(...attempts.map((attempt) => attempt.percentage)) : 0

  return (
    <section className="learning-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> PROGRESS YOU CAN POINT TO
          </div>
          <h1>
            Achievements<span className="title-period">.</span>
          </h1>
          <p>Every milestone is earned from the practice you’ve completed.</p>
        </div>
        <div className="achievement-count">
          <Trophy size={17} /> <strong>{unlocked}</strong>
          <span>of {MILESTONES.length} unlocked</span>
        </div>
      </header>
      <section className="achievement-highlight" aria-label="Personal best">
        <div className="achievement-highlight-icon">
          <Award size={23} />
        </div>
        <div className="achievement-highlight-copy">
          <span className="section-kicker">YOUR PERSONAL BEST</span>
          <strong>{attempts.length ? `${bestScore}%` : 'Ready for your first score'}</strong>
          <span>
            {attempts.length
              ? 'Highest score across completed quizzes'
              : 'Your first completed quiz will set the baseline.'}
          </span>
        </div>
        <div className="achievement-highlight-streak">
          <Flame size={17} />
          <strong>{streak}</strong>
          <span>day streak</span>
        </div>
      </section>
      <div className="achievement-grid">
        {MILESTONES.map((milestone) => {
          const Icon = milestone.icon
          const progress = Math.min(milestone.value(attempts), milestone.target)
          const earned = progress >= milestone.target
          return (
            <article
              className={`achievement-card ${earned ? 'achievement-earned' : ''}`}
              key={milestone.id}
            >
              <div className="achievement-card-top">
                <span className="achievement-icon">
                  <Icon size={20} />
                </span>
                <span className={`achievement-status ${earned ? 'is-earned' : ''}`}>
                  {earned ? (
                    <>
                      <CheckCircle2 size={13} /> EARNED
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={12} /> IN PROGRESS
                    </>
                  )}
                </span>
              </div>
              <h2>{milestone.title}</h2>
              <p>{milestone.description}</p>
              <div className="achievement-progress-label">
                <span>Progress</span>
                <strong>
                  {progress}/{milestone.target}
                </strong>
              </div>
              <div
                className="achievement-progress"
                role="progressbar"
                aria-label={`${milestone.title} progress`}
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={milestone.target}
              >
                <span style={{ width: `${Math.round((progress / milestone.target) * 100)}%` }} />
              </div>
            </article>
          )
        })}
      </div>
      {!attempts.length && (
        <div className="achievement-empty">
          <span>Milestones unlock as you practice. Your first one is just one quiz away.</span>
          <button className="button button-primary" onClick={onExplore}>
            Find a quiz <ArrowRight size={15} />
          </button>
        </div>
      )}
    </section>
  )
}
