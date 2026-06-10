import { useAppStore } from '../../store/appStore'
import Button from '../shared/Button'

export default function ImageGenerator() {
  const { isImageLoading, imageStatus, error, images, setStep, setError } = useAppStore()

  // Loading state
  if (isImageLoading) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-20">
        <div className="relative mb-6">
          {/* Pulsing canvas placeholder */}
          <div className="w-24 h-24 rounded-xl bg-surface-100 border border-gray-700/50 flex items-center justify-center animate-pulse-glow">
            <span className="text-3xl animate-pulse">🎨</span>
          </div>
          {/* Progress ring */}
          <svg
            className="absolute inset-0 w-24 h-24 -rotate-90"
            viewBox="0 0 96 96"
          >
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-accent/30"
            />
            <circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${Math.min(images.length * 30, 270)} 276`}
              className="text-accent animate-spin"
              style={{ transformOrigin: 'center', animationDuration: '3s' }}
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-300 mb-2">AI 正在生成图片...</h3>
        <p className="text-sm text-gray-500">{imageStatus || '调用即梦 Seedream...'}</p>
        <p className="text-xs text-gray-600 mt-2">每张图片约需 5-15 秒</p>
      </div>
    )
  }

  // Error
  if (error) {
    return (
      <div className="animate-fade-in py-12 text-center">
        <div className="text-4xl mb-4">😢</div>
        <h3 className="text-lg font-medium text-red-400 mb-2">图片生成失败</h3>
        <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">{error}</p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => setStep('copy')} variant="secondary">
            ← 返回文案
          </Button>
          <Button onClick={() => { setError(null); setStep('copy'); }} variant="secondary">
            重试
          </Button>
        </div>
      </div>
    )
  }

  // Fallback
  return (
    <div className="animate-fade-in py-12 text-center">
      <p className="text-gray-500 text-sm">准备生成图片...</p>
    </div>
  )
}
