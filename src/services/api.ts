import type { ProductTheme, GeneratedCopy, GeneratedImage } from '../types'

const API_BASE = '/api'

/** 调用 DeepSeek 生成文案 */
export async function generateCopy(theme: ProductTheme): Promise<GeneratedCopy> {
  const res = await fetch(`${API_BASE}/deepseek/copy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(theme),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || '文案生成失败')
  }

  return res.json()
}

/** 调用 Seedream 生成单张图片 */
export async function generateImage(params: {
  prompt: string
  size: string
  n?: number
  watermark?: boolean
}): Promise<{ data: Array<{ url: string; b64_json?: string }> }> {
  const res = await fetch(`${API_BASE}/seedream/image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || '图片生成失败')
  }

  return res.json()
}

/** 下载图片到本地（通过 blob 避免跨域问题） */
export async function downloadImage(url: string, filename: string): Promise<void> {
  // Proxy the download through our backend to avoid CORS / 24h expiry
  const res = await fetch(url)
  const blob = await res.blob()
  const blobUrl = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(blobUrl)
}

let imageIdCounter = 0

/** 把 API 返回转为 GeneratedImage */
export function apiToGeneratedImage(
  item: { url: string; b64_json?: string },
  prompt: string
): GeneratedImage {
  return {
    id: `img-${Date.now()}-${++imageIdCounter}`,
    prompt,
    url: item.url,
    b64Json: item.b64_json,
    createdAt: Date.now(),
    downloadStatus: 'pending',
  }
}
