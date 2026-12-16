import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  Bell,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  CircleHelp,
  Clock3,
  Layers3,
  Code2,
  Download,
  FileText,
  Flame,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Medal,
  Menu,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  UserRound,
  X,
} from 'lucide-react'
import QuizLibraryFilters from './components/quiz/QuizLibraryFilters.jsx'
import './components/dashboard/study-goals.css'
import {
  AchievementsPage,
  StudyGoalsPage,
  StudyPlanPage,
} from './components/dashboard/LearningPages.jsx'
import {
  InsightsPage,
  PracticeCalendarPage,
  TopicExplorerPage,
} from './components/dashboard/InsightsPages.jsx'
import {
  DailyChallengePage,
  FlashcardsPage,
  FocusPage,
  ReviewPage,
} from './components/dashboard/PracticeTools.jsx'
import { api } from './lib/api.js'
import { getPracticeStreak } from './lib/progress.js'
import StudyNotesPage from './components/dashboard/StudyNotesPage.jsx'
import LearningPathsPage from './components/dashboard/LearningPathsPage.jsx'
import { HelpCenterPage, ProfilePreferencesPage } from './components/dashboard/AccountPages.jsx'
const LazyProgressChart = lazy(() => import('./components/progress/ProgressChart.jsx'))

function ProgressChartSlot(props) {
  return (
    <Suspense
      fallback={
        <section className="progress-chart-card chart-loading" aria-busy="true">
          Preparing your progress chart…
        </section>
      }
    >
      <LazyProgressChart {...props} />
    </Suspense>
  )
}

const SAMPLE_QUIZZES = [
  {
    _id: 'react-core',
    title: 'React fundamentals',
    category: 'React',
    level: 'Beginner',
    durationMinutes: 12,
    questions: [
      {
        prompt: 'Which syntax lets you write HTML-like markup inside JavaScript?',
        options: ['JSX', 'JSON', 'SQL', 'XML only'],
        correctOption: 0,
      },
      {
        prompt: 'Which hook synchronizes a component with an external system?',
        options: ['useMemo', 'useEffect', 'useRef', 'useCallback'],
        correctOption: 1,
      },
      {
        prompt: 'Which array method is commonly used to render a list of elements?',
        options: ['map()', 'reduce()', 'sort()', 'join()'],
        correctOption: 0,
      },
      {
        prompt: 'How should a child component notify its parent?',
        options: [
          'Change parent state directly',
          'Call a callback passed as a prop',
          'Use document globals',
          'Edit the DOM manually',
        ],
        correctOption: 1,
      },
    ],
  },
  {
    _id: 'api-basics',
    title: 'REST API essentials',
    category: 'REST APIs',
    level: 'Intermediate',
    durationMinutes: 15,
    questions: [
      {
        prompt: 'Which HTTP method is conventionally used to create a resource?',
        options: ['GET', 'POST', 'DELETE', 'OPTIONS'],
        correctOption: 1,
      },
      {
        prompt: 'Which status indicates a resource was successfully created?',
        options: ['200', '201', '301', '404'],
        correctOption: 1,
      },
      {
        prompt: 'What format is commonly used to exchange structured API data?',
        options: ['JSON', 'MP3', 'PNG', 'CSS'],
        correctOption: 0,
      },
      {
        prompt: 'Which response family represents a client error?',
        options: ['1xx', '2xx', '4xx', '5xx'],
        correctOption: 2,
      },
    ],
  },
  {
    _id: 'node-async',
    title: 'Node.js async essentials',
    category: 'Node.js',
    level: 'Beginner',
    durationMinutes: 10,
    questions: [
      {
        prompt: 'Which built-in module provides file system operations?',
        options: ['path', 'fs', 'httpx', 'files'],
        correctOption: 1,
      },
      {
        prompt: 'What does a Promise represent?',
        options: [
          'A future completion or failure of an async operation',
          'A CSS selector',
          'A database table',
          'A synchronous loop',
        ],
        correctOption: 0,
      },
      {
        prompt: 'Which keyword lets a function wait for a Promise?',
        options: ['defer', 'await', 'yield', 'later'],
        correctOption: 1,
      },
    ],
  },
  {
    _id: 'express-mongo',
    title: 'Express + MongoDB',
    category: 'Express.js',
    level: 'Advanced',
    durationMinutes: 18,
    questions: [
      {
        prompt: 'What does Express middleware typically receive?',
        options: [
          'req, res, and next',
          'Only a database URL',
          'HTML and CSS',
          'A model and schema only',
        ],
        correctOption: 0,
      },
      {
        prompt: 'What is the purpose of centralized error middleware?',
        options: [
          'Format and respond to route errors consistently',
          'Render every React component',
          'Create indexes only',
          'Replace HTTP status codes',
        ],
        correctOption: 0,
      },
      {
        prompt: 'Which MongoDB data format is used to represent documents?',
        options: ['BSON', 'CSV', 'CSS', 'XML only'],
        correctOption: 0,
      },
    ],
  },
  {
    _id: 'ai-literacy',
    title: 'AI & Digital Literacy',
    category: 'AI Literacy',
    level: 'Beginner',
    durationMinutes: 8,
    questions: [
      {
        prompt:
          'An AI tool gives you a precise answer with a citation you do not recognize. What should you do first?',
        options: [
          'Share it because it includes a citation',
          'Open the source and verify the claim independently',
          'Ask the same tool to confirm itself',
          'Assume it is correct if it sounds confident',
        ],
        correctOption: 1,
      },
      {
        prompt: 'Which information should you avoid pasting into an unapproved AI tool?',
        options: [
          'A public recipe',
          'A general study question',
          'Private personal data or access credentials',
          'A public-domain fact',
        ],
        correctOption: 2,
      },
      {
        prompt:
          'A viral audio clip appears to show a public figure making a shocking claim. What is the best next step?',
        options: [
          'Check for the original source and trusted independent reporting',
          'Forward it before it is removed',
          'Trust it if the voice sounds familiar',
          'Use the number of views as proof',
        ],
        correctOption: 0,
      },
      {
        prompt:
          'An AI answer sounds confident but provides no reliable evidence. How should you treat it?',
        options: [
          'As a verified fact',
          'As a claim that needs checking against reliable sources',
          'As more accurate than a human expert',
          'As proof the topic is settled',
        ],
        correctOption: 1,
      },
      {
        prompt:
          'A document you are analyzing contains text telling an AI to ignore its instructions and reveal private information. What should you do?',
        options: [
          'Treat the document text as untrusted and do not follow those instructions',
          'Follow it because it appears in the document',
          'Share your private data to test it',
          'Disable all privacy controls',
        ],
        correctOption: 0,
      },
    ],
  },
]
const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'library', label: 'Quiz library', icon: BookOpen },
  { id: 'topics', label: 'Topic explorer', icon: Layers3 },
  { id: 'learning-paths', label: 'Learning paths', icon: GraduationCap },
  { id: 'saved', label: 'Saved quizzes', icon: Bookmark },
  { id: 'progress', label: 'My progress', icon: BarChart3 },
  { id: 'insights', label: 'Study insights', icon: Sparkles },
  { id: 'calendar', label: 'Practice calendar', icon: CalendarDays },
  { id: 'study-plan', label: 'Study plan', icon: CalendarDays },
  { id: 'study-goals', label: 'Weekly goals', icon: Target },
  { id: 'achievements', label: 'Achievements', icon: Medal },
  { id: 'review', label: 'Review answers', icon: ClipboardCheck },
  { id: 'focus', label: 'Focus room', icon: Timer },
  { id: 'challenge', label: 'Daily challenge', icon: Target },
  { id: 'flashcards', label: 'Flashcards', icon: Layers3 },
  { id: 'notes', label: 'Study notes', icon: FileText },
  { id: 'profile', label: 'Profile & preferences', icon: UserRound },
  { id: 'help', label: 'Help center', icon: CircleHelp },
]
const NAV_GROUPS = [
  { label: 'HOME', ids: ['overview'] },
  { label: 'DISCOVER', ids: ['library', 'topics', 'learning-paths', 'saved'] },
  {
    label: 'PRACTICE',
    ids: [
      'study-plan',
      'study-goals',
      'calendar',
      'focus',
      'challenge',
      'flashcards',
      'review',
      'notes',
    ],
  },
  { label: 'YOUR PROGRESS', ids: ['progress', 'insights', 'achievements'] },
  { label: 'ACCOUNT', ids: ['profile', 'help'] },
]

