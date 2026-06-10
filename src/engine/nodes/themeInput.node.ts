import type { NodeDefinition } from '../../types/node'
import type { ProductTheme } from '../../types'

/**
 * 产品主题输入节点
 *
 * 用户通过右侧配置面板输入产品信息（productName、sellingPoints 等）。
 * 执行时直接将配置作为输出（该节点不需要上游输入）。
 */
export const themeInputNode: NodeDefinition = {
  type: 'themeInput',
  label: '产品主题',
  icon: '📝',
  category: 'input',
  defaultConfig: {
    productName: '',
    sellingPoints: '',
    targetAudience: '',
    style: 'minimal',
    extraNotes: '',
    imageCount: 4,
    imageSize: '1:1',
  },
  inputs: [],
  outputs: [{ id: 'theme', label: '产品信息', type: 'data' }],

  async execute(_input, config) {
    const theme = config as unknown as ProductTheme
    // Validate required fields
    if (!theme.productName?.trim()) {
      throw new Error('请输入产品名称')
    }
    if (!theme.sellingPoints?.trim()) {
      throw new Error('请输入核心卖点')
    }
    return { theme }
  },
}
