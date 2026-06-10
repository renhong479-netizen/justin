import { useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { generateCopy } from '../../services/api'
import type { ProductTheme } from '../../types'
import Button from '../shared/Button'

const STYLE_OPTIONS: { value: ProductTheme['style']; label: string; desc: string; icon: string }[] = [
  { value: 'minimal', label: '简约高级', desc: '干净利落，留白美学', icon: '◻️' },
  { value: 'luxury', label: '轻奢质感', desc: '高级感，光影层次丰富', icon: '💎' },
  { value: 'fresh', label: '清新自然', desc: '明亮通透，植物/自然光', icon: '🌿' },
  { value: 'warm', label: '温暖治愈', desc: '暖色调，生活气息', icon: '☀️' },
  { value: 'tech', label: '科技潮流', desc: '赛博/霓虹，视觉冲击', icon: '🚀' },
]

const SIZE_OPTIONS = [
  { value: '1:1', label: '1:1 方形', desc: '适合主图/封面', icon: '⬜' },
  { value: '3:4', label: '3:4 竖版', desc: '适合详情页', icon: '📱' },
  { value: '9:16', label: '9:16 全屏', desc: '适合短视频封面', icon: '📲' },
  { value: '16:9', label: '16:9 横版', desc: '适合 Banner', icon: '🖥️' },
]

export default function ThemeInput() {
  const {
    theme,
    setTheme,
    setCopy,
    setIsCopyLoading,
    setError,
    setCopyStatus,
    currentStep,
    setStep,
  } = useAppStore()

  const [productName, setProductName] = useState(theme?.productName || '')
  const [sellingPoints, setSellingPoints] = useState(theme?.sellingPoints || '')
  const [targetAudience, setTargetAudience] = useState(theme?.targetAudience || '')
  const [style, setStyle] = useState<ProductTheme['style']>(theme?.style || 'minimal')
  const [extraNotes, setExtraNotes] = useState(theme?.extraNotes || '')
  const [imageCount, setImageCount] = useState(theme?.imageCount || 4)
  const [imageSize, setImageSize] = useState<ProductTheme['imageSize']>(theme?.imageSize || '1:1')

  const handleSubmit = async () => {
    if (!productName.trim()) {
      setError('请输入产品名称')
      return
    }
    if (!sellingPoints.trim()) {
      setError('请输入核心卖点')
      return
    }

    const themeData: ProductTheme = {
      productName: productName.trim(),
      sellingPoints: sellingPoints.trim(),
      targetAudience: targetAudience.trim(),
      style,
      extraNotes: extraNotes.trim() || undefined,
      imageCount,
      imageSize,
    }

    setTheme(themeData)
    setIsCopyLoading(true)
    setStep('copy')
    setCopyStatus('正在调用 DeepSeek 生成文案...')

    try {
      const copy = await generateCopy(themeData)
      setCopy(copy)
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      setStep('theme')
    }
  }

  // If we've already advanced past this step, show summary
  if (theme && currentStep !== 'theme') {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-green-400 text-sm">✓</span>
          <h3 className="text-sm font-medium text-gray-300">产品主题已设定</h3>
          <button
            onClick={() => setStep('theme')}
            className="text-xs text-gray-500 hover:text-accent transition-colors ml-auto"
          >
            修改
          </button>
        </div>
        <div className="bg-surface-200 rounded-lg p-4 space-y-2">
          <div className="flex gap-2 text-sm">
            <span className="text-gray-500 shrink-0">产品：</span>
            <span className="text-gray-200">{theme.productName}</span>
          </div>
          <div className="flex gap-2 text-sm">
            <span className="text-gray-500 shrink-0">卖点：</span>
            <span className="text-gray-200">{theme.sellingPoints}</span>
          </div>
          {theme.targetAudience && (
            <div className="flex gap-2 text-sm">
              <span className="text-gray-500 shrink-0">人群：</span>
              <span className="text-gray-200">{theme.targetAudience}</span>
            </div>
          )}
          <div className="flex gap-3 text-xs text-gray-500">
            <span>
              {STYLE_OPTIONS.find((s) => s.value === theme.style)?.icon}{' '}
              {STYLE_OPTIONS.find((s) => s.value === theme.style)?.label}
            </span>
            <span>生成 {theme.imageCount} 张</span>
            <span>{theme.imageSize}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in max-w-2xl">
      <h3 className="text-lg font-semibold text-gray-200 mb-1">输入产品信息</h3>
      <p className="text-xs text-gray-500 mb-6">AI 将根据这些信息生成小红书风格宣传文案和产品图</p>

      <div className="space-y-5">
        {/* 产品名称 */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">
            产品名称 <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="例如：护手霜、蓝牙耳机、保温杯..."
            className="w-full px-3.5 py-2.5 text-sm bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-all"
          />
        </div>

        {/* 核心卖点 */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">
            核心卖点 <span className="text-red-400">*</span>
          </label>
          <textarea
            value={sellingPoints}
            onChange={(e) => setSellingPoints(e.target.value)}
            placeholder="例如：深层滋润、持久保湿、天然植物成分、不粘腻..."
            rows={3}
            className="w-full px-3.5 py-2.5 text-sm bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-all resize-none"
          />
        </div>

        {/* 目标人群 */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">目标人群</label>
          <input
            type="text"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="例如：25-35岁都市白领女性、学生党..."
            className="w-full px-3.5 py-2.5 text-sm bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-all"
          />
        </div>

        {/* 风格选择 */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2">视觉风格</label>
          <div className="grid grid-cols-5 gap-2">
            {STYLE_OPTIONS.map((s) => (
              <button
                key={s.value}
                onClick={() => setStyle(s.value)}
                className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border transition-all text-center ${
                  style === s.value
                    ? 'bg-accent/10 border-accent/50 text-accent'
                    : 'bg-surface-100 border-transparent text-gray-400 hover:border-gray-600/50 hover:text-gray-300'
                }`}
              >
                <span className="text-lg">{s.icon}</span>
                <span className="text-[11px] font-medium">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 图片数量 & 尺寸 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2">
              生成数量: <span className="text-accent">{imageCount} 张</span>
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={imageCount}
              onChange={(e) => setImageCount(Number(e.target.value))}
              className="w-full accent-accent"
            />
            <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
              <span>1</span>
              <span>10</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2">图片尺寸</label>
            <div className="grid grid-cols-2 gap-1.5">
              {SIZE_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setImageSize(s.value as ProductTheme['imageSize'])}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs transition-all ${
                    imageSize === s.value
                      ? 'bg-accent/10 border-accent/50 text-accent'
                      : 'bg-surface-100 border-transparent text-gray-400 hover:border-gray-600/50'
                  }`}
                >
                  <span>{s.icon}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 补充说明 */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">补充说明（可选）</label>
          <input
            type="text"
            value={extraNotes}
            onChange={(e) => setExtraNotes(e.target.value)}
            placeholder="其他要求：色调、氛围、场景等..."
            className="w-full px-3.5 py-2.5 text-sm bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-all"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="mt-8">
        <Button
          onClick={handleSubmit}
          size="lg"
          className="w-full"
        >
          ✨ 生成宣传文案
        </Button>
      </div>
    </div>
  )
}
