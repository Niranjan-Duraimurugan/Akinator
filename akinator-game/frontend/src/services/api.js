import axios from 'axios'

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '')
const baseURL =
  rawBaseUrl === '/api' || rawBaseUrl.endsWith('/api')
    ? rawBaseUrl
    : `${rawBaseUrl}/api`

const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
})

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.error || error?.message || fallback
}

export const gameApi = {
  getQuestions: async () => {
    const { data } = await apiClient.get('/questions')
    return data.questions
  },

  getCategories: async () => {
    const { data } = await apiClient.get('/personality/categories')
    return data
  },

  startGame: async () => {
    const { data } = await apiClient.post('/game/start')
    return data
  },

  restartGame: async () => {
    const { data } = await apiClient.post('/game/restart')
    return data
  },

  askQuestion: async (gameId, question) => {
    const { data } = await apiClient.post('/game/ask', {
      game_id: gameId,
      question,
    })
    return data
  },

  submitGuess: async (gameId, guess) => {
    const { data } = await apiClient.post('/game/guess', {
      game_id: gameId,
      guess,
    })
    return data
  },

  revealAnswer: async (gameId) => {
    const { data } = await apiClient.post('/game/reveal', {
      game_id: gameId,
    })
    return data
  },
}