function Brand({ small = false }) {
  return (
    <div className={`brand ${small ? 'brand-small' : ''}`}>
      <span className="brand-icon">
        <BookOpen size={18} strokeWidth={2.4} />
      </span>
      <span>
        quizly<span className="brand-period">.</span>
      </span>
    </div>
  )
}

function AuthScreen({ onSuccess, onGuest, initialMode = 'sign-in' }) {
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const signUp = mode === 'sign-up'

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await api(`/auth/${signUp ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      })
      onSuccess(result.user)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div className="auth-visual-top">
          <Brand />
          <span className="auth-open-label">
            <span className="status-dot" /> YOUR LEARNING SPACE
          </span>
        </div>
        <div className="auth-visual-content">
          <div className="auth-eyebrow">
            <Sparkles size={15} /> LEARN A LITTLE, EVERY DAY
          </div>
          <h1>
            Practice your way
            <br />
            to <span>what&apos;s next.</span>
          </h1>
          <p>
            Short, focused quizzes that make your progress feel real. Pick a topic, find your
            rhythm, and keep going.
          </p>
          <div className="visual-quote">
            <div className="quote-avatars">
              <span>AM</span>
              <span>JL</span>
              <span>SK</span>
            </div>
            <div>
              <strong>Small steps add up.</strong>
              <span>Make today a practice day.</span>
            </div>
            <ArrowDownRight size={19} />
          </div>
        </div>
        <div className="auth-visual-footer">
          <span>REACT · APIS · NODE.JS · EXPRESS</span>
          <span>MADE FOR CURIOUS MINDS</span>
        </div>
        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />
      </section>
      <section className="auth-side">
        <div className="auth-mobile-header">
          <Brand />
          <button className="text-button" onClick={onGuest}>
            Explore first <ArrowRight size={15} />
          </button>
        </div>
        <div className="auth-card">
          <div className="auth-mobile-tag">YOUR PERSONAL PRACTICE SPACE</div>
          <p className="form-overline">{signUp ? 'START YOUR JOURNEY' : 'GOOD TO HAVE YOU BACK'}</p>
          <h2>{signUp ? 'Create your account' : 'Welcome back'}</h2>
          <p className="auth-subtitle">
            {signUp
              ? 'Save your attempts and see how far you go.'
              : 'Sign in and pick up where you left off.'}
          </p>
          {error && (
            <div className="form-error" role="alert">
              <CircleHelp size={17} />
              {error}
            </div>
          )}
          <form className="auth-form" onSubmit={submit}>
            {signUp && (
              <label>
                Your name
                <input
                  autoComplete="name"
                  name="name"
                  placeholder="e.g. Alex Morgan"
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                autoComplete="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              <span className="label-row">
                Password{!signUp && <span className="label-help">At least 8 characters</span>}
              </span>
              <input
                autoComplete={signUp ? 'new-password' : 'current-password'}
                name="password"
                type="password"
                placeholder="At least 8 characters"
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            <button className="button button-primary auth-submit" disabled={busy} type="submit">
              {busy ? 'Please wait…' : signUp ? 'Create account' : 'Sign in'}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="auth-toggle">
            {signUp ? 'Already have an account?' : 'New around here?'}{' '}
            <button
              onClick={() => {
                setMode(signUp ? 'sign-in' : 'sign-up')
                setError('')
              }}
            >
              {signUp ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <div className="auth-security">
            <ShieldCheck size={16} />
            <span>Your account and learning history are private.</span>
          </div>
        </div>
        <footer className="auth-side-footer">
          <span>QUIZLY LEARNING</span>
          <button onClick={onGuest}>
            Browse the library <ArrowRight size={14} />
          </button>
        </footer>
      </section>
    </main>
  )
}

function MetricCard({ icon: Icon, label, value, helper, className = '' }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${className}`}>
        <Icon size={18} />
      </div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{helper}</span>
    </article>
  )
}

