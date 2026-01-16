import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Settings2, ChevronDown, Wand2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface PromptInputProps {
  onSubmit: (prompt: string, options: GenerationOptions) => void
  isLoading: boolean
}

export interface GenerationOptions {
  width: number
  height: number
  steps: number
}

const SIZE_OPTIONS = [
  { label: '512x512', width: 512, height: 512 },
  { label: '768x768', width: 768, height: 768 },
  { label: '1024x1024', width: 1024, height: 1024 },
  { label: '1024x768', width: 1024, height: 768 },
  { label: '768x1024', width: 768, height: 1024 },
]

export default function PromptInput({ onSubmit, isLoading }: PromptInputProps) {
  const { t } = useTranslation()

  const SAMPLE_PROMPTS = [
    {
      title: t('prompt.samples.cyberpunk.title'),
      prompt: t('prompt.samples.cyberpunk.prompt'),
      emoji: "🌃"
    },
    {
      title: t('prompt.samples.dragon.title'),
      prompt: t('prompt.samples.dragon.prompt'),
      emoji: "🐉"
    },
    {
      title: t('prompt.samples.astronaut.title'),
      prompt: t('prompt.samples.astronaut.prompt'),
      emoji: "🚀"
    },
    {
      title: t('prompt.samples.forest.title'),
      prompt: t('prompt.samples.forest.prompt'),
      emoji: "🌲"
    },
    {
      title: t('prompt.samples.robot.title'),
      prompt: t('prompt.samples.robot.prompt'),
      emoji: "🤖"
    },
    {
      title: t('prompt.samples.sunset.title'),
      prompt: t('prompt.samples.sunset.prompt'),
      emoji: "🌅"
    },
  ]

  const [prompt, setPrompt] = useState('')
  const [showOptions, setShowOptions] = useState(false)
  const [selectedSize, setSelectedSize] = useState(SIZE_OPTIONS[2])
  const [steps, setSteps] = useState(8)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt.trim(), {
        width: selectedSize.width,
        height: selectedSize.height,
        steps,
      })
    }
  }

  const handleSampleClick = (samplePrompt: string) => {
    setPrompt(samplePrompt)
  }

  const handleSampleGenerate = (samplePrompt: string) => {
    if (!isLoading) {
      onSubmit(samplePrompt, {
        width: selectedSize.width,
        height: selectedSize.height,
        steps,
      })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Prompt Input */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t('prompt.placeholder')}
            disabled={isLoading}
            rows={3}
            className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl
                     text-white placeholder-white/40 resize-none
                     focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-200"
          />
          <div className="absolute right-3 bottom-3 text-xs text-white/30">
            {prompt.length}/2000
          </div>
        </div>

        {/* Options Toggle */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowOptions(!showOptions)}
            className="flex items-center gap-2 text-sm text-white/60 hover:text-white/80 transition-colors"
          >
            <Settings2 className="w-4 h-4" />
            {t('common.options')}
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showOptions ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Generate Button */}
          <motion.button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-3
                     bg-gradient-to-r from-purple-600 to-pink-600
                     hover:from-purple-500 hover:to-pink-500
                     rounded-xl font-medium text-white
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-200 shadow-lg shadow-purple-500/25"
          >
            <Sparkles className="w-5 h-5" />
            {t('common.generate')}
          </motion.button>
        </div>

        {/* Options Panel */}
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-xl p-4 space-y-4"
          >
            {/* Size Selection */}
            <div>
              <label className="block text-sm text-white/60 mb-2">{t('prompt.imageSize')}</label>
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((size) => (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all
                      ${
                        selectedSize.label === size.label
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80'
                      }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Steps Slider */}
            <div>
              <label className="block text-sm text-white/60 mb-2">
                {t('prompt.inferenceSteps', { steps })}
              </label>
              <input
                type="range"
                min="4"
                max="20"
                value={steps}
                onChange={(e) => setSteps(Number(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none
                         [&::-webkit-slider-thumb]:w-4
                         [&::-webkit-slider-thumb]:h-4
                         [&::-webkit-slider-thumb]:bg-purple-500
                         [&::-webkit-slider-thumb]:rounded-full
                         [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <div className="flex justify-between text-xs text-white/40 mt-1">
                <span>{t('common.fast')}</span>
                <span>{t('common.highQuality')}</span>
              </div>
            </div>
          </motion.div>
        )}
      </form>

      {/* Sample Prompts Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-8"
      >
        <div className="flex items-center gap-2 mb-4">
          <Wand2 className="w-4 h-4 text-purple-400" />
          <span className="text-sm text-white/60">{t('prompt.trySample')}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SAMPLE_PROMPTS.map((sample, index) => (
            <motion.div
              key={sample.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="group relative"
            >
              <button
                type="button"
                onClick={() => handleSampleClick(sample.prompt)}
                onDoubleClick={() => handleSampleGenerate(sample.prompt)}
                disabled={isLoading}
                className="w-full p-3 bg-white/5 hover:bg-white/10 border border-white/10
                         hover:border-purple-500/50 rounded-xl text-left
                         transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{sample.emoji}</span>
                  <span className="text-sm font-medium text-white/80 group-hover:text-white">
                    {sample.title}
                  </span>
                </div>
                <p className="text-xs text-white/40 line-clamp-2 group-hover:text-white/60">
                  {sample.prompt}
                </p>
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSampleGenerate(sample.prompt)}
                disabled={isLoading}
                className="absolute top-2 right-2 p-1.5 bg-purple-600 hover:bg-purple-500
                         rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed"
                title={t('prompt.generateThis')}
              >
                <Sparkles className="w-3 h-3 text-white" />
              </motion.button>
            </motion.div>
          ))}
        </div>
        <p className="text-xs text-white/30 mt-3 text-center">
          {t('prompt.helperText')}
        </p>
      </motion.div>
    </motion.div>
  )
}
