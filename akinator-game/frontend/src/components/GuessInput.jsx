import { useState, useMemo, useRef, useEffect } from 'react'
import { Search, Send, AlertCircle, Loader2 } from 'lucide-react'

export default function GuessInput({
  personalityNames,
  onSubmitGuess,
  guessesAttempted,
  maxGuesses,
  guessFeedback,
  isGuessing,
}) {
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const containerRef = useRef(null)

  const guessesRemaining = maxGuesses - guessesAttempted

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return personalityNames
      .filter((name) => name.toLowerCase().includes(q))
      .slice(0, 7)
  }, [query, personalityNames])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed || isGuessing || guessesRemaining <= 0) return
    setShowDropdown(false)
    onSubmitGuess(trimmed)
    setQuery('')
  }

  const handleSelectSuggestion = (name) => {
    setQuery(name)
    setShowDropdown(false)
  }

  return (
    <div className="guess-panel glass-panel" ref={containerRef}>
      <div className="panel-header space-between">
        <div className="header-left">
          <Search size={18} className="icon-emerald" />
          <h3>Guess the Person</h3>
        </div>
        <span className={`guesses-left-badge ${guessesRemaining === 1 ? 'danger' : ''}`}>
          {guessesRemaining} {guessesRemaining === 1 ? 'guess' : 'guesses'} left
        </span>
      </div>

      <p className="panel-hint">
        Think you know who it is? Type a name or pick from the public directory.
      </p>

      <form onSubmit={handleSubmit} className="guess-form">
        <div className="autocomplete-wrapper">
          <input
            type="text"
            className="text-input"
            placeholder="Start typing a famous person's name..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setShowDropdown(true)
            }}
            onFocus={() => setShowDropdown(true)}
            disabled={isGuessing || guessesRemaining <= 0}
            autoComplete="off"
          />

          {showDropdown && suggestions.length > 0 && (
            <ul className="autocomplete-dropdown">
              {suggestions.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className="autocomplete-item"
                    onClick={() => handleSelectSuggestion(name)}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          className="btn-emerald"
          disabled={isGuessing || !query.trim() || guessesRemaining <= 0}
        >
          {isGuessing ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
          <span>Submit Guess</span>
        </button>
      </form>

      {guessFeedback && (
        <div className="guess-feedback-error">
          <AlertCircle size={16} />
          <span>{guessFeedback}</span>
        </div>
      )}
    </div>
  )
}
