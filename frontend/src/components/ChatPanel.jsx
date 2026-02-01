import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Send, X, Sparkles, HelpCircle } from 'lucide-react'
import { chatAPI } from '../services/api'

function ChatPanel({ context = null }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: "Hi there! 👋 I'm here to help you with reading. Ask me about any word or reading question!",
      suggestions: ["What does this word mean?", "How do I read this?", "Give me a tip!"]
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (text = input) => {
    if (!text.trim()) return

    const userMessage = { type: 'user', text }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Simulate API call (in production, use chatAPI.ask)
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Simulated response
      const botResponse = {
        type: 'bot',
        text: generateResponse(text),
        suggestions: ["Tell me more!", "What's another tip?", "Help with a word"]
      }
      
      setMessages(prev => [...prev, botResponse])
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        text: "Oops! I had a little trouble. Try asking again! 😊",
        suggestions: []
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const generateResponse = (question) => {
    const q = question.toLowerCase()
    
    if (q.includes('word') || q.includes('mean')) {
      return "Great question! When you see a tricky word, try breaking it into smaller parts. Sound out each part slowly, then put them together! 📖"
    }
    if (q.includes('read') || q.includes('how')) {
      return "Here's a tip: Point to each word as you read. Take your time - reading slowly is totally okay! The more you practice, the easier it gets! 🌟"
    }
    if (q.includes('tip') || q.includes('help')) {
      return "Reading tip: If a word is hard, look for smaller words inside it! For example, 'sunshine' has 'sun' and 'shine'. You already know those words! ☀️"
    }
    if (q.includes('hard') || q.includes('difficult')) {
      return "I know some words feel tricky, but every reader was once a beginner! The more you practice, the more words become your friends. You're doing amazing! 💪"
    }
    
    return "That's a wonderful question! Remember, reading is like a superpower that gets stronger with practice. Every word you read is a step forward! Keep going! ⭐"
  }

  const handleSuggestionClick = (suggestion) => {
    handleSend(suggestion)
  }

  return (
    <>
      {/* Chat Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 md:bottom-8 right-4 w-14 h-14 rounded-full bg-primary text-white shadow-lg flex items-center justify-center z-50"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: isOpen ? 0 : 1 }}
      >
        <MessageCircle size={24} />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-24 md:bottom-8 right-4 w-80 md:w-96 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle size={24} />
                <div>
                  <h3 className="font-bold">Reading Helper</h3>
                  <p className="text-xs opacity-80">Ask me anything!</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 ${
                      msg.type === 'user'
                        ? 'bg-primary text-white rounded-br-none'
                        : 'bg-white text-darkText rounded-bl-none shadow-sm'
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                    
                    {/* Suggestions */}
                    {msg.type === 'bot' && msg.suggestions?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {msg.suggestions.map((sug, i) => (
                          <button
                            key={i}
                            onClick={() => handleSuggestionClick(sug)}
                            className="text-xs px-2 py-1 bg-gentleBlue text-primary rounded-full hover:bg-primary hover:text-white transition-colors"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white rounded-2xl rounded-bl-none p-3 shadow-sm">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-100">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSend()
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question..."
                  className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primaryDark transition-colors"
                >
                  <Send size={18} />
                </button>
              </form>
              
              {/* Disclaimer */}
              <p className="text-[10px] text-mutedText text-center mt-2">
                Educational help only • Not medical advice
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default ChatPanel