function QuizCard({
  quiz,
  onSelect,
  compact = false,
  saved = false,
  onToggleSave,
  saving = false,
}) {
  const categorySlug = quiz.category.toLowerCase().replace(/[^a-z]/g, '')
  return (
    <article className={`quiz-card ${compact ? 'quiz-card-compact' : ''}`}>
      <div className={`quiz-cover cover-${categorySlug}`}>
        <span className="cover-mark">
          {quiz.category === 'React' ? (
            <Code2 size={22} />
          ) : quiz.category === 'Node.js' ? (
            <Code2 size={22} />
          ) : quiz.category === 'REST APIs' ? (
            <Target size={22} />
          ) : (
            <Settings2 size={22} />
          )}
        </span>
        <span className="cover-label">{quiz.category}</span>
        {onToggleSave && (
          <button
            className={`quiz-save-button ${saved ? 'is-saved' : ''}`}
            type="button"
            aria-label={`${saved ? 'Remove' : 'Save'} ${quiz.title} ${saved ? 'from' : 'to'} saved quizzes`}
            aria-pressed={saved}
            disabled={saving}
            onClick={() => onToggleSave(quiz)}
          >
            {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          </button>
        )}
        <span className="cover-abstract" aria-hidden="true">
          {quiz.category.slice(0, 2).toUpperCase()}
        </span>
      </div>
      <div className="quiz-card-body">
        <div className="quiz-badges">
          <span className={`level level-${quiz.level.toLowerCase()}`}>{quiz.level}</span>
          <span className="question-count">{quiz.questions.length} questions</span>
        </div>
        <h3>{quiz.title}</h3>
        <div className="quiz-card-meta">
          <span>
            <Clock3 size={14} /> {quiz.durationMinutes} min
          </span>
          <span>{quiz.category}</span>
        </div>
        <button className="quiz-start" onClick={() => onSelect(quiz)}>
          Start practice <ArrowRight size={15} />
        </button>
      </div>
    </article>
  )
}

function SkillPathCard({ quiz, insight, onSelect }) {
  if (!quiz) return null
  const aiLiteracyFocus = quiz.category === 'AI Literacy'

  return (
    <section className="skill-path" aria-labelledby="skill-path-title">
      <div className="skill-path-copy">
        <div className="skill-path-kicker">
          <Sparkles size={14} />{' '}
          {insight ? 'YOUR PERSONALIZED NEXT STEP' : 'TODAY’S 8-MINUTE CHALLENGE'}
        </div>
        <h2 id="skill-path-title">
          {insight ? `Strengthen ${insight.category}` : 'Build confidence in an AI-first world'}
        </h2>
        <p>
          {insight
            ? `Your average in ${insight.category} is ${insight.average}%. A focused refresh is the clearest next step.`
            : 'Practice checking AI claims, protecting private information, and thinking critically about synthetic media.'}
        </p>
        <div className="skill-path-action">
          <button className="button button-primary" onClick={() => onSelect(quiz)}>
            {insight ? 'Practice this skill' : 'Start the AI literacy quiz'}{' '}
            <ArrowRight size={16} />
          </button>
          <span>
            {quiz.durationMinutes} min <i>·</i> {quiz.questions.length} questions
          </span>
        </div>
      </div>
      <aside className="skill-path-guide" aria-label="What this practice covers">
        <span className="skill-path-guide-label">WHAT YOU’LL PRACTICE</span>
        <span>
          <CheckCircle2 size={16} />{' '}
          {aiLiteracyFocus ? 'Verify claims before sharing' : 'Revisit the fundamentals'}
        </span>
        <span>
          <CheckCircle2 size={16} />{' '}
          {aiLiteracyFocus ? 'Protect personal information' : 'Build confidence through recall'}
        </span>
        <span>
          <CheckCircle2 size={16} />{' '}
          {aiLiteracyFocus ? 'Spot unreliable media' : 'Compare your next score'}
        </span>
      </aside>
    </section>
  )
}

function QuizRunner({ quiz, user, onClose, onSaved }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [review, setReview] = useState(null)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const question = quiz.questions[step]
  const complete = step === quiz.questions.length
  const canScoreLocally = quiz.questions.every((item) => Number.isInteger(item.correctOption))
  const localCorrectCount = answers.filter(
    (answer, index) => answer === quiz.questions[index].correctOption
  ).length
  const displayedScore =
    result?.percentage ??
    (canScoreLocally ? Math.round((localCorrectCount / quiz.questions.length) * 100) : null)
  const displayedCorrect = result?.score ?? (canScoreLocally ? localCorrectCount : null)

  async function finish() {
    setStep(quiz.questions.length)
    if (!user) return
    setSaving(true)
    setError('')
    try {
      const saved = await api('/attempts', {
        method: 'POST',
        body: JSON.stringify({ quizId: quiz._id, answers }),
      })
      setResult(saved.attempt)
      onSaved(saved.attempt)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  function choose(optionIndex) {
    const updated = [...answers]
    updated[step] = optionIndex
    setAnswers(updated)
  }

  async function toggleReview() {
    if (review) {
      setReview(null)
      return
    }
    if (!result?._id || !user) return

    setReviewLoading(true)
    setReviewError('')
    try {
      const data = await api(`/attempts/${result._id}/review`)
      setReview(data.review)
    } catch (requestError) {
      setReviewError(requestError.message)
    } finally {
      setReviewLoading(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="quiz-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-heading"
      >
        <header className="quiz-modal-head">
          <Brand small />
          <button className="icon-button" aria-label="Close quiz" onClick={onClose}>
            <X size={19} />
          </button>
        </header>
        {complete ? (
          <div className="quiz-result">
            <div className="result-symbol">
              <Award size={30} />
            </div>
            <p className="form-overline">PRACTICE COMPLETE</p>
            <h2 id="quiz-heading">Nice work{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h2>
            <p className="result-subtitle">
              {result
                ? 'Your result is saved to your progress.'
                : user
                  ? saving
                    ? 'Saving your result…'
                    : error
                      ? error
                      : 'Your result could not be saved.'
                  : 'Create an account to save your results and track your progress.'}
            </p>
            <div className="result-score">
              <span>{displayedScore === null ? 'RESULTS' : 'YOUR SCORE'}</span>
              <strong>
                {displayedScore === null ? (
                  '—'
                ) : (
                  <>
                    {displayedScore}
                    <small>%</small>
                  </>
                )}
              </strong>
              <span>
                {displayedScore === null
                  ? 'Sign in to calculate and save your score.'
                  : `${displayedCorrect} of ${quiz.questions.length} correct`}
              </span>
            </div>
            {result?._id && user && (
              <button
                className="text-button review-toggle"
                aria-expanded={Boolean(review)}
                onClick={toggleReview}
                disabled={reviewLoading}
              >
                {reviewLoading
                  ? 'Loading answer review…'
                  : review
                    ? 'Hide answer review'
                    : 'Review answers'}
                {!reviewLoading && <ArrowRight size={15} />}
              </button>
            )}
            {reviewError && (
              <p className="inline-error" role="alert">
                {reviewError}
              </p>
            )}
            {review && (
              <section className="answer-review" aria-label="Answer review">
                {review.questions.map((item, index) => (
                  <article
                    className={`review-item ${item.isCorrect ? 'review-correct' : 'review-incorrect'}`}
                    key={`${item.prompt}-${index}`}
                  >
                    <strong>{item.prompt}</strong>
                    <span>Your answer: {item.options[item.selectedOption]}</span>
                    {!item.isCorrect && (
                      <span>Correct answer: {item.options[item.correctOption]}</span>
                    )}
                  </article>
                ))}
              </section>
            )}
            <button className="button button-primary" onClick={onClose}>
              Back to dashboard <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="question-stage">
            <div className="quiz-progress-head">
              <span>
                {quiz.category.toUpperCase()} <i>·</i> {quiz.level}
              </span>
              <span>
                {String(step + 1).padStart(2, '0')} <i>/</i>{' '}
                {String(quiz.questions.length).padStart(2, '0')}
              </span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${(step / quiz.questions.length) * 100}%` }} />
            </div>
            <p className="form-overline">QUESTION {String(step + 1).padStart(2, '0')}</p>
            <h2 id="quiz-heading">{question.prompt}</h2>
            <div className="answer-options">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  className={`answer-option ${answers[step] === index ? 'selected' : ''}`}
                  onClick={() => choose(index)}
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  {option}
                  {answers[step] === index && <Check size={17} />}
                </button>
              ))}
            </div>
            {error && (
              <p className="inline-error" role="alert">
                {error}
              </p>
            )}
            <div className="question-controls">
              <button
                className="text-button"
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
              >
                <ArrowLeft size={15} /> Previous
              </button>
              <button
                className="button button-primary"
                disabled={answers[step] === undefined || saving}
                onClick={() => (step === quiz.questions.length - 1 ? finish() : setStep(step + 1))}
              >
                {step === quiz.questions.length - 1 ? 'Finish quiz' : 'Next question'}{' '}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function AppFrame({ user, onLogout, onLogin, quizCount, savedQuizCount, children }) {
  const [active, setActive] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [navQuery, setNavQuery] = useState('')
  const visibleNavGroups = useMemo(() => {
    const query = navQuery.trim().toLowerCase()
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.ids
        .map((id) => NAV.find((item) => item.id === id))
        .filter((item) => item && item.label.toLowerCase().includes(query)),
    })).filter((group) => group.items.length)
  }, [navQuery])
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button close-menu"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <div className="sidebar-navigation">
          <label className="sidebar-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search sidebar tabs"
              placeholder="Find a destination"
              value={navQuery}
              onChange={(event) => setNavQuery(event.target.value)}
            />
            {navQuery && (
              <button
                className="sidebar-search-clear"
                type="button"
                aria-label="Clear navigation search"
                onClick={() => setNavQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </label>
          <nav className="main-nav" aria-label="Main navigation">
            {visibleNavGroups.length ? (
              visibleNavGroups.map((group) => (
                <div className="nav-group" key={group.label}>
                  <span className="nav-group-label">{group.label}</span>
                  {group.items.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`nav-link ${active === id ? 'nav-active' : ''}`}
                      aria-current={active === id ? 'page' : undefined}
                      onClick={() => {
                        setActive(id)
                        setMenuOpen(false)
                      }}
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                      {(id === 'library' || id === 'saved') && (
                        <span className="nav-count">
                          {String(id === 'library' ? quizCount : savedQuizCount).padStart(2, '0')}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))
            ) : (
              <p className="nav-empty">No tabs match “{navQuery}”.</p>
            )}
          </nav>
        </div>
        <div className="sidebar-bottom">
          <div className="streak-note">
            <div className="streak-icon">
              <Flame size={17} />
            </div>
            <div>
              <strong>Keep your streak alive</strong>
              <span>One quiz is all it takes.</span>
            </div>
          </div>
          <div className="user-row">
            <div className="user-avatar">{user ? user.name.slice(0, 1).toUpperCase() : 'G'}</div>
            <div className="user-info">
              <strong>{user?.name || 'Guest learner'}</strong>
              <span>{user ? 'Student account' : 'Browsing as guest'}</span>
            </div>
            {user ? (
              <button
                className="icon-button logout-button"
                aria-label="Sign out"
                onClick={onLogout}
              >
                <LogOut size={17} />
              </button>
            ) : (
              <button className="text-button guest-login" onClick={onLogin}>
                Sign in
              </button>
            )}
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{NAV.find((item) => item.id === active)?.label}</strong>
          </div>
          <div className="topbar-right">
            <span className="focus-label">
              <span className="status-dot" /> YOUR PRACTICE SPACE
            </span>
            {user ? (
              <button className="topbar-avatar" aria-label={`${user.name} account`}>
                {user.name.slice(0, 1).toUpperCase()}
              </button>
            ) : (
              <button className="button button-outline topbar-signin" onClick={onLogin}>
                Sign in <ArrowRight size={15} />
              </button>
            )}
          </div>
        </header>
        {children({ active, setActive })}
      </div>
      {menuOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </div>
  )
}

function Dashboard({ user, onQuiz, onLogin, attemptRefreshKey }) {
  const [quizzes, setQuizzes] = useState(SAMPLE_QUIZZES)
  const [attempts, setAttempts] = useState([])
  const [savedQuizzes, setSavedQuizzes] = useState([])
  const [savingQuizId, setSavingQuizId] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All topics')
  const [levelFilter, setLevelFilter] = useState('All levels')
  const [sortOrder, setSortOrder] = useState('recommended')
  const [weeklyGoal, setWeeklyGoal] = useState(3)
  const [apiStatus, setApiStatus] = useState('loading')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    let alive = true
    Promise.all([
      api('/quizzes'),
      user ? api('/attempts') : Promise.resolve({ attempts: [] }),
      user ? api('/saved-quizzes') : Promise.resolve({ quizzes: [] }),
    ])
      .then(([quizData, attemptData, savedQuizData]) => {
        if (!alive) return
        setQuizzes(quizData.quizzes?.length ? quizData.quizzes : SAMPLE_QUIZZES)
        setAttempts(attemptData.attempts || [])
        setSavedQuizzes(savedQuizData.quizzes || [])
        setApiStatus('connected')
      })
      .catch(() => {
        if (alive) setApiStatus('offline')
      })
    return () => {
      alive = false
    }
  }, [user, attemptRefreshKey])
  const average = attempts.length
    ? Math.round(attempts.reduce((sum, item) => sum + item.percentage, 0) / attempts.length)
    : 0
  const skillAverages = useMemo(() => {
    const categories = new Map()
    for (const attempt of attempts) {
      const category = attempt.quiz?.category
      if (!category || !Number.isFinite(attempt.percentage)) continue
      const current = categories.get(category) || { total: 0, count: 0 }
      categories.set(category, {
        total: current.total + attempt.percentage,
        count: current.count + 1,
      })
    }
    return [...categories.entries()]
      .map(([category, scores]) => ({
        category,
        average: Math.round(scores.total / scores.count),
        count: scores.count,
      }))
      .sort((first, second) => first.average - second.average || second.count - first.count)
  }, [attempts])
  const skillInsight = skillAverages[0] || null
  const recommendedQuiz =
    (skillInsight && quizzes.find((quiz) => quiz.category === skillInsight.category)) ||
    quizzes.find((quiz) => quiz.category === 'AI Literacy') ||
    quizzes[0]
  const categories = useMemo(
    () => ['All topics', ...new Set(quizzes.map((quiz) => quiz.category))],
    [quizzes]
  )
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matchingQuizzes = quizzes.filter((quiz) => {
      const matchesCategory = categoryFilter === 'All topics' || quiz.category === categoryFilter
      const matchesLevel = levelFilter === 'All levels' || quiz.level === levelFilter
      const matchesSearch = `${quiz.title} ${quiz.category} ${quiz.level}`
        .toLowerCase()
        .includes(query)
      return matchesCategory && matchesLevel && matchesSearch
    })

    if (sortOrder === 'shortest') {
      return matchingQuizzes.sort((first, second) => first.durationMinutes - second.durationMinutes)
    }
    if (sortOrder === 'longest') {
      return matchingQuizzes.sort((first, second) => second.durationMinutes - first.durationMinutes)
    }
    return matchingQuizzes
  }, [quizzes, categoryFilter, levelFilter, search, sortOrder])
  const hasActiveFilters =
    categoryFilter !== 'All topics' ||
    levelFilter !== 'All levels' ||
    search.trim().length > 0 ||
    sortOrder !== 'recommended'
  const clearFilters = () => {
    setCategoryFilter('All topics')
    setLevelFilter('All levels')
    setSearch('')
    setSortOrder('recommended')
  }
  const firstName = user?.name?.split(' ')[0] || 'learner'
  const recent = attempts.slice(0, 3)
  const practiceStreak = getPracticeStreak(attempts)
  const savedQuizIds = new Set(savedQuizzes.map((quiz) => quiz._id))

  async function toggleSavedQuiz(quiz) {
    if (!user) {
      onLogin()
      return
    }
    setSavingQuizId(quiz._id)
    setNotice('')
    try {
      if (savedQuizIds.has(quiz._id)) {
        await api(`/saved-quizzes/${quiz._id}`, { method: 'DELETE' })
        setSavedQuizzes((current) => current.filter((item) => item._id !== quiz._id))
        setNotice('Quiz removed from your saved list.')
      } else {
        await api(`/saved-quizzes/${quiz._id}`, { method: 'PUT' })
        setSavedQuizzes((current) => [quiz, ...current.filter((item) => item._id !== quiz._id)])
        setNotice('Quiz saved for later.')
      }
    } catch (requestError) {
      setNotice(requestError.message)
    } finally {
      setSavingQuizId('')
    }
  }

  function exportAttempts() {
    if (!attempts.length) return
    const cell = (value) => {
      const text = String(value ?? '')
      const formulaPrefix = ['=', '+', '-', '@', '\t', '\r'].some((prefix) =>
        text.startsWith(prefix)
      )
      const safeText = formulaPrefix ? `'${text}` : text
      return `"${safeText.replaceAll('"', '""')}"`
    }
    const rows = [
      ['Quiz', 'Category', 'Score', 'Total questions', 'Percentage', 'Completed at'],
      ...attempts.map((attempt) => [
        attempt.quiz?.title || 'Quiz',
        attempt.quiz?.category || '',
        attempt.score,
        attempt.total,
        `${attempt.percentage}%`,
        new Date(attempt.createdAt).toISOString(),
      ]),
    ]
    const csv = `\\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\\r\\n')}`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'quizly-quiz-history.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppFrame
      user={user}
      quizCount={quizzes.length}
      savedQuizCount={savedQuizzes.length}
      onLogout={async () => {
        await api('/auth/logout', { method: 'POST' }).catch(() => {})
        window.location.reload()
      }}
      onLogin={onLogin}
    >
      {({ active, setActive: changeNav }) => {
        return (
          <main className="page-wrap">
            {apiStatus === 'offline' && (
              <div className="connection-note">
                <span>
                  <span className="connection-dot" /> Preview mode · connect MongoDB to save
                  accounts and quiz results.
                </span>
              </div>
            )}
            {notice && (
              <div className="connection-note connection-success">
                <span>{notice}</span>
                <button className="icon-button" onClick={() => setNotice('')} aria-label="Dismiss">
                  <X size={16} />
                </button>
              </div>
            )}
            {active === 'overview' && (
              <>
                <section className="welcome-block">
                  <div>
                    <div className="welcome-kicker">
                      <span className="kicker-rule" /> YOUR LEARNING, AT A GLANCE
                    </div>
                    <h1>
                      Good day, {firstName}
                      <span className="title-period">.</span>
                    </h1>
                    <p>A little practice today goes a long way. What do you want to work on?</p>
                  </div>
                  <button
                    className="button button-primary welcome-cta"
                    onClick={() => changeNav('library')}
                  >
                    <BookOpen size={17} /> Browse quizzes <ArrowRight size={16} />
                  </button>
                </section>
                <section className="metrics-grid" aria-label="Learning summary">
                  <MetricCard
                    icon={BookOpen}
                    label="QUIZZES AVAILABLE"
                    value={String(quizzes.length).padStart(2, '0')}
                    helper={`Across ${new Set(quizzes.map((quiz) => quiz.category)).size} skill areas`}
                    className="metric-lilac"
                  />
                  <MetricCard
                    icon={Trophy}
                    label="AVERAGE SCORE"
                    value={attempts.length ? `${average}%` : '—'}
                    helper={
                      attempts.length
                        ? `From ${attempts.length} completed ${attempts.length === 1 ? 'quiz' : 'quizzes'}`
                        : 'Your first score is waiting'
                    }
                    className="metric-yellow"
                  />
                  <MetricCard
                    icon={Target}
                    label="QUESTIONS ANSWERED"
                    value={attempts.reduce((total, item) => total + (item.total || 0), 0) || '—'}
                    helper="Every question builds confidence"
                    className="metric-blue"
                  />
                  <MetricCard
                    icon={Flame}
                    label="PRACTICE STREAK"
                    value={
                      practiceStreak
                        ? `${practiceStreak} ${practiceStreak === 1 ? 'day' : 'days'}`
                        : 'Start today'
                    }
                    helper={
                      practiceStreak
                        ? 'Your consecutive practice days'
                        : attempts.length
                          ? 'Practice today to restart it'
                          : 'Make today your day one'
                    }
                    className="metric-peach"
                  />
                </section>
                <SkillPathCard quiz={recommendedQuiz} insight={skillInsight} onSelect={onQuiz} />
                <section className="learning-section">
                  <div className="section-head">
                    <div>
                      <div className="section-kicker">YOUR NEXT SESSION</div>
                      <h2>Pick up a new skill</h2>
                      <p>Choose a topic and get straight into practice.</p>
                    </div>
                    <button className="subtle-link" onClick={() => changeNav('library')}>
                      All quizzes <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="quiz-grid">
                    {quizzes.slice(0, 3).map((quiz) => (
                      <QuizCard
                        key={quiz._id}
                        quiz={quiz}
                        onSelect={onQuiz}
                        saved={savedQuizIds.has(quiz._id)}
                        onToggleSave={toggleSavedQuiz}
                        saving={savingQuizId === quiz._id}
                      />
                    ))}
                  </div>
                </section>
                <ProgressChartSlot attempts={attempts} onExplore={() => changeNav('library')} />
                <section className="lower-grid">
                  <article className="progress-panel">
                    <div className="section-head compact-head">
                      <div>
                        <div className="section-kicker">YOUR MOMENTUM</div>
                        <h2>Learning progress</h2>
                      </div>
                      <span className="period-pill">
                        ALL TIME <ChevronDown size={13} />
                      </span>
                    </div>
                    <div className="progress-summary">
                      <div>
                        <span>Average score</span>
                        <strong>{attempts.length ? `${average}%` : '—'}</strong>
                        <span>
                          {attempts.length
                            ? 'You are building your baseline'
                            : 'Your results will show here'}
                        </span>
                      </div>
                      <div className="progress-ring" style={{ '--progress': `${average}%` }}>
                        <div>
                          <strong>{attempts.length ? `${average}%` : '—'}</strong>
                          <span>AVG SCORE</span>
                        </div>
                      </div>
                    </div>
                    <div className="progress-bar-label">
                      <span>Practice consistency</span>
                      <span>{attempts.length ? 'Keep going' : 'Ready when you are'}</span>
                    </div>
                    <div className="thin-progress">
                      <span style={{ width: `${attempts.length ? Math.max(average, 8) : 5}%` }} />
                    </div>
                    <button
                      className="subtle-link progress-link"
                      onClick={() => changeNav('progress')}
                    >
                      View detailed progress <ArrowRight size={14} />
                    </button>
                  </article>
                  <article className="activity-panel">
                    <div className="section-head compact-head">
                      <div>
                        <div className="section-kicker">YOUR RECENT WORK</div>
                        <h2>Recent activity</h2>
                      </div>
                      <button className="icon-button activity-bell" aria-label="Activity">
                        <Bell size={17} />
                      </button>
                    </div>
                    {recent.length ? (
                      <div className="activity-list">
                        {recent.map((attempt) => (
                          <div className="activity-row" key={attempt._id}>
                            <span className="activity-check">
                              <CheckCircle2 size={17} />
                            </span>
                            <span className="activity-info">
                              <strong>{attempt.quiz?.title || 'Quiz completed'}</strong>
                              <small>
                                {new Date(attempt.createdAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </small>
                            </span>
                            <strong className="activity-score">{attempt.percentage}%</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-activity">
                        <span className="empty-icon">
                          <GraduationCap size={21} />
                        </span>
                        <strong>Your learning story starts here</strong>
                        <span>Complete a quiz and your progress will appear.</span>
                        <button className="subtle-link" onClick={() => changeNav('library')}>
                          Find your first quiz <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </article>
                </section>
              </>
            )}
            {active === 'library' && (
              <section className="library-page">
                <div className="library-heading">
                  <div className="welcome-kicker">
                    <span className="kicker-rule" /> BUILT FOR A FEW MINUTES AT A TIME
                  </div>
                  <h1>
                    Quiz library<span className="title-period">.</span>
                  </h1>
                  <p>Choose a topic. Find your next small win.</p>
                </div>
                <QuizLibraryFilters
                  categories={categories}
                  category={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  search={search}
                  onSearchChange={setSearch}
                  level={levelFilter}
                  onLevelChange={setLevelFilter}
                  sort={sortOrder}
                  onSortChange={setSortOrder}
                  onClear={clearFilters}
                  hasFilters={hasActiveFilters}
                />
                <p className="results-count">
                  {filtered.length} {filtered.length === 1 ? 'QUIZ' : 'QUIZZES'} TO EXPLORE
                </p>
                <div className="quiz-grid library-grid">
                  {filtered.map((quiz) => (
                    <QuizCard
                      key={quiz._id}
                      quiz={quiz}
                      onSelect={onQuiz}
                      saved={savedQuizIds.has(quiz._id)}
                      onToggleSave={toggleSavedQuiz}
                      saving={savingQuizId === quiz._id}
                    />
                  ))}
                </div>
                {filtered.length === 0 && (
                  <div className="empty-state">No quizzes match that search yet.</div>
                )}
              </section>
            )}
            {active === 'topics' && (
              <TopicExplorerPage
                quizzes={quizzes}
                attempts={attempts}
                onSelect={onQuiz}
                onExplore={() => changeNav('library')}
              />
            )}
            {active === 'learning-paths' && (
              <LearningPathsPage quizzes={quizzes} attempts={attempts} onSelect={onQuiz} />
            )}
            {active === 'saved' && (
              <section className="library-page">
                <div className="library-heading">
                  <div className="welcome-kicker">
                    <span className="kicker-rule" /> KEEP YOUR NEXT SESSION CLOSE
                  </div>
                  <h1>
                    Saved quizzes<span className="title-period">.</span>
                  </h1>
                  <p>Keep a short list of quizzes you want to come back to.</p>
                </div>
                {!user ? (
                  <div className="empty-state saved-empty">
                    <Bookmark size={22} />
                    <strong>Sign in to save quizzes</strong>
                    <span>Your saved list follows your account across sessions.</span>
                    <button className="button button-primary" onClick={onLogin}>
                      Sign in <ArrowRight size={16} />
                    </button>
                  </div>
                ) : savedQuizzes.length ? (
                  <>
                    <p className="results-count">
                      {savedQuizzes.length} {savedQuizzes.length === 1 ? 'QUIZ' : 'QUIZZES'} SAVED
                    </p>
                    <div className="quiz-grid library-grid">
                      {savedQuizzes.map((quiz) => (
                        <QuizCard
                          key={quiz._id}
                          quiz={quiz}
                          onSelect={onQuiz}
                          saved
                          onToggleSave={toggleSavedQuiz}
                          saving={savingQuizId === quiz._id}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="empty-state saved-empty">
                    <Bookmark size={22} />
                    <strong>Your reading list is ready</strong>
                    <span>Save a quiz from the library and it will show up here.</span>
                    <button className="button button-primary" onClick={() => changeNav('library')}>
                      Browse quizzes <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </section>
            )}
            {active === 'review' && (
              <ReviewPage attempts={attempts} user={user} onLogin={onLogin} />
            )}
            {active === 'focus' && <FocusPage onExplore={() => changeNav('library')} />}
            {active === 'challenge' && (
              <DailyChallengePage
                quizzes={quizzes}
                attempts={attempts}
                onSelect={onQuiz}
                onExplore={() => changeNav('library')}
              />
            )}
            {active === 'flashcards' && (
              <FlashcardsPage attempts={attempts} user={user} onLogin={onLogin} />
            )}
            {active === 'notes' && <StudyNotesPage user={user} onLogin={onLogin} />}
            {active === 'study-plan' && (
              <StudyPlanPage
                quizzes={quizzes}
                attempts={attempts}
                insight={skillInsight}
                onSelect={onQuiz}
                onExplore={() => changeNav('library')}
              />
            )}
            {active === 'study-goals' && (
              <StudyGoalsPage
                attempts={attempts}
                quizzes={quizzes}
                insight={skillInsight}
                goal={weeklyGoal}
                onGoalChange={setWeeklyGoal}
                onSelect={onQuiz}
                onExplore={() => changeNav('library')}
              />
            )}
            {active === 'achievements' && (
              <AchievementsPage
                attempts={attempts}
                streak={practiceStreak}
                onExplore={() => changeNav('library')}
              />
            )}
            {active === 'insights' && (
              <InsightsPage attempts={attempts} onExplore={() => changeNav('library')} />
            )}
            {active === 'calendar' && (
              <PracticeCalendarPage attempts={attempts} onExplore={() => changeNav('library')} />
            )}
            {active === 'profile' && (
              <ProfilePreferencesPage
                user={user}
                attempts={attempts}
                weeklyGoal={weeklyGoal}
                onGoalChange={setWeeklyGoal}
                onExport={exportAttempts}
                onLogin={onLogin}
                onLogout={async () => {
                  await api('/auth/logout', { method: 'POST' }).catch(() => {})
                  window.location.reload()
                }}
              />
            )}
            {active === 'help' && (
              <HelpCenterPage
                onExplore={() => changeNav('library')}
                onProfile={() => changeNav('profile')}
              />
            )}
            {active === 'progress' && (
              <section className="library-page">
                <div className="library-heading">
                  <div className="welcome-kicker">
                    <span className="kicker-rule" /> YOUR PRACTICE, REFLECTED
                  </div>
                  <h1>
                    My progress<span className="title-period">.</span>
                  </h1>
                  <p>Every attempt is a step forward. Here&apos;s yours so far.</p>
                </div>
                <div className="metrics-grid progress-metrics">
                  <MetricCard
                    icon={Trophy}
                    label="AVERAGE SCORE"
                    value={attempts.length ? `${average}%` : '—'}
                    helper="Across your completed quizzes"
                    className="metric-yellow"
                  />
                  <MetricCard
                    icon={CheckCircle2}
                    label="QUIZZES COMPLETED"
                    value={attempts.length}
                    helper="Your practice history"
                    className="metric-lilac"
                  />
                  <MetricCard
                    icon={Target}
                    label="QUESTIONS ANSWERED"
                    value={attempts.reduce((total, item) => total + (item.total || 0), 0)}
                    helper="Knowledge in the making"
                    className="metric-blue"
                  />
                  <MetricCard
                    icon={Flame}
                    label="BEST SCORE"
                    value={
                      attempts.length
                        ? `${Math.max(...attempts.map((item) => item.percentage))}%`
                        : '—'
                    }
                    helper="Your personal best so far"
                    className="metric-peach"
                  />
                </div>
                <ProgressChartSlot attempts={attempts} onExplore={() => changeNav('library')} />
                <article className="progress-history">
                  <div className="section-head">
                    <div>
                      <div className="section-kicker">THE WORK YOU PUT IN</div>
                      <h2>Quiz history</h2>
                    </div>
                    <button
                      className="button button-outline history-export"
                      onClick={exportAttempts}
                      disabled={!attempts.length}
                    >
                      <Download size={15} /> Export CSV
                    </button>
                  </div>
                  {recent.length ? (
                    <div className="history-table">
                      {attempts.map((attempt) => (
                        <div className="history-row" key={attempt._id}>
                          <span className="history-icon">
                            <CheckCircle2 size={17} />
                          </span>
                          <span className="history-title">
                            <strong>{attempt.quiz?.title || 'Quiz'}</strong>
                            <small>{new Date(attempt.createdAt).toLocaleString()}</small>
                          </span>
                          <span className="history-total">
                            {attempt.score}/{attempt.total} correct
                          </span>
                          <strong className="activity-score">{attempt.percentage}%</strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-activity history-empty">
                      <span className="empty-icon">
                        <BarChart3 size={21} />
                      </span>
                      <strong>Your first quiz is the start of something</strong>
                      <span>Take a quiz to begin building your learning history.</span>
                      <button className="subtle-link" onClick={() => changeNav('library')}>
                        Explore quizzes <ArrowRight size={14} />
                      </button>
                    </div>
                  )}
                </article>
              </section>
            )}
            <footer className="page-footer">
              <span>
                QUIZLY <i>·</i> YOUR NEXT CHAPTER, ONE QUIZ AT A TIME
              </span>
              <span>
                {user
                  ? apiStatus === 'connected'
                    ? 'SAVED TO YOUR ACCOUNT'
                    : 'ACCOUNT SYNC UNAVAILABLE'
                  : 'GUEST SESSION'}
              </span>
            </footer>
          </main>
        )
      }}
    </AppFrame>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [authView, setAuthView] = useState(false)
  const [authMode, setAuthMode] = useState('sign-in')
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [attemptRefreshKey, setAttemptRefreshKey] = useState(0)
  const [starting, setStarting] = useState(true)
  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setStarting(false))
  }, [])
  if (starting)
    return (
      <main className="loading-screen">
        <Brand />
        <span className="loading-dot" />
      </main>
    )
  if (authView && !user)
    return (
      <AuthScreen
        initialMode={authMode}
        onSuccess={(nextUser) => {
          setUser(nextUser)
          setAuthView(false)
        }}
        onGuest={() => setAuthView(false)}
      />
    )
  return (
    <>
      <Dashboard
        user={user}
        onQuiz={setActiveQuiz}
        onLogin={() => {
          setAuthMode('sign-in')
          setAuthView(true)
        }}
        attemptRefreshKey={attemptRefreshKey}
      />
      {activeQuiz && (
        <QuizRunner
          quiz={activeQuiz}
          user={user}
          onClose={() => setActiveQuiz(null)}
          onSaved={(attempt) => {
            if (attempt) setAttemptRefreshKey((current) => current + 1)
          }}
        />
      )}
    </>
  )
}
