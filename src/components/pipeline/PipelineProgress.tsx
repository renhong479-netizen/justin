import type { PipelineStep } from '../../types'

const STEPS: { key: PipelineStep; label: string; icon: string }[] = [
  { key: 'theme', label: '产品主题', icon: '📝' },
  { key: 'copy', label: 'AI 文案', icon: '✨' },
  { key: 'generate', label: '生成图片', icon: '🎨' },
  { key: 'gallery', label: '导出下载', icon: '📥' },
]

interface PipelineProgressProps {
  currentStep: PipelineStep
  onStepClick?: (step: PipelineStep) => void
}

export default function PipelineProgress({
  currentStep,
  onStepClick,
}: PipelineProgressProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep)

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const isActive = i === currentIndex
        const isDone = i < currentIndex
        const isClickable = isDone && !!onStepClick

        return (
          <div key={step.key} className="flex items-center">
            {/* Step circle + label */}
            <button
              onClick={() => isClickable && onStepClick?.(step.key)}
              disabled={!isClickable}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                isActive
                  ? 'bg-accent/15 text-accent scale-105'
                  : isDone
                    ? 'text-green-400 opacity-70 hover:opacity-100 cursor-pointer'
                    : 'text-gray-600 cursor-default'
              }`}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm transition-all ${
                  isActive
                    ? 'bg-accent text-white shadow-lg shadow-accent/30'
                    : isDone
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-surface-100 text-gray-600'
                }`}
              >
                {isDone ? '✓' : step.icon}
              </span>
              <span
                className={`text-xs font-medium hidden sm:inline ${
                  isActive ? 'text-accent' : isDone ? 'text-green-400' : 'text-gray-600'
                }`}
              >
                {step.label}
              </span>
            </button>

            {/* Connector line */}
            {i < STEPS.length - 1 && (
              <div
                className={`w-6 sm:w-10 h-px transition-all duration-500 ${
                  i < currentIndex ? 'bg-green-500/40' : 'bg-gray-700/50'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
