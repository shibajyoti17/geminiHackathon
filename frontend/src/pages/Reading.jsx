import { useState, useContext, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, Pause, Volume2, RotateCcw, ChevronRight, 
  Mic, MicOff, BookOpen, Lightbulb, Check, Sparkles, RefreshCw
} from 'lucide-react'
import { UserContext } from '../App'
import { readingAPI } from '../services/api'

function Reading() {
  const { user } = useContext(UserContext)
  const [selectedText, setSelectedText] = useState(null)
  const [isReading, setIsReading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [currentWordIndex, setCurrentWordIndex] = useState(-1)
  const [wordFeedback, setWordFeedback] = useState({})
  const [showSyllables, setShowSyllables] = useState({})
  const [analysis, setAnalysis] = useState(null)
  const [difficulty, setDifficulty] = useState('beginner')
  const [topics, setTopics] = useState([])
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [generatedStories, setGeneratedStories] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [showTopicSelector, setShowTopicSelector] = useState(false)
  
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])

  // Load topics on mount
  useEffect(() => {
    loadTopics()
  }, [])

  const loadTopics = async () => {
    try {
      const response = await readingAPI.getStoryTopics()
      setTopics(response.data.topics)
    } catch (error) {
      console.error('Failed to load topics:', error)
    }
  }

  const generateNewStory = async () => {
    if (!selectedTopic) {
      alert('Please select a topic first!')
      return
    }
    
    setIsGenerating(true)
    try {
      const response = await readingAPI.generateStory(
        difficulty,
        selectedTopic,
        null
      )
      
      if (response.data.success) {
        const story = response.data.story
        
        // Check for duplicate stories (same title and content)
        const isDuplicate = generatedStories.some(
          s => s.title === story.title && s.content === story.content
        )
        
        if (isDuplicate) {
          // If it's the fallback story, show a better message
          if (story.title === "The Happy Day") {
            alert('⚠️ Story generation is using fallback content. The Gemini API might be rate-limited or unavailable. Please try again in a few moments or select a different topic.')
            setIsGenerating(false)
            return
          }
          
          alert('This story was already generated. Try a different topic or difficulty level!')
          setIsGenerating(false)
          return
        }
        
        const newStory = {
          id: `generated-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          title: story.title,
          content: story.content,
          themes: story.themes,
          keyVocabulary: story.key_vocabulary,
          wordCount: story.word_count,
          isGenerated: true,
          topic: selectedTopic,
          difficulty: difficulty
        }
        
        setGeneratedStories(prev => [newStory, ...prev])
        setSelectedText(newStory)
        setShowTopicSelector(false)
        setSelectedTopic(null) // Reset topic after generation
      }
    } catch (error) {
      console.error('Failed to generate story:', error)
      alert('❌ Failed to generate story. Please check:\n- Your internet connection\n- The Gemini API key is valid\n- Try again in a few moments')
    } finally {
      setIsGenerating(false)
    }
  }

  // Sample texts
  const sampleTexts = {
    beginner: [
      {
        id: 1,
        title: "The Friendly Cat",
        content: "The cat sat on the mat. It was a big, soft mat. The cat was happy. It liked to nap in the sun.",
        syllables: {
          "friendly": ["friend", "ly"],
          "happy": ["hap", "py"],
          "liked": ["liked"]
        }
      },
      {
        id: 2,
        title: "My Red Ball",
        content: "I have a red ball. It is round and big. I like to play with my ball. I kick it and it rolls far.",
        syllables: {
          "round": ["round"],
          "play": ["play"],
          "rolls": ["rolls"]
        }
      }
    ],
    intermediate: [
      {
        id: 3,
        title: "The Magic Garden",
        content: "There was a garden behind the old house. Flowers of every color grew there. Butterflies danced from bloom to bloom. It was a peaceful and beautiful place to visit.",
        syllables: {
          "garden": ["gar", "den"],
          "flowers": ["flow", "ers"],
          "butterflies": ["but", "ter", "flies"],
          "beautiful": ["beau", "ti", "ful"],
          "peaceful": ["peace", "ful"]
        }
      }
    ],
    advanced: [
      {
        id: 4,
        title: "The Curious Explorer",
        content: "Maya discovered an ancient map hidden in her grandmother's attic. The weathered paper showed mysterious symbols and a path through the forest. She decided to follow it, wondering what treasures or secrets might be waiting at the journey's end.",
        syllables: {
          "discovered": ["dis", "cov", "ered"],
          "ancient": ["an", "cient"],
          "grandmother's": ["grand", "moth", "er's"],
          "mysterious": ["mys", "ter", "i", "ous"],
          "treasures": ["trea", "sures"],
          "journey's": ["jour", "ney's"]
        }
      }
    ]
  }

  const handleTextSelect = (text) => {
    setSelectedText(text)
    setCurrentWordIndex(-1)
    setWordFeedback({})
    setShowSyllables({})
    setAnalysis(null)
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
    
    utterance.rate = 0.85  // Slightly faster for more natural flow
    utterance.pitch = 1.2  // Moderate pitch for friendly but natural sound
    utterance.volume = 1.0
    speechSynthesis.speak(utterance)
  }

  const speakText = () => {
    if (!selectedText) return
    
    setIsReading(true)
    const words = selectedText.content.split(' ')
    let index = 0
    
    // Get available voices
    const voices = speechSynthesis.getVoices()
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
    
    const selectedVoice = naturalVoices.length > 0 ? 
      (naturalVoices.find(v => v.name.toLowerCase().includes('google') || 
                              v.name.toLowerCase().includes('enhanced')) || naturalVoices[0]) : null
    
    const speakNext = () => {
      if (index < words.length) {
        setCurrentWordIndex(index)
        const utterance = new SpeechSynthesisUtterance(words[index])
        
        if (selectedVoice) {
          utterance.voice = selectedVoice
        }
        
        utterance.rate = 0.75  // Slightly faster for natural flow
        utterance.pitch = 1.2  // Moderate pitch for friendly but natural
        utterance.volume = 1.0
        utterance.onend = () => {
          index++
          setTimeout(speakNext, 250)  // Slightly longer pause between words
        }
        speechSynthesis.speak(utterance)
      } else {
        setIsReading(false)
        setCurrentWordIndex(-1)
      }
    }
    
    speakNext()
  }

  const stopReading = () => {
    speechSynthesis.cancel()
    setIsReading(false)
    setCurrentWordIndex(-1)
  }

  const toggleSyllables = (word) => {
    setShowSyllables(prev => ({
      ...prev,
      [word]: !prev[word]
    }))
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []
      
      mediaRecorderRef.current.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data)
      }
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        // In production, send to backend for analysis
        // For demo, simulate analysis
        simulateAnalysis()
      }
      
      mediaRecorderRef.current.start()
      setIsRecording(true)
    } catch (err) {
      console.error('Error accessing microphone:', err)
      alert('Please allow microphone access to use this feature.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }
  }

  const simulateAnalysis = () => {
    // Simulate AI analysis for demo
    const words = selectedText.content.split(/\s+/)
    const feedback = {}
    
    words.forEach((word, i) => {
      const cleanWord = word.replace(/[.,!?]/g, '').toLowerCase()
      // Randomly mark some words as struggled for demo
      const status = Math.random() > 0.2 ? 'correct' : 'struggled'
      feedback[i] = { status, word: cleanWord }
    })
    
    setWordFeedback(feedback)
    
    const correct = Object.values(feedback).filter(f => f.status === 'correct').length
    const struggled = Object.values(feedback).filter(f => f.status === 'struggled').length
    
    setAnalysis({
      wordsRead: words.length,
      wordsCorrect: correct,
      wordsStruggled: struggled,
      accuracy: Math.round((correct / words.length) * 100),
      encouragement: correct / words.length > 0.8 
        ? "Amazing job! You're reading so well! 🌟" 
        : "Great effort! Practice makes progress! 💪"
    })
  }

  const renderWord = (word, index) => {
    const cleanWord = word.replace(/[.,!?]/g, '')
    const feedback = wordFeedback[index]
    const syllables = selectedText?.syllables?.[cleanWord.toLowerCase()]
    const isShowingSyllables = showSyllables[cleanWord.toLowerCase()]
    
    let className = 'cursor-pointer px-1 rounded transition-all duration-200 hover:bg-gentleBlue'
    
    if (currentWordIndex === index) {
      className += ' word-current'
    } else if (feedback) {
      className += feedback.status === 'correct' ? ' word-correct' : ' word-struggled'
    }

    return (
      <span key={index} className="inline-block">
        <span
          className={className}
          onClick={() => {
            speakWord(cleanWord)
            if (syllables) toggleSyllables(cleanWord.toLowerCase())
          }}
        >
          {isShowingSyllables && syllables ? (
            <span className="inline-flex gap-1">
              {syllables.map((syl, i) => (
                <span key={i} className="syllable">{syl}</span>
              ))}
            </span>
          ) : (
            word
          )}
        </span>{' '}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-darkText flex items-center gap-3">
            <BookOpen className="text-primary" />
            Reading Time
          </h1>
          <p className="text-mutedText mt-1">
            Choose a story and read along!
          </p>
        </div>
        
        {/* Difficulty Selector */}
        <div className="flex gap-2">
          {['beginner', 'intermediate', 'advanced'].map((level) => (
            <button
              key={level}
              onClick={() => {
                setDifficulty(level)
                setSelectedText(null)
              }}
              className={`px-4 py-2 rounded-xl font-medium capitalize transition-all ${
                difficulty === level
                  ? 'bg-primary text-white'
                  : 'bg-white text-mutedText hover:bg-gray-100'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Story Selection */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-darkText">Choose a Story</h2>
          </div>

          {/* Generate New Story Button */}
          <motion.button
            onClick={() => setShowTopicSelector(!showTopicSelector)}
            className="w-full btn-primary flex items-center justify-center gap-2 py-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Sparkles size={20} />
            Generate New Story
          </motion.button>

          {/* Topic Selector */}
          <AnimatePresence>
            {showTopicSelector && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="card space-y-3"
              >
                <h3 className="font-semibold text-darkText text-sm">
                  Pick a topic:
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {topics.map((topic) => (
                    <button
                      key={topic.name}
                      onClick={() => setSelectedTopic(topic.name.toLowerCase())}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        selectedTopic === topic.name.toLowerCase()
                          ? 'border-primary bg-primary/10'
                          : 'border-gray-200 hover:border-primary/50'
                      }`}
                    >
                      <div className="text-2xl mb-1">{topic.emoji}</div>
                      <div className="text-xs font-semibold text-darkText">
                        {topic.name}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={generateNewStory}
                  disabled={isGenerating}
                  className="w-full btn-secondary flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Create Story
                    </>
                  )}
                </button>
                {selectedTopic && !isGenerating && (
                  <p className="text-xs text-mutedText text-center">
                    ✨ Creating a {selectedTopic} story for you!
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generated Stories */}
          {generatedStories.length > 0 && (
            <>
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm font-semibold text-mutedText flex items-center gap-2">
                  <Sparkles size={16} className="text-primary" />
                  Your AI Stories ({generatedStories.length})
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Clear all generated stories?')) {
                      setGeneratedStories([])
                      if (selectedText?.isGenerated) {
                        setSelectedText(null)
                      }
                    }
                  }}
                  className="text-xs text-red-500 hover:text-red-700 transition-colors"
                  title="Clear all AI stories"
                >
                  Clear All
                </button>
              </div>
              {generatedStories.map((text) => (
                <motion.button
                  key={text.id}
                  onClick={() => handleTextSelect(text)}
                  className={`w-full text-left card card-hover ${
                    selectedText?.id === text.id ? 'ring-2 ring-primary' : ''
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-start gap-2">
                    <Sparkles size={16} className="text-primary flex-shrink-0 mt-1" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-darkText mb-1">{text.title}</h3>
                      <p className="text-xs text-mutedText line-clamp-2">
                        {text.content.substring(0, 60)}...
                      </p>
                      {text.themes && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {text.themes.slice(0, 2).map((theme) => (
                            <span
                              key={theme}
                              className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full"
                            >
                              {theme}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </>
          )}

          {/* Static Sample Stories */}
          <div className="text-sm font-semibold text-mutedText mt-4">
            Sample Stories
          </div>
          {sampleTexts[difficulty].map((text) => (
            <motion.button
              key={text.id}
              onClick={() => handleTextSelect(text)}
              className={`w-full text-left card card-hover ${
                selectedText?.id === text.id ? 'ring-2 ring-primary' : ''
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <h3 className="font-bold text-darkText mb-1">{text.title}</h3>
              <p className="text-sm text-mutedText line-clamp-2">
                {text.content.substring(0, 60)}...
              </p>
            </motion.button>
          ))}
        </div>

        {/* Reading Area */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedText ? (
              <motion.div
                key={selectedText.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {/* Reading Controls */}
                <div className="card">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={isReading ? stopReading : speakText}
                      className="btn-primary flex items-center gap-2"
                    >
                      {isReading ? <Pause size={20} /> : <Play size={20} />}
                      {isReading ? 'Pause' : 'Listen First'}
                    </button>
                    
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                        isRecording 
                          ? 'bg-red-500 text-white animate-pulse' 
                          : 'bg-success text-white hover:bg-green-600'
                      }`}
                    >
                      {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                      {isRecording ? 'Stop Recording' : 'Read Aloud'}
                    </button>
                    
                    <button
                      onClick={() => {
                        setWordFeedback({})
                        setAnalysis(null)
                        setShowSyllables({})
                      }}
                      className="btn-secondary flex items-center gap-2"
                    >
                      <RotateCcw size={20} />
                      Reset
                    </button>
                  </div>
                  
                  {/* Tips */}
                  <div className="mt-4 flex items-start gap-2 text-sm text-mutedText bg-softYellow rounded-lg p-3">
                    <Lightbulb size={18} className="flex-shrink-0 mt-0.5 text-warning" />
                    <span>
                      <strong>Tip:</strong> Click any word to hear it spoken. 
                      Words with syllables will break apart to help you!
                    </span>
                  </div>
                </div>

                {/* Reading Text Display */}
                <div 
                  className="card"
                  style={{
                    fontFamily: user.preferences.fontFamily,
                    fontSize: `${user.preferences.fontSize}rem`,
                    letterSpacing: `${user.preferences.letterSpacing}em`,
                    lineHeight: user.preferences.lineHeight,
                    backgroundColor: user.preferences.backgroundColor,
                    color: user.preferences.textColor,
                  }}
                >
                  <h2 className="text-2xl font-bold mb-4">{selectedText.title}</h2>
                  <div className="reading-text">
                    {selectedText.content.split(' ').map((word, i) => renderWord(word, i))}
                  </div>
                </div>

                {/* Analysis Results */}
                {analysis && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card bg-gradient-to-r from-calmGreen to-gentleBlue"
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-5xl">
                        {analysis.accuracy >= 80 ? '🌟' : '💪'}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-darkText mb-2">
                          {analysis.encouragement}
                        </h3>
                        <div className="grid grid-cols-3 gap-4 mt-4">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-primary">
                              {analysis.wordsRead}
                            </div>
                            <div className="text-sm text-mutedText">Words Read</div>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-success">
                              {analysis.wordsCorrect}
                            </div>
                            <div className="text-sm text-mutedText">Correct</div>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-warning">
                              {analysis.accuracy}%
                            </div>
                            <div className="text-sm text-mutedText">Accuracy</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {analysis.wordsStruggled > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/30">
                        <p className="text-mutedText text-sm">
                          💡 Orange words are ones to practice more. 
                          Click them to hear how they sound!
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card text-center py-12"
              >
                <div className="text-6xl mb-4">👈</div>
                <h3 className="text-xl font-bold text-darkText mb-2">
                  Pick a Story to Start!
                </h3>
                <p className="text-mutedText">
                  Choose a story from the list and let's read together.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default Reading

