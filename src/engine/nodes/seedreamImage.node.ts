import type { NodeDefinition } from '../../types/node'
import type { GeneratedCopy, GeneratedImage } from '../../types'
import { generateImage, apiToGeneratedImage } from '../../services/api'

/**
 * Seedream 图片生成节点
 *
 * 输入: 上游节点的 GeneratedCopy（取其 imagePrompts）
 * 配置: imageCount（生成数量）、imageSize（尺寸）
 * 输出: 生成的 GeneratedImage[] 列表
 */
export const seedreamImageNode: NodeDefinition = {
  type: 'seedreamImage',
  label: 'Seedream 生图',
  icon: '🎨',
  category: 'process',
  defaultConfig: {
    imageCount: 4,
    imageSize: '1:1',
  },
  inputs: [{ id: 'copy', label: '文案数据', type: 'data' }],
  outputs: [{ id: 'images', label: '生成图片', type: 'data' }],

  async execute(input, config) {
    const copy = input.copy as GeneratedCopy | undefined
    if (!copy?.imagePrompts || copy.imagePrompts.length === 0) {
      throw new Error('文案中没有生图提示词，请检查上游节点是否正常输出')
    }

    const imageCount = (config.imageCount as number) || 4
    const imageSize = (config.imageSize as string) || '1:1'

    const promptsToUse = copy.imagePrompts.slice(0, imageCount)
    const generatedImages: GeneratedImage[] = []

    for (let i = 0; i < promptsToUse.length; i++) {
      const ip = promptsToUse[i]

      try {
        const result = await generateImage({
          prompt: ip.prompt,
          size: imageSize,
          n: 1,
          watermark: false,
        })

        if (result.data && result.data.length > 0) {
          generatedImages.push(
            ...result.data.map((item) => apiToGeneratedImage(item, ip.prompt))
          )
        }
      } catch (err) {
        console.error(`Seedream image ${i + 1} failed:`, err)
        // Continue with remaining images
      }
    }

    if (generatedImages.length === 0) {
      throw new Error('所有图片生成失败，请检查 API Key 或稍后重试')
    }

    return { images: generatedImages }
  },
}
