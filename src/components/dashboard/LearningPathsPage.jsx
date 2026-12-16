import { useMemo } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Compass,
  Layers3,
  LockKeyhole,
  Sparkles,
  Target,
} from 'lucide-react'

const PATHS = [
  {
    id: 'web-foundations',
    title: 'Build for the web',
    description: 'Start with the building blocks, then connect them into useful applications.',
    icon: Layers3,
    categories: ['React', 'Node.js', 'Express.js'],
    label: 'WEB DEVELOPMENT',
  },
  {
    id: 'api-engineering',
    title: 'Design reliable APIs',
    description: 'Get comfortable with HTTP, backend patterns, and the tools behind modern APIs.',
    icon: Target,
    categories: ['REST APIs', 'Express.js', 'Node.js'],
    label: 'BACKEND ENGINEERING',
  },
  {
    id: 'digital-confidence',
    title: 'Think clearly online',
    description:
      'Practice evaluating digital information and making safer, more thoughtful choices.',
    icon: Sparkles,
    categories: ['AI Literacy', 'REST APIs'],
    label: 'DIGITAL LITERACY',
  },
]

function hasAttemptForQuiz(attempts, quiz) {
  return attempts.some((attempt) => {
    const completedQuiz = attempt.quiz
    return (
      attempt.quizId === quiz._id ||
      completedQuiz?._id === quiz._id ||
      (completedQuiz?.title && completedQuiz.title === quiz.title)
    )
  })
}

export default function LearningPathsPage({ quizzes, attempts, onSelect }) {
  const paths = useMemo(
    () =>
      PATHS.map((path) => ({
        ...path,
        stages: path.categories
          .map((category) => quizzes.find((quiz) => quiz.category === category))
          .filter(Boolean),
      })).filter((path) => path.stages.length),
    [quizzes]
  )

  const totalStages = paths.reduce((total, path) => total + path.stages.length, 0)
  const completedStages = paths.reduce(
    (total, path) => total + path.stages.filter((quiz) => hasAttemptForQuiz(attempts, quiz)).length,
    0
  )
  const nextQuiz = paths
    .flatMap((path) => path.stages)
    .find((quiz) => !hasAttemptForQuiz(attempts, quiz))
  const overallProgress = totalStages ? Math.round((completedStages / totalStages) * 100) : 0

  return (
    <section className="learning-paths-page" aria-labelledby="learning-paths-title">
      <header className="learning-paths-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> A CLEAR ROUTE TO WHAT&apos;S NEXT
          </div>
          <h1 id="learning-paths-title">
            Learning paths<span className="title-period">.</span>
          </h1>
          <p>Choose a direction, follow a few focused steps, and watch your skills take shape.</p>
        </div>
        <div className="learning-paths-heading-mark" aria-hidden="true">
          <Compass size={24} />
        </div>
      </header>

      <section className="path-overview" aria-label="Learning path progress">
        <div className="path-overview-copy">
          <span className="section-kicker">YOUR LEARNING MAP</span>
          <h2>{nextQuiz ? 'Small steps. Real momentum.' : 'You explored every step.'}</h2>
          <p>
            {nextQuiz
              ? 'Pick up where you left off, or choose a path that matches your curiosity.'
              : 'Your completed practice is building a strong foundation. Revisit any topic whenever you like.'}
          </p>
          <div className="path-overview-actions">
            {nextQuiz ? (
              <button className="button button-primary" onClick={() => onSelect(nextQuiz)}>
                Continue learning <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="button button-outline"
                onClick={() => onSelect(paths[0]?.stages[0])}
                disabled={!paths.length}
              >
                Practice again <BookOpen size={16} />
              </button>
            )}
            <span>
              {completedStages} of {totalStages} steps complete
            </span>
          </div>
        </div>
        <div
          className="path-overview-meter"
          aria-label={`${overallProgress}% complete across available paths`}
        >
          <div className="path-progress-ring" style={{ '--path-progress': `${overallProgress}%` }}>
            <div>
              <strong>{overallProgress}%</strong>
              <span>COMPLETE</span>
            </div>
          </div>
        </div>
      </section>

      <div className="learning-paths-grid">
        {paths.map((path, pathIndex) => {
          const Icon = path.icon
          const completed = path.stages.filter((quiz) => hasAttemptForQuiz(attempts, quiz)).length
          const progress = Math.round((completed / path.stages.length) * 100)
          const nextStage = path.stages.find((quiz) => !hasAttemptForQuiz(attempts, quiz))
          return (
            <article className="learning-path-card" key={path.id}>
              <div className="learning-path-card-top">
                <span className="learning-path-icon">
                  <Icon size={19} />
                </span>
                <span className="learning-path-label">{path.label}</span>
                <span className="learning-path-count">
                  PATH {String(pathIndex + 1).padStart(2, '0')}
                </span>
              </div>
              <h2>{path.title}</h2>
              <p className="learning-path-description">{path.description}</p>
              <div className="learning-path-progress-label">
                <span>
                  {completed} of {path.stages.length} steps
                </span>
                <strong>{progress}%</strong>
              </div>
              <div
                className="learning-path-progress"
                role="progressbar"
                aria-label={`${path.title} progress`}
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
              <ol className="learning-path-stages">
                {path.stages.map((quiz, stageIndex) => {
                  const isComplete = hasAttemptForQuiz(attempts, quiz)
                  const isNext = !nextStage && !isComplete ? false : nextStage?._id === quiz._id
                  return (
                    <li
                      className={
                        isComplete
                          ? 'path-stage path-stage-complete'
                          : isNext
                            ? 'path-stage path-stage-next'
                            : 'path-stage'
                      }
                      key={quiz._id}
                    >
                      <span className="path-stage-marker" aria-hidden="true">
                        {isComplete ? (
                          <Check size={13} />
                        ) : isNext ? (
                          <span />
                        ) : (
                          <LockKeyhole size={12} />
                        )}
                      </span>
                      <span className="path-stage-copy">
                        <strong>{quiz.title}</strong>
                        <small>
                          {quiz.durationMinutes} min <i>·</i> {quiz.questions.length} questions
                        </small>
                      </span>
                      {isComplete && <CircleCheck size={16} aria-label="Completed" />}
                      {!isComplete && stageIndex === 0 && !completed && (
                        <span className="path-stage-start">START</span>
                      )}
                    </li>
                  )
                })}
              </ol>
              <button
                className="learning-path-action"
                onClick={() => onSelect(nextStage || path.stages[0])}
                disabled={!path.stages.length}
              >
                {nextStage ? 'Start next step' : 'Revisit this path'} <ArrowRight size={15} />
              </button>
            </article>
          )
        })}
      </div>
      {!paths.length && (
        <div className="learning-paths-empty">
          <BookOpen size={22} />
          <strong>Paths are taking shape</strong>
          <span>Add quizzes to the library to build guided learning routes.</span>
        </div>
      )}
    </section>
  )
}
