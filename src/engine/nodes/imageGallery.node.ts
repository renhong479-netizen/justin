import type { NodeDefinition } from '../../types/node'
import type { GeneratedImage } from '../../types'

/**
 * 图片画廊输出节点
 *
 * 输入: 上游节点的 GeneratedImage[]
 * 输出: 原样透传图片列表（供 UI 展示和下载）
 */
export const imageGalleryNode: NodeDefinition = {
  type: 'imageGallery',
  label: '图片画廊',
  icon: '📥',
  category: 'output',
  defaultConfig: {},
  inputs: [{ id: 'images', label: '图片列表', type: 'data' }],
  outputs: [],

  async execute(input) {
    const images = input.images as GeneratedImage[] | undefined
    if (!images || images.length === 0) {
      throw new Error('没有可展示的图片，请检查上游节点')
    }
    return { images }
  },
}
