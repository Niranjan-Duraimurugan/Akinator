import { Users, HelpCircle, Eye, RotateCcw, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react'
import QuestionPanel from './QuestionPanel'
import QuestionHistory from './QuestionHistory'
import GuessInput from './GuessInput'

export default function Game({
  gameState,
  predefinedQuestions,
  personalityNames,
  onAskQuestion,
  onSubmitGuess,
  onRevealAnswer,
  onRestartGame,
  isAsking,
  isGuessing,
  isRevealing,
  error,
}) {
  const {
    totalCandidates,
    remainingCandidates,
    history,
    lastAnswer,
    guessesAttempted,
    maxGuesses,
    maxQuestions = 10,
    guessFeedback,
  } = gameState

  const progressPct = totalCandidates
    ? Math.max(4, Math.round((remainingCandidates / totalCandidates) * 100))
    : 100

  return (
    <section className="game-container fade-in">
      {/* Top Status Bar */}
      <div className="game-status-bar glass-panel">
        <div className="status-metrics">
          <div className="metric-item">
            <HelpCircle size={18} className="icon-purple" />
            <div>
              <span className="metric-label">Questions</span>
              <span className="metric-value">
                {history.length} / {maxQuestions}
              </span>
            </div>
          </div>

          <div className="metric-item candidate-metric">
            <Users size={18} className="icon-cyan" />
            <div className="candidate-info">
              <div className="candidate-row">
                <span className="metric-label">Possible Candidates</span>
                <span className="metric-value">
                  {remainingCandidates} / {totalCandidates}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="status-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={onRestartGame}
            disabled={isRevealing}
          >
            <RotateCcw size={16} />
            <span>New Secret</span>
          </button>
          <button
            type="button"
            className="btn-danger-outline"
            onClick={onRevealAnswer}
            disabled={isRevealing}
          >
            <Eye size={16} />
            <span>{isRevealing ? 'Revealing...' : 'Reveal Answer'}</span>
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Latest Answer Indicator */}
      {lastAnswer && (
        <div
          className={`answer-banner glass-panel answer-${lastAnswer.answer.toLowerCase()}`}
        >
          <div className="answer-badge-icon">
            {lastAnswer.answer === 'YES' && <CheckCircle2 size={28} />}
            {lastAnswer.answer === 'NO' && <XCircle size={28} />}
            {lastAnswer.answer === 'UNKNOWN' && <AlertTriangle size={28} />}
          </div>
          <div className="answer-content">
            <span className="answer-q-label">"{lastAnswer.question}"</span>
            <div className="answer-main-text">
              {lastAnswer.answer === 'YES' && <span className="text-yes">YES</span>}
              {lastAnswer.answer === 'NO' && <span className="text-no">NO</span>}
              {lastAnswer.answer === 'UNKNOWN' && (
                <span className="text-unknown">{lastAnswer.message}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main 2-column Workspace */}
      <div className="game-grid">
        <div className="game-left-col">
          <QuestionPanel
            predefinedQuestions={predefinedQuestions}
            askedQuestions={history}
            onAskQuestion={onAskQuestion}
            isAsking={isAsking}
          />
        </div>

        <div className="game-right-col">
          <GuessInput
            personalityNames={personalityNames}
            onSubmitGuess={onSubmitGuess}
            guessesAttempted={guessesAttempted}
            maxGuesses={maxGuesses}
            guessFeedback={guessFeedback}
            isGuessing={isGuessing}
          />

          <QuestionHistory history={history} />
        </div>
      </div>
    </section>
  )
}
