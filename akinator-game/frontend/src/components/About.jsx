import { Cpu, Code2, ShieldCheck, BookOpen, ArrowLeft } from 'lucide-react'

export default function About({ onBack }) {
  return (
    <section className="about-container fade-in">
      <div className="glass-panel about-card">
        <div className="about-header">
          <h1>About Akinator – Guess the Famous Person</h1>
          <p>
            A full-stack interactive deduction game powered by a React + Vite frontend and
            a Python Flask backend with rule-based natural-language question parsing.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-box">
            <div className="about-box-title">
              <Cpu size={18} />
              <h3>How the Engine Works</h3>
            </div>
            <ul>
              <li>Cryptographically random secret selection per session on the backend.</li>
              <li>Rule-based NLP parser maps natural English phrases &amp; synonyms to attributes.</li>
              <li>Real-time candidate filtering tracks how many personalities match your clues.</li>
              <li>Zero secret leakage: identities stay strictly server-side until win or reveal.</li>
            </ul>
          </div>

          <div className="about-box">
            <div className="about-box-title">
              <Code2 size={18} />
              <h3>Technology Stack</h3>
            </div>
            <ul>
              <li><strong>Frontend:</strong> React 19, Vite, CSS3 Glassmorphism, Lucide Icons, Axios</li>
              <li><strong>Backend:</strong> Python, Flask, Flask-CORS, JSON Dataset</li>
              <li><strong>Optional Storage:</strong> MongoDB game history logging</li>
              <li><strong>Dataset:</strong> 107 verified living famous personalities across 11 categories</li>
            </ul>
          </div>

          <div className="about-box">
            <div className="about-box-title">
              <BookOpen size={18} />
              <h3>Game Rules</h3>
            </div>
            <ul>
              <li>Ask up to <strong>10 questions</strong>; exceeding 10 questions automatically reveals the answer.</li>
              <li>Unsupported or ambiguous questions return a safe unknown response.</li>
              <li>You have a maximum of <strong>3 guesses</strong> per game session.</li>
              <li>You can click <strong>Reveal Answer</strong> at any time to see the profile.</li>
            </ul>
          </div>

          <div className="about-box">
            <div className="about-box-title">
              <ShieldCheck size={18} />
              <h3>Privacy &amp; Fair Play</h3>
            </div>
            <ul>
              <li>Each game receives a unique, unguessable session ID.</li>
              <li>Autocomplete uses only the public list of personality names.</li>
              <li>All answers are derived deterministically from factual dataset attributes.</li>
            </ul>
          </div>
        </div>

        <div className="about-footer">
          <button type="button" className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </section>
  )
}
