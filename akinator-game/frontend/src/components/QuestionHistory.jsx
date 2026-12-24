import { History, Check, X } from 'lucide-react'

export default function QuestionHistory({ history }) {
  return (
    <div className="history-panel glass-panel">
      <div className="panel-header space-between">
        <div className="header-left">
          <History size={18} className="icon-purple" />
          <h3>Question History</h3>
        </div>
        <span className="count-badge">{history.length} asked</span>
      </div>

      {history.length === 0 ? (
        <div className="empty-history">
          <p>No questions asked yet. Pick a question or type your own to start narrowing down!</p>
        </div>
      ) : (
        <ul className="history-list">
          {[...history].reverse().map((item) => (
            <li key={item.number} className="history-item">
              <div className="history-q">
                <span className="history-num">{item.number}.</span>
                <span>{item.question}</span>
              </div>
              <span
                className={`answer-pill ${
                  item.answer === 'YES' ? 'pill-yes' : 'pill-no'
                }`}
              >
                {item.answer === 'YES' ? <Check size={13} /> : <X size={13} />}
                <span>{item.answer}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
