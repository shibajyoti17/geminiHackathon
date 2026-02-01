import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Reading endpoints
export const readingAPI = {
  getSampleTexts: (difficulty = 'beginner') =>
    api.get(`/reading/sample-texts?difficulty=${difficulty}`),
  
  generateStory: (difficulty = 'beginner', topic = null, wordCount = null) => {
    let url = `/reading/generate-story?difficulty=${difficulty}`;
    if (topic) url += `&topic=${encodeURIComponent(topic)}`;
    if (wordCount) url += `&word_count=${wordCount}`;
    return api.post(url);
  },
  
  getStoryTopics: () =>
    api.get('/reading/story-topics'),
  
  startSession: (userId, text) =>
    api.post('/reading/session/start', { user_id: userId, ...text }),
  
  analyzeReading: (sessionId, audioBase64, expectedText) =>
    api.post('/reading/analyze', {
      session_id: sessionId,
      audio_base64: audioBase64,
      expected_text: expectedText,
    }),
  
  adaptText: (content, difficulty = 'beginner') =>
    api.post('/reading/adapt-text', { content, difficulty }),
  
  completeSession: (sessionId, readingTimeSeconds) =>
    api.post(`/reading/session/${sessionId}/complete`, {
      reading_time_seconds: readingTimeSeconds,
    }),
}

// Practice endpoints
export const practiceAPI = {
  practiceWord: (userId, word) =>
    api.post('/practice/word', { user_id: userId, word }),
  
  getPhonemeExercise: (phoneme) =>
    api.get(`/practice/phonemes/${phoneme}`),
  
  getStrugglingWords: (userId, limit = 10) =>
    api.get(`/practice/struggling-words/${userId}?limit=${limit}`),
  
  generatePracticeWords: (difficulty = 'intermediate', count = 6) =>
    api.get(`/practice/generate-words?difficulty=${difficulty}&count=${count}`),
  
  markWordCorrect: (word, userId) =>
    api.post(`/practice/word/${word}/mark-correct?user_id=${userId}`),
  
  markWordStruggled: (word, userId) =>
    api.post(`/practice/word/${word}/mark-struggled?user_id=${userId}`),
  
  getWordMatchGame: (userId) =>
    api.get(`/practice/games/word-match/${userId}`),
}

// Progress endpoints
export const progressAPI = {
  createUser: (name, age, readingLevel = 'beginner') =>
    api.post('/progress/users', { name, age, reading_level: readingLevel }),
  
  getUser: (userId) =>
    api.get(`/progress/users/${userId}`),
  
  updatePreferences: (userId, preferences) =>
    api.put(`/progress/users/${userId}/preferences`, preferences),
  
  getUserStats: (userId) =>
    api.get(`/progress/users/${userId}/stats`),
  
  getUserSessions: (userId, limit = 10) =>
    api.get(`/progress/users/${userId}/sessions?limit=${limit}`),
  
  getAchievements: (userId) =>
    api.get(`/progress/users/${userId}/achievements`),
  
  checkAchievements: (userId) =>
    api.post(`/progress/users/${userId}/check-achievements`),
}

// Chat endpoints
export const chatAPI = {
  ask: (message, context = null) =>
    api.post('/chat/ask', { message, context }),
  
  explainWord: (word, context = null) =>
    api.post(`/chat/explain-word?word=${word}`, { context }),
  
  getEncouragement: (situation) =>
    api.post('/chat/encourage', { situation }),
}

export default api

