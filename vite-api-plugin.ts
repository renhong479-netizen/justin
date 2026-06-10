import type { Plugin, ViteDevServer } from 'vite'
import { readFileSync } from 'fs'
import path from 'path'

/** Load .env file manually */
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env')
  const env: Record<string, string> = {}
  try {
    const content = readFileSync(envPath, 'utf-8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq > 0) {
        env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim()
      }
    }
  } catch { /* .env not found, use process.env */ }
  return env
}

export function apiPlugin(): Plugin {
  return {
    name: 'vite-api-plugin',
    configureServer(server: ViteDevServer) {
      const env = { ...process.env, ...loadEnv() }

      // -------- DeepSeek API Proxy --------
      server.middlewares.use('/api/deepseek/copy', async (req, res, next) => {
        if (req.method !== 'POST') return next()

        const apiKey = env.DEEPSEEK_API_KEY
        if (!apiKey) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: '未配置 DEEPSEEK_API_KEY，请在 .env 文件中设置' }))
          return
        }

        // Collect body
        let body = ''
        req.on('data', (chunk: Buffer) => { body += chunk.toString() })
        req.on('end', async () => {
          try {
            const { productName, sellingPoints, targetAudience, style, extraNotes } = JSON.parse(body)

            const styleMap: Record<string, string> = {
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
              res.writeHead(response.status, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: `DeepSeek API 调用失败: ${err}` }))
              return
            }

            const data = await response.json() as any
            const content = data.choices?.[0]?.message?.content || ''

            let parsed: any
            try {
              const cleaned = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
              parsed = JSON.parse(cleaned)
            } catch {
              const match = content.match(/\{[\s\S]*\}/)
              if (match) {
                parsed = JSON.parse(match[0])
              } else {
                res.writeHead(500, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: '文案解析失败，请重试', raw: content }))
                return
              }
            }

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(parsed))
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: `服务异常: ${err.message}` }))
          }
        })
      })

      // -------- Seedream (火山引擎) API Proxy --------
      server.middlewares.use('/api/seedream/image', async (req, res, next) => {
        if (req.method !== 'POST') return next()

        const apiKey = env.VOLCENGINE_API_KEY
        if (!apiKey) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: '未配置 VOLCENGINE_API_KEY，请在 .env 文件中设置' }))
          return
        }

        let body = ''
        req.on('data', (chunk: Buffer) => { body += chunk.toString() })
        req.on('end', async () => {
          try {
            const { prompt, size, n, watermark } = JSON.parse(body)

            const sizeMap: Record<string, string> = {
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
              res.writeHead(response.status, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: `Seedream API 调用失败: ${err}` }))
              return
            }

            const data = await response.json()
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(data))
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: `服务异常: ${err.message}` }))
          }
        })
      })
    },
  }
}
