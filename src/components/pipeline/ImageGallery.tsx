import { useAppStore } from '../../store/appStore'
import { downloadImage } from '../../services/api'
import Button from '../shared/Button'

export default function ImageGallery() {
  const { images, updateImageStatus, setStep, theme } = useAppStore()

  const handleDownload = async (image: { id: string; url: string; prompt: string }) => {
    updateImageStatus(image.id, 'downloading')
    try {
      const ext = 'png'
      const safeName = image.prompt.slice(0, 30).replace(/[^a-zA-Z0-9一-龥]/g, '_')
      await downloadImage(image.url, `${safeName}.${ext}`)
      updateImageStatus(image.id, 'done')
    } catch {
      updateImageStatus(image.id, 'error')
    }
  }

  const handleDownloadAll = async () => {
    for (const img of images) {
      if (img.downloadStatus !== 'done') {
        await handleDownload(img)
      }
    }
  }

  if (images.length === 0) return null

  const doneCount = images.filter((i) => i.downloadStatus === 'done').length

  return (
    <div className="animate-fade-in max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-200">生成的图片</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            共 {images.length} 张 · 尺寸 {theme?.imageSize || '1:1'} · 点击图片下载
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStep('copy')}
            className="text-xs text-gray-500 hover:text-accent transition-colors"
          >
            ← 返回调整
          </button>
          <Button onClick={handleDownloadAll} size="sm" variant="primary">
            全部下载 ({doneCount}/{images.length})
          </Button>
        </div>
      </div>

      {/* Image grid */}
      <div
        className={`grid gap-4 ${
          images.length <= 2
            ? 'grid-cols-2'
            : images.length <= 4
              ? 'grid-cols-2'
              : 'grid-cols-3'
        }`}
      >
        {images.map((img) => (
          <div
            key={img.id}
            className="group relative bg-surface-200 rounded-xl overflow-hidden border border-gray-700/50 hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10"
          >
            {/* Image */}
            <div className="aspect-square relative overflow-hidden">
              <img
                src={img.url}
                alt={img.prompt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />

              {/* Download overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <button
                  onClick={() => handleDownload(img)}
                  className="opacity-0 group-hover:opacity-100 transition-all duration-300 px-4 py-2 bg-accent text-white text-sm rounded-lg shadow-lg transform translate-y-2 group-hover:translate-y-0"
                >
                  {img.downloadStatus === 'downloading'
                    ? '下载中...'
                    : img.downloadStatus === 'done'
                      ? '✓ 已下载'
                      : '📥 下载图片'}
                </button>
              </div>

              {/* Download status badge */}
              {img.downloadStatus !== 'pending' && (
                <div
                  className={`absolute top-2 right-2 px-2 py-1 text-[10px] rounded-full ${
                    img.downloadStatus === 'done'
                      ? 'bg-green-500/20 text-green-400'
                      : img.downloadStatus === 'error'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-accent/20 text-accent'
                  }`}
                >
                  {img.downloadStatus === 'done' ? '✓' : img.downloadStatus === 'error' ? '✗' : '↓'}
                </div>
              )}
            </div>

            {/* Prompt */}
            <div className="p-3">
              <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{img.prompt}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-gray-600">
                  {new Date(img.createdAt).toLocaleTimeString('zh-CN')}
                </span>
                <button
                  onClick={() => handleDownload(img)}
                  className="text-[11px] text-accent hover:text-accent-hover transition-colors font-medium"
                >
                  下载
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New pipeline button */}
      <div className="mt-10 pt-6 border-t border-gray-700/50 text-center">
        <Button
          onClick={() => {
            useAppStore.getState().reset()
          }}
          variant="ghost"
        >
          🔄 开始新的生成
        </Button>
      </div>
    </div>
  )
}
