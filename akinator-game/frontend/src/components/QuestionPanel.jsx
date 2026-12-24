import { useState } from 'react'
import { MessageSquarePlus, Send, Sparkles, Loader2 } from 'lucide-react'

const SAMPLE_CUSTOM_QUESTIONS = [
  'Is this person a cricketer?',
  'Is this person from India?',
  'Is this person a Bollywood actor?',
  'Is this person a female actress?',
  'Is this person a political leader?',
]

export default function QuestionPanel({
  predefinedQuestions,
  askedQuestions,
  onAskQuestion,
  isAsking,
}) {
  const [customQuestion, setCustomQuestion] = useState('')

  const askedSet = new Set(askedQuestions.map((q) => q.question.toLowerCase()))

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    const trimmed = customQuestion.trim()
    if (!trimmed || isAsking) return
    onAskQuestion(trimmed)
    setCustomQuestion('')
  }

  return (
    <div className="question-panel glass-panel">
      <div className="panel-section">
        <div className="panel-header">
          <Sparkles size={18} className="icon-purple" />
          <h3>Method A – Predefined Questions</h3>
        </div>
        <p className="panel-hint">Click any question below to ask the engine immediately.</p>

        <div className="predefined-grid">
          {predefinedQuestions.map((q) => {
            const alreadyAsked = askedSet.has(q.text.toLowerCase())
            return (
              <button
                key={q.id}
                type="button"
                className={`question-chip ${alreadyAsked ? 'asked' : ''}`}
                onClick={() => onAskQuestion(q.text)}
                disabled={isAsking}
                title={alreadyAsked ? 'Already asked' : 'Click to ask'}
              >
                <span className="chip-cat">{q.category}</span>
                <span className="chip-text">{q.text}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="divider" />

      <div className="panel-section">
        <div className="panel-header">
          <MessageSquarePlus size={18} className="icon-cyan" />
          <h3>Method B – Ask Your Own Question</h3>
        </div>
        <p className="panel-hint">
          Ask a natural yes/no question about gender, country, profession, sport, or industry.
        </p>

        <form onSubmit={handleCustomSubmit} className="custom-question-form">
          <input
            type="text"
            className="text-input"
            placeholder="e.g., Is this person a Bollywood actor?"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            disabled={isAsking}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={isAsking || !customQuestion.trim()}
          >
            {isAsking ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
            <span>Ask</span>
          </button>
        </form>

        <div className="sample-prompts">
          <span className="sample-label">Try:</span>
          {SAMPLE_CUSTOM_QUESTIONS.map((sample) => (
            <button
              key={sample}
              type="button"
              className="sample-btn"
              onClick={() => setCustomQuestion(sample)}
              disabled={isAsking}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
