import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Landing from './components/Landing'
import Game from './components/Game'
import Result from './components/Result'
import About from './components/About'
import { gameApi, extractErrorMessage } from './services/api'

const INITIAL_GAME_STATE = {
  gameId: null,
  totalCandidates: 0,
  remainingCandidates: 0,
  history: [],
  lastAnswer: null,
  guessesAttempted: 0,
  maxGuesses: 3,
  maxQuestions: 10,
  guessFeedback: '',
}

export default function App() {
  const [page, setPage] = useState('landing')
  const [predefinedQuestions, setPredefinedQuestions] = useState([])
  const [categoriesInfo, setCategoriesInfo] = useState(null)
  const [gameState, setGameState] = useState(INITIAL_GAME_STATE)
  const [result, setResult] = useState(null)

  const [isStarting, setIsStarting] = useState(false)
  const [isAsking, setIsAsking] = useState(false)
  const [isGuessing, setIsGuessing] = useState(false)
  const [isRevealing, setIsRevealing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadPublicMetadata = async () => {
      try {
        const [questions, categories] = await Promise.all([
          gameApi.getQuestions(),
          gameApi.getCategories(),
        ])
        setPredefinedQuestions(questions)
        setCategoriesInfo(categories)
      } catch (err) {
        setError(
          extractErrorMessage(
            err,
            'Unable to connect to the Python backend. Make sure Flask is running on port 5000.',
          ),
        )
      }
    }
    loadPublicMetadata()
  }, [])

  const handleStartGame = async () => {
    setError('')
    setIsStarting(true)
    try {
      const data = await gameApi.startGame()
      setGameState({
        gameId: data.game_id,
        totalCandidates: data.total_candidates,
        remainingCandidates: data.remaining_candidates,
        history: [],
        lastAnswer: null,
        guessesAttempted: 0,
        maxGuesses: data.max_guesses,
        maxQuestions: data.max_questions || 10,
        guessFeedback: '',
      })
      setResult(null)
      setPage('game')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to start game.'))
    } finally {
      setIsStarting(false)
    }
  }

  const handleRestartGame = async () => {
    setError('')
    setIsStarting(true)
    try {
      const data = await gameApi.restartGame()
      setGameState({
        gameId: data.game_id,
        totalCandidates: data.total_candidates,
        remainingCandidates: data.remaining_candidates,
        history: [],
        lastAnswer: null,
        guessesAttempted: 0,
        maxGuesses: data.max_guesses,
        maxQuestions: data.max_questions || 10,
        guessFeedback: '',
      })
      setResult(null)
      setPage('game')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to restart game.'))
    } finally {
      setIsStarting(false)
    }
  }

  const handleAskQuestion = async (questionText) => {
    if (!gameState.gameId) return
    setError('')
    setIsAsking(true)
    try {
      const data = await gameApi.askQuestion(gameState.gameId, questionText)
      if (data.auto_revealed && data.person) {
        setResult(data)
        setPage('result')
        return
      }
      setGameState((prev) => ({
        ...prev,
        remainingCandidates: data.remaining_candidates,
        history: data.history,
        lastAnswer: {
          question: data.question,
          answer: data.answer,
          message: data.message,
        },
      }))
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not process question.'))
    } finally {
      setIsAsking(false)
    }
  }

  const handleSubmitGuess = async (guessName) => {
    if (!gameState.gameId) return
    setError('')
    setIsGuessing(true)
    try {
      const data = await gameApi.submitGuess(gameState.gameId, guessName)
      setGameState((prev) => ({
        ...prev,
        guessesAttempted: data.guesses_attempted,
        guessFeedback: data.correct || data.out_of_guesses ? '' : data.message,
      }))

      if (data.correct || data.out_of_guesses) {
        setResult(data)
        setPage('result')
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit guess.'))
    } finally {
      setIsGuessing(false)
    }
  }

  const handleRevealAnswer = async () => {
    if (!gameState.gameId) return
    setError('')
    setIsRevealing(true)
    try {
      const data = await gameApi.revealAnswer(gameState.gameId)
      setResult(data)
      setPage('result')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to reveal answer.'))
    } finally {
      setIsRevealing(false)
    }
  }

  const hasActiveGame = Boolean(gameState.gameId && !result)

  return (
    <div className="app-shell">
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />

      <div className="app-content">
        <Navbar
          currentPage={page}
          onNavigate={setPage}
          hasActiveGame={hasActiveGame}
        />

        <main className="main-area">
          {page === 'landing' && (
            <Landing
              onStartGame={handleStartGame}
              isLoading={isStarting}
              error={error}
              categoriesInfo={categoriesInfo}
            />
          )}

          {page === 'game' && (
            <Game
              gameState={gameState}
              predefinedQuestions={predefinedQuestions}
              personalityNames={categoriesInfo?.names || []}
              onAskQuestion={handleAskQuestion}
              onSubmitGuess={handleSubmitGuess}
              onRevealAnswer={handleRevealAnswer}
              onRestartGame={handleRestartGame}
              isAsking={isAsking}
              isGuessing={isGuessing}
              isRevealing={isRevealing}
              error={error}
            />
          )}

          {page === 'result' && (
            <Result
              result={result}
              onPlayAgain={handleRestartGame}
              onBackToHome={() => setPage('landing')}
              isLoading={isStarting}
            />
          )}

          {page === 'about' && <About onBack={() => setPage('landing')} />}
        </main>
      </div>
    </div>
  )
}
