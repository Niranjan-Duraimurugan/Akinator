import { Sparkles, Play, HelpCircle, Brain, CheckCircle2, Users, Loader2 } from 'lucide-react'

export default function Landing({ onStartGame, isLoading, error, categoriesInfo }) {
  const totalCount = categoriesInfo?.total_personalities || 100
  const categories = categoriesInfo?.categories || []

  return (
    <section className="landing-container fade-in">
      <div className="hero-card glass-panel">
        <div className="hero-badge">
          <Sparkles size={15} />
          <span>Interactive Personality Deduction</span>
        </div>

        <h1 className="hero-title">
          Akinator – <span className="gradient-text">Guess the Famous Person</span>
        </h1>

        <p className="hero-subtitle">Think you can guess the famous person?</p>

        <p className="hero-description">
          Our Python engine secretly picks one living celebrity, athlete, entrepreneur,
          scientist, or world leader from {totalCount}+ verified personalities. Ask smart
          yes-or-no questions, narrow down the candidates, and prove your deduction skills
          in 3 guesses or fewer.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <div className="hero-actions">
          <button
            type="button"
            className="btn-primary btn-lg"
            onClick={onStartGame}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="spin" />
                <span>Selecting Secret Personality...</span>
              </>
            ) : (
              <>
                <Play size={20} />
                <span>Start Game</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="how-to-play-section">
        <h2 className="section-title">How to Play</h2>
        <div className="steps-grid">
          <div className="step-card glass-panel">
            <div className="step-icon purple">
              <HelpCircle size={22} />
            </div>
            <h3>1. Ask Questions</h3>
            <p>
              Pick from curated questions or type your own natural English questions like
              &ldquo;Is this person a cricketer?&rdquo; or &ldquo;Is he from India?&rdquo;.
            </p>
          </div>

          <div className="step-card glass-panel">
            <div className="step-icon cyan">
              <Brain size={22} />
            </div>
            <h3>2. Analyze &amp; Narrow Down</h3>
            <p>
              The backend answers strictly YES or NO from verified attributes and filters
              the remaining candidate pool in real time.
            </p>
          </div>

          <div className="step-card glass-panel">
            <div className="step-icon emerald">
              <CheckCircle2 size={22} />
            </div>
            <h3>3. Make Your Guess</h3>
            <p>
              Use the searchable autocomplete to submit your guess at any time. You get up
              to 3 attempts before the secret is revealed.
            </p>
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="categories-section glass-panel">
          <div className="categories-header">
            <Users size={18} />
            <h3>Included Personality Categories ({totalCount} Living Personalities)</h3>
          </div>
          <div className="category-pills">
            {categories.map((cat) => (
              <span key={cat.name} className="category-pill">
                {cat.name} <span className="pill-count">{cat.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
