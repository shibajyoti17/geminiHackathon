import { useContext, useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Type, Palette, Eye, Volume2 } from 'lucide-react'
import { UserContext } from '../App'

function Settings() {
  const { user, updatePreferences } = useContext(UserContext)
  const [prefs, setPrefs] = useState(user.preferences)

  const handleChange = (key, value) => {
    const newPrefs = { ...prefs, [key]: value }
    setPrefs(newPrefs)
    updatePreferences(newPrefs)
  }

  const fontOptions = [
    { value: 'OpenDyslexic', label: 'OpenDyslexic', preview: 'OpenDyslexic' },
    { value: 'Atkinson Hyperlegible', label: 'Atkinson Hyperlegible', preview: 'Atkinson' },
    { value: 'Verdana', label: 'Verdana', preview: 'Verdana' },
    { value: 'Comic Sans MS', label: 'Comic Sans', preview: 'Comic Sans' },
  ]

  const colorThemes = [
    { bg: '#fffef0', text: '#2c2c2c', name: 'Cream (Default)' },
    { bg: '#f5f5dc', text: '#333333', name: 'Beige' },
    { bg: '#e8f4f8', text: '#2c3e50', name: 'Light Blue' },
    { bg: '#f0fff0', text: '#2d4a2d', name: 'Mint' },
    { bg: '#fff0f5', text: '#4a2d3d', name: 'Lavender' },
    { bg: '#2c2c2c', text: '#f0f0f0', name: 'Dark Mode' },
  ]

  const previewText = "The quick brown fox jumps over the lazy dog. Reading is fun!"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-darkText flex items-center gap-3">
          <SettingsIcon className="text-primary" />
          Reading Settings
        </h1>
        <p className="text-mutedText mt-1">
          Customize how text looks to make reading easier for you!
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Settings Panel */}
        <div className="space-y-6">
          {/* Font Selection */}
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-lg font-bold text-darkText mb-4 flex items-center gap-2">
              <Type size={20} className="text-primary" />
              Font Style
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {fontOptions.map(font => (
                <button
                  key={font.value}
                  onClick={() => handleChange('fontFamily', font.value)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    prefs.fontFamily === font.value
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  style={{ fontFamily: font.value }}
                >
                  <div className="font-bold">{font.label}</div>
                  <div className="text-sm text-mutedText">{font.preview}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Text Size */}
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-lg font-bold text-darkText mb-4 flex items-center gap-2">
              <Eye size={20} className="text-primary" />
              Text Size
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-mutedText">Font Size: {prefs.fontSize.toFixed(2)}rem</label>
                <input
                  type="range"
                  min="1"
                  max="2"
                  step="0.1"
                  value={prefs.fontSize}
                  onChange={(e) => handleChange('fontSize', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-mutedText">
                  <span>Smaller</span>
                  <span>Bigger</span>
                </div>
              </div>

              <div>
                <label className="text-sm text-mutedText">Letter Spacing: {prefs.letterSpacing.toFixed(2)}em</label>
                <input
                  type="range"
                  min="0"
                  max="0.3"
                  step="0.02"
                  value={prefs.letterSpacing}
                  onChange={(e) => handleChange('letterSpacing', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-mutedText">
                  <span>Normal</span>
                  <span>Wide</span>
                </div>
              </div>

              <div>
                <label className="text-sm text-mutedText">Line Spacing: {prefs.lineHeight.toFixed(1)}</label>
                <input
                  type="range"
                  min="1.5"
                  max="3"
                  step="0.1"
                  value={prefs.lineHeight}
                  onChange={(e) => handleChange('lineHeight', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-mutedText">
                  <span>Tight</span>
                  <span>Spacious</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Color Theme */}
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-lg font-bold text-darkText mb-4 flex items-center gap-2">
              <Palette size={20} className="text-primary" />
              Color Theme
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {colorThemes.map(theme => (
                <button
                  key={theme.name}
                  onClick={() => {
                    handleChange('backgroundColor', theme.bg)
                    handleChange('textColor', theme.text)
                  }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    prefs.backgroundColor === theme.bg
                      ? 'border-primary'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  style={{ backgroundColor: theme.bg, color: theme.text }}
                >
                  <div className="font-bold text-sm">Aa</div>
                  <div className="text-xs opacity-75">{theme.name}</div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Preview Panel */}
        <motion.div
          className="lg:sticky lg:top-24 h-fit"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="card">
            <h2 className="text-lg font-bold text-darkText mb-4">Preview</h2>
            <div
              className="p-6 rounded-xl border-2 border-dashed border-gray-200"
              style={{
                fontFamily: prefs.fontFamily,
                fontSize: `${prefs.fontSize}rem`,
                letterSpacing: `${prefs.letterSpacing}em`,
                lineHeight: prefs.lineHeight,
                backgroundColor: prefs.backgroundColor,
                color: prefs.textColor,
              }}
            >
              <h3 className="text-xl font-bold mb-4">Sample Reading Text</h3>
              <p className="mb-4">{previewText}</p>
              <p>
                The cat sat on the mat. It was a <span className="word-correct">happy</span> cat. 
                It liked to <span className="word-struggled">beautiful</span> sunny days.
              </p>
            </div>
            
            <div className="mt-4 p-4 bg-softYellow rounded-xl">
              <h3 className="font-bold text-darkText mb-2">💡 Tips:</h3>
              <ul className="text-sm text-mutedText space-y-1">
                <li>• OpenDyslexic font is designed to help with reading</li>
                <li>• Bigger letter spacing can make words easier to read</li>
                <li>• Cream/beige backgrounds are easier on the eyes</li>
                <li>• More line spacing helps you track lines better</li>
              </ul>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="card mt-4">
            <h3 className="font-bold text-darkText mb-3">Quick Presets</h3>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setPrefs({
                    fontFamily: 'OpenDyslexic',
                    fontSize: 1.3,
                    letterSpacing: 0.12,
                    lineHeight: 2,
                    backgroundColor: '#fffef0',
                    textColor: '#2c2c2c',
                  })
                  updatePreferences({
                    fontFamily: 'OpenDyslexic',
                    fontSize: 1.3,
                    letterSpacing: 0.12,
                    lineHeight: 2,
                    backgroundColor: '#fffef0',
                    textColor: '#2c2c2c',
                  })
                }}
                className="w-full btn-secondary text-sm"
              >
                Dyslexia-Friendly Preset
              </button>
              <button
                onClick={() => {
                  setPrefs({
                    fontFamily: 'Atkinson Hyperlegible',
                    fontSize: 1.25,
                    letterSpacing: 0.08,
                    lineHeight: 1.8,
                    backgroundColor: '#fffef0',
                    textColor: '#2c2c2c',
                  })
                  updatePreferences({
                    fontFamily: 'Atkinson Hyperlegible',
                    fontSize: 1.25,
                    letterSpacing: 0.08,
                    lineHeight: 1.8,
                    backgroundColor: '#fffef0',
                    textColor: '#2c2c2c',
                  })
                }}
                className="w-full btn-secondary text-sm"
              >
                Default Settings
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Settings

