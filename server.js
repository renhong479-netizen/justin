import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '50mb' }))

// -------- DeepSeek API Proxy --------
app.post('/api/deepseek/copy', async (req, res) => {
  const { productName, sellingPoints, targetAudience, style, extraNotes } = req.body

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: '未配置 DEEPSEEK_API_KEY，请在 .env 文件中设置' })
  }

  const styleMap = {
    minimal: '简约高级',
    luxury: '轻奢质感',
    fresh: '清新自然',
    warm: '温暖治愈',
    tech: '科技潮流',
  }

  const systemPrompt = `你是一位资深的电商营销文案专家，擅长为产品撰写小红书风格的爆款宣传文案。
你需要根据用户提供的产品信息，生成一套完整的宣传文案，包括：
1. 吸引眼球的主标题
2. 补充说明的副标题
3. 3-5个核心卖点
4. 一段有感染力的宣传正文（适合小红书风格，带emoji）
5. 用于AI图片生成的提示词描述（中文，描述画面构图、光线、氛围、配色等细节）

请严格按照JSON格式返回，不要加markdown代码块标记。`

  const userPrompt = `请为以下产品生成小红书风格的宣传文案和AI生图提示词：

产品名称：${productName}
核心卖点：${sellingPoints}
目标人群：${targetAudience}
风格偏好：${styleMap[style] || '简约高级'}
${extraNotes ? `补充说明：${extraNotes}` : ''}

请返回如下JSON结构（直接返回JSON，不要包含\`\`\`json标记）：
{
  "headline": "主标题",
  "subheadline": "副标题",
  "sellingPoints": ["卖点1", "卖点2", "卖点3"],
  "bodyText": "宣传正文",
  "imagePrompts": [
    {
      "prompt": "中文生图提示词1，描述画面细节、光线、构图、配色",
      "style": "画面风格",
      "composition": "构图说明"
    }
  ]
}`

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.8,
        max_tokens: 4096,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('DeepSeek API error:', err)
      return res.status(response.status).json({ error: `DeepSeek API 调用失败: ${err}` })
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || ''

    // Parse JSON from response (handle potential markdown wrapping)
    let parsed
    try {
      const cleaned = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
      parsed = JSON.parse(cleaned)
    } catch {
      // Try to extract JSON between braces
      const match = content.match(/\{[\s\S]*\}/)
      if (match) {
        parsed = JSON.parse(match[0])
      } else {
        return res.status(500).json({ error: '文案解析失败，请重试', raw: content })
      }
    }

    res.json(parsed)
  } catch (err) {
    console.error('DeepSeek proxy error:', err)
    res.status(500).json({ error: `服务异常: ${err.message}` })
  }
})

// -------- Seedream (火山引擎) API Proxy --------
app.post('/api/seedream/image', async (req, res) => {
  const { prompt, size, n, watermark } = req.body

  const apiKey = process.env.VOLCENGINE_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: '未配置 VOLCENGINE_API_KEY，请在 .env 文件中设置' })
  }

  // Map size shorthand to pixel dimensions
  const sizeMap = {
    '1:1': '2048x2048',
    '3:4': '1728x2304',
    '9:16': '1440x2560',
    '16:9': '2560x1440',
  }

  const payload = {
    model: 'doubao-seedream-5-0-260128',
    prompt,
    size: sizeMap[size] || '2048x2048',
    n: n || 1,
    watermark: watermark !== undefined ? watermark : true,
    response_format: 'url',
  }

  try {
    const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('Seedream API error:', err)
      return res.status(response.status).json({ error: `Seedream API 调用失败: ${err}` })
    }

    const data = await response.json()
    res.json(data)
  } catch (err) {
    console.error('Seedream proxy error:', err)
    res.status(500).json({ error: `服务异常: ${err.message}` })
  }
})

// -------- Serve static files in production --------
const distPath = path.join(__dirname, 'dist')
app.use(express.static(distPath))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next()
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next()
  })
})

app.listen(PORT, () => {
  console.log(`\n  🎨 AI 电商图生成器 已启动`)
  console.log(`  📍 http://localhost:${PORT}`)
  console.log(`  ════════════════════════════════\n`)
})
