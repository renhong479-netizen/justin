/**
 * Vercel Serverless Function — Seedream 图片生成 API
 * 对应端点: POST /api/seedream/image
 *
 * ⚠️ Vercel Hobby 计划超时限制 10 秒
 * Seedream 5.0 Lite 通常在 5-8 秒内返回单张图片，正常可用
 */

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: '仅支持 POST 请求' })
  }

  const apiKey = process.env.VOLCENGINE_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: '未配置 VOLCENGINE_API_KEY' })
  }

  try {
    const { prompt, size, n, watermark } = req.body

    const sizeMap = {
      '1:1': '2048x2048',
      '3:4': '1728x2304',
      '9:16': '1440x2560',
      '16:9': '2560x1440',
    }

    const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'doubao-seedream-5-0-260128',
        prompt,
        size: sizeMap[size] || '2048x2048',
        n: n || 1,
        watermark: watermark !== undefined ? watermark : true,
        response_format: 'url',
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return res.status(response.status).json({ error: `Seedream API 调用失败: ${err}` })
    }

    const data = await response.json()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: `服务异常: ${err.message}` })
  }
}
