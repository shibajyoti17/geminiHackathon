import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Target, Trophy, Sparkles, ArrowRight } from 'lucide-react'

function Home() {
  const features = [
    {
      icon: BookOpen,
      title: 'Read Stories',
      description: 'Practice reading with fun stories at your own pace',
      color: 'bg-softYellow',
      path: '/read'
    },
    {
      icon: Target,
      title: 'Practice Words',
      description: 'Learn tricky words with helpful tips and games',
      color: 'bg-calmGreen',
      path: '/practice'
    },
    {
      icon: Trophy,
      title: 'See Progress',
      description: 'Track your reading journey and earn badges',
      color: 'bg-softPeach',
      path: '/progress'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.section
        className="text-center py-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="text-6xl mb-4"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🌟
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-bold text-darkText mb-4">
          Welcome to <span className="text-primary">ReadBuddy</span>!
        </h1>
        <p className="text-xl text-mutedText max-w-2xl mx-auto leading-relaxed">
          Your friendly reading companion. Let's make reading fun and easy together!
        </p>
      </motion.section>

      {/* Quick Start */}
      <motion.section
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="text-6xl">📖</div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-bold text-darkText mb-2">
              Ready to Read?
            </h2>
            <p className="text-mutedText mb-4">
              Start with a short story and read at your own pace. 
              We'll help you along the way!
            </p>
          </div>
          <Link to="/read" className="btn-primary flex items-center gap-2">
            <Sparkles size={20} />
            Start Reading
            <ArrowRight size={20} />
          </Link>
        </div>
      </motion.section>

      {/* Feature Cards */}
      <section className="grid md:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
          >
            <Link
              to={feature.path}
              className={`card card-hover block ${feature.color}`}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-md">
                  <feature.icon size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-bold text-darkText mb-2">
                  {feature.title}
                </h3>
                <p className="text-mutedText">
                  {feature.description}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </section>

      {/* Encouragement Section */}
      <motion.section
        className="bg-gradient-to-r from-primary/10 to-success/10 rounded-2xl p-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-darkText mb-4">
          Remember... 💪
        </h2>
        <div className="grid md:grid-cols-3 gap-6 text-left max-w-4xl mx-auto">
          {[
            { emoji: '🐢', text: "It's okay to read slowly" },
            { emoji: '🔄', text: "Reading again helps you learn" },
            { emoji: '⭐', text: "Every word you read is progress!" }
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-3xl">{item.emoji}</span>
              <span className="text-lg text-darkText">{item.text}</span>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Today's Tip */}
      <motion.section
        className="card bg-softYellow"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <div className="flex items-start gap-4">
          <div className="text-4xl">💡</div>
          <div>
            <h3 className="text-lg font-bold text-darkText mb-1">
              Today's Reading Tip
            </h3>
            <p className="text-mutedText">
              When you see a big word, try breaking it into smaller parts. 
              For example: <span className="font-bold">"butterfly"</span> becomes{' '}
              <span className="syllable">but</span>
              <span className="syllable">ter</span>
              <span className="syllable">fly</span>
            </p>
          </div>
        </div>
      </motion.section>
    </div>
  )
}

export default Home

