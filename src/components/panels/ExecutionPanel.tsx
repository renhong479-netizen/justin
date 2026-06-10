import { useExecutionStore } from '../../store/executionStore'
import { useWorkflowStore } from '../../store/workflowStore'
import { downloadImage } from '../../services/api'
import Button from '../shared/Button'

export function ExecutionResults() {
  const nodeResults = useExecutionStore((s) => s.nodeResults)
  const nodeStatuses = useExecutionStore((s) => s.nodeStatuses)
  const nodeErrors = useExecutionStore((s) => s.nodeErrors)

  // Find gallery node results (images array)
  const galleryEntries = Object.entries(nodeResults).filter(([nodeId]) => {
    const status = nodeStatuses[nodeId]
    return status === 'success'
  })

  const allImages: Array<{ url: string; prompt: string; id: string }> = []
  for (const [, result] of galleryEntries) {
    const r = result as Record<string, unknown>
    if (Array.isArray(r.images)) {
      for (const img of r.images) {
        if (img?.url) {
          allImages.push({
            url: img.url as string,
            prompt: (img.prompt as string) || '',
            id: (img.id as string) || '',
          })
        }
      }
    }
  }

  if (allImages.length === 0) {
    // Check if there are errors
    const errorNodes = Object.entries(nodeErrors).filter(([, msg]) => msg)
    if (errorNodes.length > 0) {
      return (
        <div className="mt-4 p-4 bg-red-400/5 border border-red-400/20 rounded-xl">
          <h4 className="text-sm font-medium text-red-400 mb-2">执行出错</h4>
          {errorNodes.map(([nodeId, msg]) => (
            <p key={nodeId} className="text-xs text-red-300/70">
              {msg}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const handleDownload = async (img: { url: string; prompt: string }) => {
    const safeName = img.prompt.slice(0, 30).replace(/[^a-zA-Z0-9一-鿿]/g, '_')
    await downloadImage(img.url, `${safeName}.png`)
  }

  return (
    <div className="mt-6 animate-fade-in">
      <h4 className="text-sm font-medium text-gray-300 mb-3">
        执行结果 · {allImages.length} 张图片
      </h4>
      <div className="grid grid-cols-3 gap-3">
        {allImages.map((img, i) => (
          <div
            key={img.id || i}
            className="group relative bg-surface-100 rounded-lg overflow-hidden border border-gray-700/50 hover:border-accent/50 transition-all"
          >
            <img
              src={img.url}
              alt={img.prompt}
              className="w-full aspect-square object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
              <button
                onClick={() => handleDownload(img)}
                className="opacity-0 group-hover:opacity-100 px-3 py-1.5 bg-accent text-white text-xs rounded-lg transition-all"
              >
                📥 下载
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
