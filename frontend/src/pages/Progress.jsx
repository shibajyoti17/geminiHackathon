import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Star, Flame, Target, BookOpen, Award, Calendar } from 'lucide-react'

function Progress() {
  // Sample progress data (in production, fetched from backend)
  const [stats] = useState({
    totalSessions: 12,
    totalWords: 847,
    averageAccuracy: 82,
    wordsMastered: 23,
    currentStreak: 5,
    longestStreak: 8,
  })

  const [achievements] = useState([
    { id: 1, name: 'First Steps', icon: '👣', earned: true, description: 'Complete your first reading session' },
    { id: 2, name: 'Getting Started', icon: '📖', earned: true, description: 'Complete 5 reading sessions' },
    { id: 3, name: 'Dedicated Reader', icon: '📚', earned: false, description: 'Complete 20 reading sessions' },
    { id: 4, name: 'Word Master', icon: '🌟', earned: true, description: 'Master your first word' },
    { id: 5, name: 'Vocabulary Builder', icon: '🏆', earned: true, description: 'Master 10 words' },
    { id: 6, name: 'On a Roll', icon: '🔥', earned: true, description: 'Read for 3 days in a row' },
    { id: 7, name: 'Week Warrior', icon: '💪', earned: false, description: 'Read for 7 days in a row' },
    { id: 8, name: 'Accuracy Star', icon: '⭐', earned: false, description: 'Achieve 90%+ accuracy' },
  ])

  const [recentSessions] = useState([
    { id: 1, title: 'The Friendly Cat', date: '2026-01-18', words: 26, accuracy: 88 },
    { id: 2, title: 'My Red Ball', date: '2026-01-17', words: 27, accuracy: 85 },
    { id: 3, title: 'The Little Bird', date: '2026-01-16', words: 28, accuracy: 78 },
    { id: 4, title: 'The Magic Garden', date: '2026-01-15', words: 32, accuracy: 81 },
  ])

  const [masteredWords] = useState([
    'cat', 'happy', 'ball', 'play', 'sun', 'bird', 'tree', 'flower',
    'blue', 'red', 'big', 'little', 'run', 'jump', 'read'
  ])

  const [strugglingWords] = useState([
    'beautiful', 'butterfly', 'together', 'because', 'different'
  ])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-darkText flex items-center gap-3">
          <Trophy className="text-primary" />
          Your Progress
        </h1>
        <p className="text-mutedText mt-1">
          Look how far you've come! Every word counts! 🌟
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Sessions', value: stats.totalSessions, icon: BookOpen, color: 'bg-softYellow' },
          { label: 'Words Read', value: stats.totalWords, icon: Target, color: 'bg-calmGreen' },
          { label: 'Accuracy', value: `${stats.averageAccuracy}%`, icon: Star, color: 'bg-softPeach' },
          { label: 'Words Mastered', value: stats.wordsMastered, icon: Award, color: 'bg-gentleBlue' },
          { label: 'Day Streak', value: stats.currentStreak, icon: Flame, color: 'bg-softYellow' },
          { label: 'Best Streak', value: stats.longestStreak, icon: Trophy, color: 'bg-calmGreen' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            className={`card ${stat.color} text-center`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <stat.icon size={24} className="mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold text-darkText">{stat.value}</div>
            <div className="text-sm text-mutedText">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Achievements */}
        <motion.div
          className="card"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-bold text-darkText mb-4 flex items-center gap-2">
            <Trophy className="text-warning" />
            Achievements
          </h2>
          <div className="grid grid-cols-4 gap-4">
            {achievements.map((achievement) => (
              <motion.div
                key={achievement.id}
                className={`text-center p-3 rounded-xl transition-all ${
                  achievement.earned
                    ? 'bg-softYellow'
                    : 'bg-gray-100 opacity-50'
                }`}
                whileHover={{ scale: 1.05 }}
                title={achievement.description}
              >
                <div className={`text-3xl mb-1 ${!achievement.earned && 'grayscale'}`}>
                  {achievement.icon}
                </div>
                <div className="text-xs font-medium text-darkText truncate">
                  {achievement.name}
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 text-center text-sm text-mutedText">
            {achievements.filter(a => a.earned).length} of {achievements.length} earned
          </div>
        </motion.div>

        {/* Streak Calendar */}
        <motion.div
          className="card"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl font-bold text-darkText mb-4 flex items-center gap-2">
            <Flame className="text-warning" />
            Reading Streak
          </h2>
          <div className="text-center py-6">
            <motion.div
              className="text-6xl font-bold text-primary mb-2"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {stats.currentStreak}
            </motion.div>
            <div className="text-mutedText">days in a row!</div>
          </div>
          <div className="grid grid-cols-7 gap-2 mt-4">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
              <div key={i} className="text-center text-sm font-medium text-mutedText">
                {day}
              </div>
            ))}
            {Array.from({ length: 14 }, (_, i) => {
              const hasRead = i >= 9 // Last 5 days
              return (
                <div
                  key={i}
                  className={`h-8 rounded-lg ${
                    hasRead ? 'bg-success' : 'bg-gray-100'
                  }`}
                />
              )
            })}
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-mutedText">
              Keep reading every day to grow your streak! 🔥
            </p>
          </div>
        </motion.div>

        {/* Recent Sessions */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-xl font-bold text-darkText mb-4 flex items-center gap-2">
            <Calendar className="text-primary" />
            Recent Sessions
          </h2>
          <div className="space-y-3">
            {recentSessions.map((session, index) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
              >
                <div>
                  <div className="font-medium text-darkText">{session.title}</div>
                  <div className="text-sm text-mutedText">{session.date}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary">{session.accuracy}%</div>
                  <div className="text-sm text-mutedText">{session.words} words</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Word Progress */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-xl font-bold text-darkText mb-4">Word Progress</h2>
          
          {/* Mastered Words */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-success mb-2 flex items-center gap-2">
              <Star size={16} />
              Mastered Words ({masteredWords.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {masteredWords.map(word => (
                <span
                  key={word}
                  className="px-3 py-1 bg-success/20 text-success rounded-full text-sm font-medium"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>

          {/* Struggling Words */}
          <div>
            <h3 className="text-sm font-medium text-warning mb-2 flex items-center gap-2">
              <Target size={16} />
              Keep Practicing ({strugglingWords.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {strugglingWords.map(word => (
                <span
                  key={word}
                  className="px-3 py-1 bg-warning/20 text-warning rounded-full text-sm font-medium"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Encouragement Banner */}
      <motion.div
        className="card bg-gradient-to-r from-primary/10 to-success/10 text-center py-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <div className="text-5xl mb-4">🌈</div>
        <h3 className="text-2xl font-bold text-darkText mb-2">
          You're doing amazing!
        </h3>
        <p className="text-mutedText max-w-md mx-auto">
          Every time you read, you get a little better. 
          Keep up the great work - you're a reading superstar! ⭐
        </p>
      </motion.div>
    </div>
  )
}

export default Progress

