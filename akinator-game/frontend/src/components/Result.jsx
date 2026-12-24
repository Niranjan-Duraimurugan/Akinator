import { useState } from 'react'
import {
  Trophy,
  Eye,
  RotateCcw,
  Home,
  Share2,
  ExternalLink,
  CheckCircle2,
  HelpCircle,
  Target,
  MapPin,
  Briefcase,
  Calendar,
} from 'lucide-react'

export default function Result({ result, onPlayAgain, onBackToHome, isLoading }) {
  const [imgError, setImgError] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!result || !result.person) return null

  const { person, status, questions_asked, guesses_attempted } = result
  const isWon = status === 'won'

  const initials = person.full_name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleShare = async () => {
    const summary = isWon
      ? `I guessed ${person.full_name} in ${questions_asked} questions (${guesses_attempted} guess${guesses_attempted === 1 ? '' : 'es'}) on Akinator – Guess the Famous Person!`
      : `The secret personality was ${person.full_name}! I asked ${questions_asked} questions on Akinator – Guess the Famous Person.`

    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="result-container fade-in">
      <div className="result-card glass-panel">
        <div className={`result-banner ${isWon ? 'banner-won' : 'banner-revealed'}`}>
          {isWon ? <Trophy size={24} /> : <Eye size={24} />}
          <div>
            <h2>
              {isWon
                ? 'You Guessed It!'
                : status === 'lost'
                  ? 'Out of Guesses!'
                  : result.auto_revealed
                    ? 'Question Limit Reached!'
                    : 'Secret Personality Revealed'}
            </h2>
            <p>
              {isWon
                ? `Impressive deduction! You identified ${person.full_name}.`
                : result.auto_revealed
                  ? `You asked more than 10 questions. The secret personality was ${person.full_name}.`
                  : `The secret personality was ${person.full_name}.`}
            </p>
          </div>
        </div>

        <div className="result-body">
          <div className="result-avatar-col">
            {!imgError && person.image_url ? (
              <img
                src={person.image_url}
                alt={person.full_name}
                className="result-photo"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="result-photo-fallback">{initials}</div>
            )}

            <div className="result-stats-grid">
              <div className="stat-box">
                <HelpCircle size={18} className="icon-purple" />
                <span className="stat-value">{questions_asked}</span>
                <span className="stat-label">Questions</span>
              </div>
              <div className="stat-box">
                <Target size={18} className="icon-cyan" />
                <span className="stat-value">{guesses_attempted}</span>
                <span className="stat-label">Guesses</span>
              </div>
            </div>
          </div>

          <div className="result-info-col">
            <div className="result-category-tag">{person.category}</div>
            <h1 className="result-name">{person.full_name}</h1>

            <div className="result-meta-pills">
              <span className="meta-pill">
                <Briefcase size={14} />
                {person.profession}
              </span>
              <span className="meta-pill">
                <MapPin size={14} />
                {person.country}
              </span>
              <span className="meta-pill">
                <Calendar size={14} />
                Born {person.date_of_birth}
              </span>
            </div>

            <div className="result-detail-block">
              <h4>Known For</h4>
              <p>{person.known_for}</p>
            </div>

            <div className="result-detail-block">
              <h4>Biography</h4>
              <p>{person.short_bio}</p>
            </div>

            {person.biography_url && (
              <a
                href={person.biography_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bio-link"
              >
                <span>Read full biography</span>
                <ExternalLink size={15} />
              </a>
            )}
          </div>
        </div>

        <div className="result-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={onPlayAgain}
            disabled={isLoading}
          >
            <RotateCcw size={18} />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={onBackToHome}
            disabled={isLoading}
          >
            <Home size={18} />
            <span>Back to Home</span>
          </button>

          <button type="button" className="btn-outline" onClick={handleShare}>
            {copied ? <CheckCircle2 size={18} /> : <Share2 size={18} />}
            <span>{copied ? 'Copied!' : 'Share Result'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
