import { Sparkles, Home, Gamepad2, Info } from 'lucide-react'

export default function Navbar({ currentPage, onNavigate, hasActiveGame }) {
  return (
    <nav className="navbar glass-panel">
      <button
        type="button"
        className="nav-brand"
        onClick={() => onNavigate('landing')}
      >
        <span className="brand-icon">
          <Sparkles size={20} />
        </span>
        <span className="brand-text">
          Akinator <span className="brand-accent">AI</span>
        </span>
      </button>

      <div className="nav-links">
        <button
          type="button"
          className={`nav-link ${currentPage === 'landing' ? 'active' : ''}`}
          onClick={() => onNavigate('landing')}
        >
          <Home size={16} />
          <span>Home</span>
        </button>

        {hasActiveGame && (
          <button
            type="button"
            className={`nav-link ${currentPage === 'game' ? 'active' : ''}`}
            onClick={() => onNavigate('game')}
          >
            <Gamepad2 size={16} />
            <span>Active Game</span>
          </button>
        )}

        <button
          type="button"
          className={`nav-link ${currentPage === 'about' ? 'active' : ''}`}
          onClick={() => onNavigate('about')}
        >
          <Info size={16} />
          <span>About</span>
        </button>
      </div>
    </nav>
  )
}
