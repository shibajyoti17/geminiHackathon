import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Volume2, Sparkles, RefreshCw, Check, X, Gamepad2 } from 'lucide-react'
import { practiceAPI } from '../services/api'

function Practice() {
  const [activeTab, setActiveTab] = useState('words')
  const [practiceWord, setPracticeWord] = useState(null)
  const [gameState, setGameState] = useState(null)
  const [score, setScore] = useState(0)
  const [strugglingWords, setStrugglingWords] = useState([])
  const [phonemeExercises, setPhonemeExercises] = useState([])
  const [isLoadingWords, setIsLoadingWords] = useState(false)
  const [isLoadingPhonemes, setIsLoadingPhonemes] = useState(false)
  const userId = 1 // In production, get from auth context

  // Fetch struggling words on mount
  useEffect(() => {
    fetchStrugglingWords()
    fetchPhonemeExercises()
  }, [])

  const fetchStrugglingWords = async () => {
    setIsLoadingWords(true)
    try {
      // Try to generate fresh practice words using AI
      const response = await practiceAPI.generatePracticeWords('intermediate', 6)
      const words = response.data.words
      
      // If API returned empty data (quota exceeded), use fallback
      if (!words || words.length === 0) {
        throw new Error('No words returned from API')
      }
      
      // Map the words to include all details
      const wordsWithDetails = words.map(w => ({
        word: w.word,
        syllables: w.syllables,
        phonetic: w.phonetic,
        exampleSentence: w.example_sentence,
        tips: w.tips,
        encouragement: "Great job practicing! 🌟"
      }))
      
      setStrugglingWords(wordsWithDetails)
    } catch (error) {
      console.error('Failed to fetch words:', error)
      // Fallback to sample words when API quota exceeded
      setStrugglingWords([
        { 
          word: 'beautiful', 
          syllables: ['beau', 'ti', 'ful'], 
          phonetic: 'BYOO-tih-ful',
          exampleSentence: 'The sunset was beautiful tonight.',
          tips: ['Break it into 3 parts', 'Say each syllable slowly', 'Practice the "beau" sound'],
          encouragement: 'Beautiful word! Keep practicing! 🌟'
        },
        { 
          word: 'butterfly', 
          syllables: ['but', 'ter', 'fly'], 
          phonetic: 'BUH-ter-fly',
          exampleSentence: 'A colorful butterfly flew past my window.',
          tips: ['Three syllables make it easier', 'The "fly" at the end is simple!'],
          encouragement: 'You\'re flying through this! 🦋'
        },
        { 
          word: 'together', 
          syllables: ['to', 'geth', 'er'], 
          phonetic: 'tuh-GETH-er',
          exampleSentence: 'We can read this story together.',
          tips: ['Three equal parts', 'Stress the middle syllable'],
          encouragement: 'Great work! 💪'
        },
        { 
          word: 'elephant', 
          syllables: ['el', 'e', 'phant'], 
          phonetic: 'EL-uh-fant',
          exampleSentence: 'The elephant was huge and gray.',
          tips: ['Start with "el" like the letter L', 'End with "fant" like fantasy'],
          encouragement: 'Fantastic job! 🐘'
        },
        { 
          word: 'rainbow', 
          syllables: ['rain', 'bow'], 
          phonetic: 'RAYN-boh',
          exampleSentence: 'A rainbow appeared after the rain.',
          tips: ['Two simple words combined', 'Say "rain" then "bow"'],
          encouragement: 'Colorful reading! 🌈'
        },
        { 
          word: 'adventure', 
          syllables: ['ad', 'ven', 'ture'], 
          phonetic: 'ad-VEN-chur',
          exampleSentence: 'Reading is an adventure every day!',
          tips: ['Three syllables', 'Stress the middle one', 'End sounds like "chur"'],
          encouragement: 'What an adventure! 🗺️'
        },
      ])
    } finally {
      setIsLoadingWords(false)
    }
  }

  const fetchPhonemeExercises = async () => {
    setIsLoadingPhonemes(true)
    const allPhonemes = ['th', 'ch', 'sh', 'ph', 'wh', 'ck', 'ng', 'qu', 'oo', 'ee', 'oa', 'ai', 'ay', 'ea']
    // Randomly select 3 different phonemes each time
    const shuffled = [...allPhonemes].sort(() => Math.random() - 0.5)
    const selectedPhonemes = shuffled.slice(0, 3)
    
    try {
      const exercises = await Promise.all(
        selectedPhonemes.map(async (phoneme) => {
          try {
            const response = await practiceAPI.getPhonemeExercise(phoneme)
            return {
              phoneme: phoneme,
              words: response.data.example_words,
              sentence: response.data.practice_sentence
            }
          } catch (err) {
            return null
          }
        })
      )
      setPhonemeExercises(exercises.filter(e => e !== null))
    } catch (error) {
      console.error('Failed to fetch phonemes:', error)
      setPhonemeExercises([
        { phoneme: 'th', words: ['the', 'that', 'there', 'think'], sentence: 'The three brothers thought about things.' },
        { phoneme: 'ch', words: ['chair', 'cheese', 'child', 'change'], sentence: 'The cheerful child chose chocolate chip cookies.' },
        { phoneme: 'sh', words: ['ship', 'shoe', 'she', 'shape'], sentence: 'She showed me her shiny new shoes.' },
      ])
    } finally {
      setIsLoadingPhonemes(false)
    }
  }

  const speakWord = (word) => {
    const utterance = new SpeechSynthesisUtterance(word)
    
    // Get available voices
    const voices = speechSynthesis.getVoices()
    
    // Prioritize natural, premium voices (Google, enhanced, neural)
    const naturalVoices = voices.filter(voice => {
      const name = voice.name.toLowerCase()
      const isEnglish = voice.lang.startsWith('en')
      const isNatural = name.includes('natural') || name.includes('premium') || 
                       name.includes('enhanced') || name.includes('neural') ||
                       name.includes('google') || name.includes('wavenet')
      const isFemale = name.includes('female') || name.includes('woman') ||
                      name.includes('samantha') || name.includes('victoria') ||
                      name.includes('karen') || name.includes('zira') ||
                      name.includes('fiona') || name.includes('serena')
      return isEnglish && (isNatural || isFemale)
    })
    
    if (naturalVoices.length > 0) {
      // Prefer Google/enhanced voices first
      const premiumVoice = naturalVoices.find(v => 
        v.name.toLowerCase().includes('google') || 
        v.name.toLowerCase().includes('enhanced') ||
        v.name.toLowerCase().includes('premium')
      )
      utterance.voice = premiumVoice || naturalVoices[0]
    }
    
    utterance.rate = 0.75  // Slightly faster for natural flow
    utterance.pitch = 1.2  // Moderate pitch for friendly but natural sound
    utterance.volume = 1.0
    speechSynthesis.speak(utterance)
  }

  const startWordGame = async () => {
    try {
      // Generate fresh words for the game
      const response = await practiceAPI.generatePracticeWords('beginner', 4)
      const words = response.data.words
      
      // If API returned empty data, use fallback
      if (!words || words.length === 0) {
        throw new Error('No words from API')
      }
      
      const pairs = words.map(w => ({
        word: w.word,
        syllables: w.syllables || w.word.split('-'),
        matched: false
      }))
      
      setGameState({
        type: 'matching',
        pairs: pairs,
        selected: null,
        matches: 0
      })
      setScore(0)
    } catch (error) {
      console.error('Failed to load game:', error)
      // Fallback: use sample game words
      const fallbackWords = [
        { word: 'happy', syllables: ['hap', 'py'] },
        { word: 'sunny', syllables: ['sun', 'ny'] },
        { word: 'reading', syllables: ['read', 'ing'] },
        { word: 'jumping', syllables: ['jump', 'ing'] },
      ]
      
      // Randomly pick 4 from fallback pool
      const shuffled = [...fallbackWords].sort(() => Math.random() - 0.5)
      
      setGameState({
        type: 'matching',
        pairs: shuffled.slice(0, 4).map(w => ({
          word: w.word,
          syllables: w.syllables,
          matched: false
        })),
        selected: null,
        matches: 0
      })
      setScore(0)
    }
  }

  const handleGameClick = (item, type) => {
    if (!gameState) return
    
    if (!gameState.selected) {
      setGameState(prev => ({ ...prev, selected: { item, type } }))
    } else {
      // Check if match
      const isMatch = (
        (gameState.selected.type === 'word' && type === 'syllables' && item.word === gameState.selected.item.word) ||
        (gameState.selected.type === 'syllables' && type === 'word' && gameState.selected.item.word === item.word)
      )
      
      if (isMatch) {
        setScore(prev => prev + 10)
        setGameState(prev => ({
          ...prev,
          pairs: prev.pairs.map(p => 
            p.word === item.word ? { ...p, matched: true } : p
          ),
          selected: null,
          matches: prev.matches + 1
        }))
      } else {
        setGameState(prev => ({ ...prev, selected: null }))
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-darkText flex items-center gap-3">
          <Target className="text-primary" />
          Practice Zone
        </h1>
        <p className="text-mutedText mt-1">
          Let's practice words and sounds together!
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 bg-white p-2 rounded-xl shadow-sm">
        {[
          { id: 'words', label: 'Word Practice', icon: Sparkles },
          { id: 'phonemes', label: 'Sound Practice', icon: Volume2 },
          { id: 'games', label: 'Fun Games', icon: Gamepad2 },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-primary text-white'
                : 'text-mutedText hover:bg-gray-100'
            }`}
          >
            <tab.icon size={20} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Word Practice Tab */}
        {activeTab === 'words' && (
          <motion.div
            key="words"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {/* Word List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-darkText">Words to Practice</h2>
                <button
                  onClick={fetchStrugglingWords}
                  className="btn-secondary text-sm flex items-center gap-2"
                  disabled={isLoadingWords}
                >
                  <RefreshCw size={16} className={isLoadingWords ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>
              {isLoadingWords ? (
                <div className="card text-center py-8">
                  <RefreshCw size={32} className="animate-spin text-primary mx-auto mb-2" />
                  <p className="text-mutedText">Loading practice words...</p>
                </div>
              ) : strugglingWords.length === 0 ? (
                <div className="card text-center py-8">
                  <Sparkles size={32} className="text-primary mx-auto mb-2" />
                  <p className="text-mutedText">No practice words yet. Start reading to build your practice list!</p>
                </div>
              ) : (
              <div className="space-y-3">
                {strugglingWords.map((item, index) => (
                  <motion.button
                    key={item.word}
                    onClick={() => setPracticeWord(item)}
                    className={`w-full card card-hover text-left ${
                      practiceWord?.word === item.word ? 'ring-2 ring-primary' : ''
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-darkText">{item.word}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          speakWord(item.word)
                        }}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <Volume2 size={20} className="text-primary" />
                      </button>
                    </div>
                  </motion.button>
                ))}
              </div>
              )}
            </div>

            {/* Practice Area */}
            <div>
              {practiceWord ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="card bg-softYellow"
                >
                  <div className="text-center mb-6">
                    <h3 className="text-3xl font-bold text-darkText mb-2">
                      {practiceWord.word}
                    </h3>
                    <p className="text-lg text-mutedText">
                      {practiceWord.phonetic}
                    </p>
                  </div>

                  {/* Syllable Breakdown */}
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-mutedText mb-3">
                      Break it down:
                    </h4>
                    <div className="flex justify-center gap-2 flex-wrap">
                      {practiceWord.syllables.map((syl, i) => (
                        <motion.button
                          key={i}
                          onClick={() => speakWord(syl)}
                          className="syllable text-xl cursor-pointer hover:bg-primary hover:text-white transition-all"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {syl}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Listen Button */}
                  <button
                    onClick={() => speakWord(practiceWord.word)}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    <Volume2 size={20} />
                    Listen to the whole word
                  </button>

                  {/* Example Sentence */}
                  {practiceWord.exampleSentence && (
                    <div className="mt-6 p-4 bg-calmGreen rounded-xl">
                      <h4 className="font-bold text-darkText mb-2">📖 Example:</h4>
                      <p className="text-mutedText italic">"{practiceWord.exampleSentence}"</p>
                    </div>
                  )}

                  {/* Tips */}
                  <div className="mt-6 p-4 bg-white rounded-xl">
                    <h4 className="font-bold text-darkText mb-2">💡 Tips:</h4>
                    <ul className="space-y-2 text-mutedText text-sm">
                      {practiceWord.tips && practiceWord.tips.length > 0 ? (
                        practiceWord.tips.map((tip, i) => (
                          <li key={i}>• {tip}</li>
                        ))
                      ) : (
                        <>
                          <li>• Click each syllable to hear it separately</li>
                          <li>• Say it slowly first, then speed up</li>
                          <li>• Practice makes perfect!</li>
                        </>
                      )}
                    </ul>
                  </div>

                  {/* Encouragement */}
                  {practiceWord.encouragement && (
                    <div className="mt-4 text-center">
                      <p className="text-primary font-medium">{practiceWord.encouragement}</p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="card text-center py-12">
                  <div className="text-6xl mb-4">👆</div>
                  <h3 className="text-xl font-bold text-darkText mb-2">
                    Pick a word to practice!
                  </h3>
                  <p className="text-mutedText">
                    Click on any word from the list to start.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Phoneme Practice Tab */}
        {activeTab === 'phonemes' && (
          <motion.div
            key="phonemes"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-darkText">Sound Practice</h2>
              <button
                onClick={fetchPhonemeExercises}
                className="btn-secondary text-sm flex items-center gap-2"
                disabled={isLoadingPhonemes}
              >
                <RefreshCw size={16} className={isLoadingPhonemes ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
            {isLoadingPhonemes ? (
              <div className="card text-center py-12">
                <RefreshCw size={32} className="animate-spin text-primary mx-auto mb-2" />
                <p className="text-mutedText">Loading phoneme exercises...</p>
              </div>
            ) : phonemeExercises.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-mutedText">No exercises available. Try refreshing!</p>
              </div>
            ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {phonemeExercises.map((exercise, index) => (
                <motion.div
                  key={exercise.phoneme}
                  className="card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="text-center mb-4">
                    <button
                      onClick={() => speakWord(exercise.phoneme)}
                      className="text-4xl font-bold text-primary bg-gentleBlue w-20 h-20 rounded-full flex items-center justify-center mx-auto hover:scale-110 transition-transform"
                    >
                      {exercise.phoneme}
                    </button>
                  </div>
                  
                  <h4 className="font-medium text-mutedText text-sm mb-2">
                    Practice words:
                  </h4>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {exercise.words.map(word => (
                      <button
                        key={word}
                        onClick={() => speakWord(word)}
                        className="px-3 py-1 bg-softYellow rounded-lg text-darkText hover:bg-warning transition-colors"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                  
                  <div className="p-3 bg-calmGreen rounded-lg">
                    <p className="text-sm text-darkText italic">
                      "{exercise.sentence}"
                    </p>
                    <button
                      onClick={() => speakWord(exercise.sentence)}
                      className="mt-2 text-sm text-primary flex items-center gap-1"
                    >
                      <Volume2 size={16} /> Listen
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
            )}
          </motion.div>
        )}

        {/* Games Tab */}
        {activeTab === 'games' && (
          <motion.div
            key="games"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-darkText">Syllable Match Game</h2>
              {gameState && (
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-primary">
                    Score: {score}
                  </span>
                  <button
                    onClick={startWordGame}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <RefreshCw size={18} />
                    New Game
                  </button>
                </div>
              )}
            </div>

            {!gameState ? (
              <div className="card text-center py-12">
                <div className="text-6xl mb-4">🎮</div>
                <h3 className="text-2xl font-bold text-darkText mb-4">
                  Ready to Play?
                </h3>
                <p className="text-mutedText mb-6 max-w-md mx-auto">
                  Match words with their syllables! Click a word, then click 
                  its matching syllables. Get points for each correct match!
                </p>
                <button onClick={startWordGame} className="btn-primary">
                  <Gamepad2 size={20} className="inline mr-2" />
                  Start Game
                </button>
              </div>
            ) : gameState.matches === gameState.pairs.length ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card bg-gradient-to-r from-success/20 to-primary/20 text-center py-8"
              >
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-2xl font-bold text-darkText mb-2">
                  Amazing! You matched them all!
                </h3>
                <p className="text-mutedText mb-4">
                  Final Score: <span className="font-bold text-primary">{score}</span>
                </p>
                <button onClick={startWordGame} className="btn-primary">
                  Play Again
                </button>
              </motion.div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {/* Words Column */}
                <div>
                  <h3 className="text-lg font-bold text-darkText mb-4">Words</h3>
                  <div className="space-y-3">
                    {gameState.pairs.map((item, i) => (
                      <motion.button
                        key={`word-${i}`}
                        onClick={() => !item.matched && handleGameClick(item, 'word')}
                        disabled={item.matched}
                        className={`w-full p-4 rounded-xl text-xl font-bold transition-all ${
                          item.matched
                            ? 'bg-success/20 text-success'
                            : gameState.selected?.item.word === item.word && gameState.selected?.type === 'word'
                            ? 'bg-primary text-white'
                            : 'bg-white hover:bg-gray-50 text-darkText'
                        }`}
                        whileHover={!item.matched ? { scale: 1.02 } : {}}
                        whileTap={!item.matched ? { scale: 0.98 } : {}}
                      >
                        {item.matched && <Check size={20} className="inline mr-2" />}
                        {item.word}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Syllables Column */}
                <div>
                  <h3 className="text-lg font-bold text-darkText mb-4">Syllables</h3>
                  <div className="space-y-3">
                    {[...gameState.pairs].sort(() => Math.random() - 0.5).map((item, i) => (
                      <motion.button
                        key={`syl-${i}`}
                        onClick={() => !item.matched && handleGameClick(item, 'syllables')}
                        disabled={item.matched}
                        className={`w-full p-4 rounded-xl transition-all ${
                          item.matched
                            ? 'bg-success/20 text-success'
                            : gameState.selected?.item.word === item.word && gameState.selected?.type === 'syllables'
                            ? 'bg-primary text-white'
                            : 'bg-white hover:bg-gray-50 text-darkText'
                        }`}
                        whileHover={!item.matched ? { scale: 1.02 } : {}}
                        whileTap={!item.matched ? { scale: 0.98 } : {}}
                      >
                        {item.matched && <Check size={20} className="inline mr-2" />}
                        <span className="flex justify-center gap-2">
                          {item.syllables.map((s, j) => (
                            <span key={j} className="syllable">{s}</span>
                          ))}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Practice

