/**
 * Vercel Serverless Function — DeepSeek 文案生成 API
 * 对应端点: POST /api/deepseek/copy
 *
 * ⚠️ Vercel Hobby 计划超时限制 10 秒，DeepSeek 通常在 3-5 秒内返回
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

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: '未配置 DEEPSEEK_API_KEY' })
  }

  try {
    const { productName, sellingPoints, targetAudience, style, extraNotes } = req.body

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
      const match = content.match(/\{[\s\S]*\}/)
      if (match) {
        parsed = JSON.parse(match[0])
      } else {
        return res.status(500).json({ error: '文案解析失败，请重试', raw: content })
      }
    }

    return res.status(200).json(parsed)
  } catch (err) {
    return res.status(500).json({ error: `服务异常: ${err.message}` })
  }
}
