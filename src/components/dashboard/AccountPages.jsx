import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Download,
  Flame,
  Mail,
  ShieldCheck,
  Target,
  UserRound,
} from 'lucide-react'

const HELP_TOPICS = [
  {
    question: 'How is my learning progress calculated?',
    answer:
      'Your progress is based on completed quiz attempts. Scores, topic averages, practice days, and streaks update when a quiz is finished.',
  },
  {
    question: 'Can I save a quiz to take later?',
    answer:
      'Yes. Use the bookmark button on a quiz card. Saved quizzes appear in the Saved quizzes tab and stay connected to your account.',
  },
  {
    question: 'How do weekly practice goals work?',
    answer:
      'Choose a target of three, five, or seven sessions. The weekly goals page counts completed quizzes from Monday through Sunday.',
  },
  {
    question: 'Can I download my quiz history?',
    answer:
      'Open Profile & preferences or My progress and select Export quiz history. Your browser downloads a CSV containing your completed attempts.',
  },
  {
    question: 'What happens when I browse as a guest?',
    answer:
      'You can explore topics and take practice quizzes without signing in. Sign in to save quiz attempts, notes, and saved quizzes to your account.',
  },
]

export function ProfilePreferencesPage({
  user,
  attempts,
  weeklyGoal,
  onGoalChange,
  onExport,
  onLogin,
  onLogout,
}) {
  const questionsAnswered = attempts.reduce((total, attempt) => total + (attempt.total || 0), 0)
  const average = attempts.length
    ? Math.round(
        attempts.reduce((total, attempt) => total + (Number(attempt.percentage) || 0), 0) /
          attempts.length
      )
    : 0

  return (
    <section className="learning-page account-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> YOUR LEARNING, YOUR WAY
          </div>
          <h1>
            Profile &amp; preferences<span className="title-period">.</span>
          </h1>
          <p>Manage your learning rhythm and keep track of your account.</p>
        </div>
        <div className="plan-progress-badge">
          <ShieldCheck size={16} /> Private learning space
        </div>
      </header>

      <section className="profile-overview-panel" aria-labelledby="profile-overview-title">
        <div className="profile-avatar" aria-hidden="true">
          {user ? user.name.slice(0, 1).toUpperCase() : <UserRound size={25} />}
        </div>
        <div className="profile-identity">
          <span className="section-kicker">LEARNER ACCOUNT</span>
          <h2 id="profile-overview-title">{user?.name || 'Guest learner'}</h2>
          {user?.email ? (
            <span className="profile-email">
              <Mail size={14} /> {user.email}
            </span>
          ) : (
            <span className="profile-email">Explore freely; sign in to sync your learning.</span>
          )}
        </div>
        {user ? (
          <button className="button button-outline" type="button" onClick={onLogout}>
            Sign out <ArrowRight size={15} />
          </button>
        ) : (
          <button className="button button-primary" type="button" onClick={onLogin}>
            Sign in <ArrowRight size={15} />
          </button>
        )}
      </section>

      <div className="profile-stat-grid" aria-label="Learning account summary">
        <article>
          <span className="profile-stat-icon">
            <BookOpen size={17} />
          </span>
          <span className="section-kicker">QUIZZES COMPLETED</span>
          <strong>{attempts.length}</strong>
          <small>Practice sessions in your history</small>
        </article>
        <article>
          <span className="profile-stat-icon">
            <Target size={17} />
          </span>
          <span className="section-kicker">AVERAGE SCORE</span>
          <strong>{attempts.length ? `${average}%` : '—'}</strong>
          <small>Across completed attempts</small>
        </article>
        <article>
          <span className="profile-stat-icon">
            <Flame size={17} />
          </span>
          <span className="section-kicker">QUESTIONS ANSWERED</span>
          <strong>{questionsAnswered}</strong>
          <small>Every answer moves you forward</small>
        </article>
      </div>

      <section className="profile-preference-panel" aria-labelledby="profile-goal-title">
        <div className="profile-preference-icon">
          <Target size={18} />
        </div>
        <div className="profile-preference-copy">
          <span className="section-kicker">A RHYTHM THAT FITS</span>
          <h2 id="profile-goal-title">Weekly practice target</h2>
          <p>This session&apos;s target is shared with Weekly goals while you use Quizly.</p>
        </div>
        <div className="profile-goal-options" role="group" aria-label="Weekly quiz target">
          {[3, 5, 7].map((target) => (
            <button
              key={target}
              type="button"
              aria-pressed={weeklyGoal === target}
              className={weeklyGoal === target ? 'profile-goal-selected' : ''}
              onClick={() => onGoalChange(target)}
            >
              {target}
              <span>{target === 1 ? 'quiz' : 'quizzes'}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="profile-data-panel" aria-labelledby="profile-data-title">
        <div className="profile-data-copy">
          <span className="section-kicker">YOUR DATA, ON YOUR TERMS</span>
          <h2 id="profile-data-title">Take your quiz history with you</h2>
          <p>Download a spreadsheet-ready copy of your completed practice sessions.</p>
        </div>
        <button
          className="button button-outline"
          type="button"
          onClick={onExport}
          disabled={!attempts.length}
        >
          <Download size={15} /> Export quiz history
        </button>
      </section>
      {!user && (
        <p className="profile-guest-note">
          <ShieldCheck size={15} /> Guest progress is only available in this session. Sign in to
          keep it with your account.
        </p>
      )}
    </section>
  )
}

export function HelpCenterPage({ onExplore, onProfile }) {
  const [openTopic, setOpenTopic] = useState(0)

  return (
    <section className="learning-page help-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> A LITTLE HELP GOES A LONG WAY
          </div>
          <h1>
            Help center<span className="title-period">.</span>
          </h1>
          <p>Quick answers to help you make the most of your learning space.</p>
        </div>
        <div className="plan-progress-badge">
          <CircleHelp size={16} /> Quizly guide
        </div>
      </header>

      <section className="help-welcome-panel" aria-label="Quizly support">
        <span className="help-welcome-icon">
          <CircleHelp size={22} />
        </span>
        <div>
          <span className="section-kicker">START HERE</span>
          <h2>Practice at your own pace.</h2>
          <p>Explore a topic, try a short quiz, and use your progress to decide what comes next.</p>
        </div>
      </section>

      <section className="help-faq" aria-labelledby="help-faq-heading">
        <div className="section-head compact-head">
          <div>
            <span className="section-kicker">COMMON QUESTIONS</span>
            <h2 id="help-faq-heading">Learning with Quizly</h2>
          </div>
          <span className="help-faq-count">{HELP_TOPICS.length} answers</span>
        </div>
        <div className="help-faq-list">
          {HELP_TOPICS.map((topic, index) => {
            const expanded = openTopic === index
            const answerId = `help-answer-${index}`
            return (
              <article
                className={`help-faq-item ${expanded ? 'help-faq-item-open' : ''}`}
                key={topic.question}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={answerId}
                    onClick={() => setOpenTopic(expanded ? -1 : index)}
                  >
                    <span>{topic.question}</span>
                    <ChevronDown size={17} aria-hidden="true" />
                  </button>
                </h3>
                {expanded && <p id={answerId}>{topic.answer}</p>}
              </article>
            )
          })}
        </div>
      </section>

      <section className="help-next-step">
        <div>
          <span className="section-kicker">READY TO KEEP GOING?</span>
          <h2>Your next small win is one quiz away.</h2>
        </div>
        <div className="help-next-actions">
          <button className="button button-outline" type="button" onClick={onProfile}>
            Account settings <ArrowRight size={15} />
          </button>
          <button className="button button-primary" type="button" onClick={onExplore}>
            Explore quizzes <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </section>
  )
}
