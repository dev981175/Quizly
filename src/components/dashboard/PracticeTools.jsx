import { useEffect, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers3,
  LockKeyhole,
  BookOpen,
  Sparkles,
  Clock3,
  Pause,
  Play,
  RotateCcw,
  Target,
  Timer,
  XCircle,
} from 'lucide-react'
import { api } from '../../lib/api.js'

export function ReviewPage({ attempts, user, onLogin }) {
  const [selectedAttempt, setSelectedAttempt] = useState(null)
  const [review, setReview] = useState(null)
  const [loadingId, setLoadingId] = useState('')
  const [error, setError] = useState('')

  async function openReview(attempt) {
    if (!user) {
      onLogin()
      return
    }
    setLoadingId(attempt._id)
    setSelectedAttempt(attempt._id)
    setReview(null)
    setError('')
    try {
      const data = await api(`/attempts/${attempt._id}/review`)
      setReview(data.review)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoadingId('')
    }
  }

  return (
    <section className="learning-page practice-tools-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> LEARN FROM EVERY ATTEMPT
          </div>
          <h1>
            Review answers<span className="title-period">.</span>
          </h1>
          <p>Revisit your choices, spot the tricky questions, and strengthen what sticks.</p>
        </div>
        <div className="plan-progress-badge">
          <CheckCircle2 size={16} /> {attempts.length} sessions to review
        </div>
      </header>
      {!user ? (
        <div className="practice-empty">
          <span className="practice-empty-icon">
            <CheckCircle2 size={22} />
          </span>
          <h2>Your answer reviews are private</h2>
          <p>Sign in to revisit saved quiz attempts and see which answers to practice again.</p>
          <button className="button button-primary" onClick={onLogin}>
            Sign in to review <ArrowRight size={15} />
          </button>
        </div>
      ) : attempts.length === 0 ? (
        <div className="practice-empty">
          <span className="practice-empty-icon">
            <CheckCircle2 size={22} />
          </span>
          <h2>Your first review is one quiz away</h2>
          <p>Complete a practice session and your answers will appear here.</p>
        </div>
      ) : (
        <div className="review-layout">
          <div className="review-attempt-list" aria-label="Completed quizzes">
            {attempts.map((attempt) => (
              <button
                className={`review-attempt ${selectedAttempt === attempt._id ? 'review-attempt-active' : ''}`}
                key={attempt._id}
                onClick={() => openReview(attempt)}
                aria-current={selectedAttempt === attempt._id ? 'true' : undefined}
                disabled={loadingId === attempt._id}
              >
                <span className="review-attempt-icon">
                  <Clock3 size={17} />
                </span>
                <span className="review-attempt-copy">
                  <strong>{attempt.quiz?.title || 'Quiz session'}</strong>
                  <small>
                    {attempt.quiz?.category || 'Practice'} ·{' '}
                    {new Date(attempt.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </small>
                </span>
                <span
                  className={`review-score ${attempt.percentage >= 70 ? 'review-score-strong' : ''}`}
                >
                  {attempt.percentage}%
                </span>
              </button>
            ))}
          </div>
          <section className="review-detail" aria-live="polite">
            {!selectedAttempt ? (
              <div className="review-detail-empty">
                <span className="practice-empty-icon">
                  <ArrowRight size={20} />
                </span>
                <h2>Choose a quiz to review</h2>
                <p>Your answers and correct choices will appear here.</p>
              </div>
            ) : loadingId ? (
              <div className="review-detail-empty" aria-busy="true">
                <span className="loading-dot" />
                <p>Loading your answer review…</p>
              </div>
            ) : error ? (
              <div className="review-error" role="alert">
                <XCircle size={20} />
                <div>
                  <strong>Review unavailable</strong>
                  <p>{error}</p>
                </div>
              </div>
            ) : review ? (
              <>
                <div className="review-detail-heading">
                  <div>
                    <span className="section-kicker">ANSWER BREAKDOWN</span>
                    <h2>{review.quizTitle}</h2>
                  </div>
                  <span className="review-detail-count">{review.questions.length} questions</span>
                </div>
                <div className="review-question-list">
                  {review.questions.map((item, index) => (
                    <article
                      className={`review-question ${item.isCorrect ? 'review-question-correct' : 'review-question-missed'}`}
                      key={`${item.prompt}-${index}`}
                    >
                      <div className="review-question-title">
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <strong>{item.prompt}</strong>
                        {item.isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                      </div>
                      <p className="review-answer-line">
                        <span>Your answer</span>
                        <strong>{item.options[item.selectedOption] ?? 'Not answered'}</strong>
                      </p>
                      {!item.isCorrect && (
                        <p className="review-answer-line review-correct-answer">
                          <span>Correct answer</span>
                          <strong>{item.options[item.correctOption]}</strong>
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </section>
  )
}

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function FocusPage({ onExplore }) {
  const [mode, setMode] = useState('focus')
  const [remaining, setRemaining] = useState(FOCUS_SECONDS)
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(0)
  const duration = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS
  const progress = ((duration - remaining) / duration) * 100

  useEffect(() => {
    if (!running) return undefined
    const interval = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          window.clearInterval(interval)
          setRunning(false)
          if (mode === 'focus') setCompleted((count) => count + 1)
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [running, mode])

  function changeMode(nextMode) {
    setRunning(false)
    setMode(nextMode)
    setRemaining(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS)
  }

  function reset() {
    setRunning(false)
    setRemaining(duration)
  }

  return (
    <section className="learning-page practice-tools-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> MAKE SPACE FOR DEEP PRACTICE
          </div>
          <h1>
            Focus room<span className="title-period">.</span>
          </h1>
          <p>A gentle timer for one distraction-free study session at a time.</p>
        </div>
        <div className="plan-progress-badge">
          <Timer size={16} /> {completed} focus {completed === 1 ? 'session' : 'sessions'} today
        </div>
      </header>
      <div className="focus-room">
        <div className="focus-room-copy">
          <span className="section-kicker">A LITTLE FOCUS GOES A LONG WAY</span>
          <h2>{mode === 'focus' ? 'One thing at a time.' : 'Take a real pause.'}</h2>
          <p>
            {mode === 'focus'
              ? 'Settle in, pick a topic, and give your attention a place to land.'
              : 'Step away from the screen. Your next round will be here when you are.'}
          </p>
          <div className="focus-mode-switch" role="group" aria-label="Timer mode">
            <button
              className={mode === 'focus' ? 'focus-mode-active' : ''}
              onClick={() => changeMode('focus')}
            >
              Focus · 25 min
            </button>
            <button
              className={mode === 'break' ? 'focus-mode-active' : ''}
              onClick={() => changeMode('break')}
            >
              Short break · 5 min
            </button>
          </div>
          <button className="text-button focus-library-link" onClick={onExplore}>
            Choose a quiz for this session <ArrowRight size={15} />
          </button>
        </div>
        <div className="focus-timer" aria-label={`${formatTime(remaining)} remaining`}>
          <div className="focus-timer-face" style={{ '--timer-progress': `${progress}%` }}>
            <span className="focus-timer-label">
              {running
                ? 'IN SESSION'
                : remaining === 0
                  ? 'COMPLETE'
                  : mode === 'focus'
                    ? 'FOCUS TIME'
                    : 'TAKE A BREATHER'}
            </span>
            <strong aria-live="off">{formatTime(remaining)}</strong>
            <span className="focus-timer-caption">
              {mode === 'focus' ? 'MINUTES : SECONDS' : 'MINUTES : SECONDS'}
            </span>
          </div>
          <div className="focus-timer-actions">
            <button
              className="button button-primary"
              onClick={() => (remaining === 0 ? reset() : setRunning((current) => !current))}
            >
              {remaining === 0 ? (
                <RotateCcw size={16} />
              ) : running ? (
                <Pause size={16} />
              ) : (
                <Play size={16} />
              )}
              {remaining === 0 ? 'Start another' : running ? 'Pause session' : 'Start focusing'}
            </button>
            <button className="icon-button focus-reset" onClick={reset} aria-label="Reset timer">
              <RotateCcw size={17} />
            </button>
          </div>
        </div>
      </div>
      <div className="focus-tips-grid">
        <article>
          <span>01</span>
          <div>
            <strong>Choose one small goal</strong>
            <p>A single topic makes it easier to begin.</p>
          </div>
        </article>
        <article>
          <span>02</span>
          <div>
            <strong>Keep your pace gentle</strong>
            <p>Pause any time. Consistency beats intensity.</p>
          </div>
        </article>
        <article>
          <span>03</span>
          <div>
            <strong>Finish with a quick check-in</strong>
            <p>Try a short quiz to see what you remember.</p>
          </div>
        </article>
      </div>
    </section>
  )
}

function getDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function DailyChallengePage({ quizzes, attempts, onSelect, onExplore }) {
  const todayKey = getDayKey()
  const dayNumber = Math.floor(new Date(`${todayKey}T00:00:00`).getTime() / 86400000)
  const challenge = quizzes.length
    ? quizzes[((dayNumber % quizzes.length) + quizzes.length) % quizzes.length]
    : null
  const completedToday = attempts.some((attempt) => {
    const completedAt = new Date(attempt.createdAt)
    return (
      attempt.quiz?.title === challenge?.title &&
      Number.isFinite(completedAt.getTime()) &&
      getDayKey(completedAt) === todayKey
    )
  })
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  return (
    <section className="learning-page practice-tools-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> A FRESH PROMPT EVERY DAY
          </div>
          <h1>
            Daily challenge<span className="title-period">.</span>
          </h1>
          <p>A small, focused session to keep your learning momentum moving.</p>
        </div>
        <div className="plan-progress-badge">
          <CalendarDays size={16} /> {dateLabel}
        </div>
      </header>
      {challenge ? (
        <section className="daily-challenge-card" aria-labelledby="daily-challenge-title">
          <div className="daily-challenge-content">
            <span className="daily-challenge-kicker">
              <Sparkles size={15} /> TODAY&apos;S PICK
            </span>
            <span className="daily-challenge-category">
              {challenge.category} · {challenge.level}
            </span>
            <h2 id="daily-challenge-title">{challenge.title}</h2>
            <p>Take a short round, trust your recall, and see what you want to revisit next.</p>
            <div className="daily-challenge-details">
              <span>
                <Clock3 size={15} /> {challenge.durationMinutes} minutes
              </span>
              <span>
                <CheckCircle2 size={15} /> {challenge.questions.length} questions
              </span>
            </div>
            <button className="button button-primary" onClick={() => onSelect(challenge)}>
              {completedToday ? 'Practice again' : 'Start today’s challenge'}{' '}
              <ArrowRight size={16} />
            </button>
          </div>
          <aside className="daily-challenge-side">
            <div className={`challenge-completion-mark ${completedToday ? 'challenge-done' : ''}`}>
              {completedToday ? <Check size={27} /> : <Target size={25} />}
            </div>
            <strong>{completedToday ? 'Challenge complete' : 'Your next small win'}</strong>
            <span>
              {completedToday
                ? 'Nice work. Your practice is part of today’s progress.'
                : 'One quiz is all it takes to complete today’s challenge.'}
            </span>
            <div className="challenge-next-note">
              <span className="status-dot" /> New challenge each day
            </div>
          </aside>
        </section>
      ) : (
        <div className="practice-empty">
          <h2>No challenge is available yet</h2>
          <p>Visit the quiz library to find a topic to practice.</p>
          <button className="button button-primary" onClick={onExplore}>
            Explore quizzes <ArrowRight size={15} />
          </button>
        </div>
      )}
      <section className="challenge-howto" aria-label="Daily challenge tips">
        <article>
          <span>01</span>
          <div>
            <strong>Keep it light</strong>
            <p>A quick session is a meaningful start.</p>
          </div>
        </article>
        <article>
          <span>02</span>
          <div>
            <strong>Learn from the result</strong>
            <p>Review an answer you want to remember.</p>
          </div>
        </article>
        <article>
          <span>03</span>
          <div>
            <strong>Come back tomorrow</strong>
            <p>Consistency grows through small returns.</p>
          </div>
        </article>
      </section>
    </section>
  )
}

export function FlashcardsPage({ attempts, user, onLogin }) {
  const [selectedAttempt, setSelectedAttempt] = useState(null)
  const [cards, setCards] = useState([])
  const [cardIndex, setCardIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [loadingId, setLoadingId] = useState('')
  const [error, setError] = useState('')
  const [reviewed, setReviewed] = useState({})
  const card = cards[cardIndex]
  const reviewedCount = Object.values(reviewed).filter(Boolean).length

  async function loadCards(attempt) {
    if (!user) {
      onLogin()
      return
    }
    setSelectedAttempt(attempt._id)
    setLoadingId(attempt._id)
    setCards([])
    setCardIndex(0)
    setRevealed(false)
    setError('')
    try {
      const response = await api(`/attempts/${attempt._id}/review`)
      setCards(response.review.questions || [])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoadingId('')
    }
  }

  function changeCard(direction) {
    setCardIndex((current) => Math.min(cards.length - 1, Math.max(0, current + direction)))
    setRevealed(false)
  }

  function markReviewed(value) {
    setReviewed((current) => ({ ...current, [`${selectedAttempt}:${cardIndex}`]: value }))
    if (cardIndex < cards.length - 1) changeCard(1)
  }

  return (
    <section className="learning-page practice-tools-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> RETRIEVE, REVEAL, REPEAT
          </div>
          <h1>
            Flashcards<span className="title-period">.</span>
          </h1>
          <p>Turn your completed quiz questions into a quick active-recall session.</p>
        </div>
        <div className="plan-progress-badge">
          <Layers3 size={16} /> {reviewedCount} cards reviewed
        </div>
      </header>
      {!user ? (
        <div className="practice-empty">
          <span className="practice-empty-icon">
            <LockKeyhole size={22} />
          </span>
          <h2>Your flashcards are private</h2>
          <p>Sign in to turn your completed quizzes into personal recall cards.</p>
          <button className="button button-primary" onClick={onLogin}>
            Sign in to study <ArrowRight size={15} />
          </button>
        </div>
      ) : attempts.length === 0 ? (
        <div className="practice-empty">
          <span className="practice-empty-icon">
            <Layers3 size={22} />
          </span>
          <h2>Your first deck is waiting</h2>
          <p>Complete a quiz and its questions will become a private flashcard deck.</p>
        </div>
      ) : (
        <div className="flashcard-workspace">
          <aside className="flashcard-decks" aria-label="Your flashcard decks">
            <div className="flashcard-decks-heading">
              <span className="section-kicker">YOUR DECKS</span>
              <strong>{attempts.length} sessions</strong>
            </div>
            {attempts.map((attempt) => (
              <button
                key={attempt._id}
                type="button"
                className={`flashcard-deck ${selectedAttempt === attempt._id ? 'flashcard-deck-active' : ''}`}
                onClick={() => loadCards(attempt)}
                disabled={loadingId === attempt._id}
                aria-pressed={selectedAttempt === attempt._id}
              >
                <span className="flashcard-deck-icon">
                  <BookOpen size={17} />
                </span>
                <span className="flashcard-deck-copy">
                  <strong>{attempt.quiz?.title || 'Quiz review'}</strong>
                  <small>
                    {attempt.total} cards · {attempt.percentage}% score
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
          </aside>
          <section className="flashcard-stage" aria-live="polite">
            {loadingId ? (
              <div className="flashcard-empty" aria-busy="true">
                <span className="loading-dot" />
                <p>Building your deck…</p>
              </div>
            ) : error ? (
              <div className="flashcard-empty" role="alert">
                <strong>Couldn&apos;t load this deck</strong>
                <p>{error}</p>
              </div>
            ) : card ? (
              <>
                <div className="flashcard-progress-row">
                  <span>
                    {selectedAttempt &&
                      attempts.find((attempt) => attempt._id === selectedAttempt)?.quiz?.title}
                  </span>
                  <strong>
                    Card {cardIndex + 1} <span>/ {cards.length}</span>
                  </strong>
                </div>
                <div className={`recall-card ${revealed ? 'recall-card-revealed' : ''}`}>
                  <span className="recall-card-label">{revealed ? 'THE ANSWER' : 'PROMPT'}</span>
                  <h2>{revealed ? card.options?.[card.correctOption] : card.prompt}</h2>
                  {!revealed && card.options?.length > 0 && (
                    <ol className="recall-options">
                      {card.options.map((option, index) => (
                        <li key={`${option}-${index}`}>{option}</li>
                      ))}
                    </ol>
                  )}
                  {revealed && card.options?.[card.selectedOption] !== undefined && (
                    <p className="recall-your-answer">
                      Your answer: {card.options[card.selectedOption]}
                      {card.isCorrect ? ' · Correct' : ' · Revisit this one'}
                    </p>
                  )}
                  <button
                    className="recall-reveal-button"
                    onClick={() => setRevealed((value) => !value)}
                  >
                    {revealed ? <RotateCcw size={16} /> : <Eye size={16} />}
                    {revealed ? 'Show prompt' : 'Reveal answer'}
                  </button>
                </div>
                <div className="flashcard-controls">
                  <button
                    className="button button-outline"
                    onClick={() => changeCard(-1)}
                    disabled={cardIndex === 0}
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <div
                    className="flashcard-dots"
                    aria-label={`Card ${cardIndex + 1} of ${cards.length}`}
                  >
                    {cards.map((item, index) => (
                      <span
                        className={index === cardIndex ? 'flashcard-dot-active' : ''}
                        key={`${item.prompt}-${index}`}
                      />
                    ))}
                  </div>
                  {revealed ? (
                    <div className="flashcard-self-check">
                      <button className="button button-outline" onClick={() => markReviewed(false)}>
                        Review again
                      </button>
                      <button className="button button-primary" onClick={() => markReviewed(true)}>
                        <Check size={15} /> Got it
                      </button>
                    </div>
                  ) : (
                    <button
                      className="button button-primary"
                      onClick={() => changeCard(1)}
                      disabled={cardIndex === cards.length - 1}
                    >
                      Next <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flashcard-empty">
                <span className="practice-empty-icon">
                  <Sparkles size={21} />
                </span>
                <h2>Pick a deck to begin</h2>
                <p>Choose a completed quiz and test your memory before revealing the answer.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  )
}
