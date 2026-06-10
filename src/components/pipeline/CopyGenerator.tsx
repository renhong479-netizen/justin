import { useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { generateImage, apiToGeneratedImage } from '../../services/api'
import Button from '../shared/Button'
import Card from '../shared/Card'

const COPY_LABELS: Record<string, string> = {
  headline: '📌 主标题',
  subheadline: '💬 副标题',
  sellingPoints: '🏷️ 卖点标签',
  bodyText: '📋 宣传正文',
  imagePrompts: '🎨 生图提示词',
}

export default function CopyGenerator() {
  const {
    copy,
    theme,
    isCopyLoading,
    copyStatus,
    error,
    setStep,
    setIsImageLoading,
    setImageStatus,
    setImages,
    setError,
  } = useAppStore()

  const [editingPromptIndex, setEditingPromptIndex] = useState<number | null>(null)
  const [promptEdits, setPromptEdits] = useState<Record<number, string>>({})

  // Loading state
  if (isCopyLoading) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-20">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
          <span className="absolute inset-0 flex items-center justify-center text-2xl">✨</span>
        </div>
        <h3 className="text-lg font-medium text-gray-300 mb-2">AI 正在生成文案...</h3>
        <p className="text-sm text-gray-500">{copyStatus || '思考中...'}</p>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="animate-fade-in py-12 text-center">
        <div className="text-4xl mb-4">😢</div>
        <h3 className="text-lg font-medium text-red-400 mb-2">生成失败</h3>
        <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">{error}</p>
        <Button onClick={() => setStep('theme')} variant="secondary">
          返回修改
        </Button>
      </div>
    )
  }

  // No copy yet
  if (!copy) return null

  const hasImagePrompts = copy.imagePrompts && copy.imagePrompts.length > 0

  const handleGenerateImages = async () => {
    if (!theme || !hasImagePrompts) return

    setStep('generate')
    setIsImageLoading(true)

    // Select prompts (limited by imageCount)
    const promptsToUse = copy.imagePrompts.slice(0, theme.imageCount)

    // Apply any user edits
    const finalPrompts = promptsToUse.map((p, i) => ({
      ...p,
      prompt: promptEdits[i] || p.prompt,
    }))

    setImageStatus(`正在生成 ${finalPrompts.length} 张图片...`)

    const generatedImages = []

    for (let i = 0; i < finalPrompts.length; i++) {
      const ip = finalPrompts[i]
      setImageStatus(`正在生成第 ${i + 1}/${finalPrompts.length} 张图片...`)

      try {
        const result = await generateImage({
          prompt: ip.prompt,
          size: theme.imageSize,
          n: 1,
          watermark: false,
        })

        if (result.data && result.data.length > 0) {
          generatedImages.push(
            ...result.data.map((item) => apiToGeneratedImage(item, ip.prompt))
          )
        }
      } catch (err) {
        console.error(`Image ${i + 1} failed:`, err)
        // Continue with remaining images
      }
    }

    if (generatedImages.length === 0) {
      setError('所有图片生成失败，请检查 API Key 或稍后重试')
      return
    }

    setImages(generatedImages)
  }

  return (
    <div className="animate-fade-in max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-200">AI 生成的宣传文案</h3>
          <p className="text-xs text-gray-500 mt-0.5">确认或编辑文案后，点击下方按钮生成图片</p>
        </div>
        <button
          onClick={() => setStep('theme')}
          className="text-xs text-gray-500 hover:text-accent transition-colors"
        >
          ← 返回修改
        </button>
      </div>

      <div className="space-y-4">
        {/* Headline */}
        <Card className="!bg-surface-200/50 border-l-2 border-l-accent">
          <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">
            {COPY_LABELS.headline}
          </div>
          <p className="text-xl font-bold text-gray-100">{copy.headline}</p>
        </Card>

        {/* Subheadline */}
        {copy.subheadline && (
          <Card>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">
              {COPY_LABELS.subheadline}
            </div>
            <p className="text-base text-gray-300 font-medium">{copy.subheadline}</p>
          </Card>
        )}

        {/* Selling Points */}
        {copy.sellingPoints && copy.sellingPoints.length > 0 && (
          <Card>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">
              {COPY_LABELS.sellingPoints}
            </div>
            <div className="flex flex-wrap gap-2">
              {copy.sellingPoints.map((sp, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 text-xs bg-accent/10 text-accent rounded-full border border-accent/20"
                >
                  {sp}
                </span>
              ))}
            </div>
          </Card>
        )}

        {/* Body Text */}
        {copy.bodyText && (
          <Card>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">
              {COPY_LABELS.bodyText}
            </div>
            <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
              {copy.bodyText}
            </p>
          </Card>
        )}

        {/* Image Prompts — editable */}
        {hasImagePrompts && (
          <div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">
              {COPY_LABELS.imagePrompts}（可编辑）
            </div>
            <div className="space-y-2">
              {copy.imagePrompts.slice(0, theme?.imageCount || 4).map((ip, i) => (
                <Card key={i} hover>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono text-accent bg-accent/10 px-1.5 py-0.5 rounded">
                          #{i + 1}
                        </span>
                        <span className="text-[10px] text-gray-500">{ip.style}</span>
                        <span className="text-[10px] text-gray-600">{ip.composition}</span>
                      </div>
                      {editingPromptIndex === i ? (
                        <textarea
                          value={promptEdits[i] ?? ip.prompt}
                          onChange={(e) =>
                            setPromptEdits((prev) => ({ ...prev, [i]: e.target.value }))
                          }
                          rows={3}
                          className="w-full mt-1 px-2.5 py-1.5 text-xs bg-surface-300 border border-accent/50 rounded text-gray-200 outline-none resize-none"
                          autoFocus
                        />
                      ) : (
                        <p
                          className="text-xs text-gray-300 cursor-pointer hover:text-accent transition-colors"
                          onClick={() => {
                            setEditingPromptIndex(i)
                            if (!promptEdits[i]) {
                              setPromptEdits((prev) => ({ ...prev, [i]: ip.prompt }))
                            }
                          }}
                        >
                          {promptEdits[i] || ip.prompt}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        if (editingPromptIndex === i) {
                          setEditingPromptIndex(null)
                        } else {
                          setEditingPromptIndex(i)
                          if (!promptEdits[i]) {
                            setPromptEdits((prev) => ({ ...prev, [i]: ip.prompt }))
                          }
                        }
                      }}
                      className="text-[10px] text-gray-500 hover:text-accent transition-colors shrink-0 mt-1"
                    >
                      {editingPromptIndex === i ? '完成' : '编辑'}
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action */}
      <div className="mt-8">
        <Button onClick={handleGenerateImages} size="lg" className="w-full">
          🎨 根据文案生成 {theme?.imageCount || 4} 张产品图
        </Button>
      </div>
    </div>
  )
}
