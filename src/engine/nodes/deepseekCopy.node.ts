import type { NodeDefinition } from '../../types/node'
import type { ProductTheme, GeneratedCopy } from '../../types'
import { generateCopy } from '../../services/api'

/**
 * DeepSeek 文案生成节点
 *
 * 输入: 上游节点的 ProductTheme
 * 输出: AI 生成的 GeneratedCopy（标题、卖点、正文、生图提示词）
 */
export const deepseekCopyNode: NodeDefinition = {
  type: 'deepseekCopy',
  label: 'DeepSeek 文案',
  icon: '✨',
  category: 'process',
  defaultConfig: {},
  inputs: [{ id: 'theme', label: '产品信息', type: 'data' }],
  outputs: [{ id: 'copy', label: '生成文案', type: 'data' }],

  async execute(input) {
    const theme = input.theme as ProductTheme | undefined
    if (!theme) {
      throw new Error('未接收到产品信息，请检查上游节点连接')
    }

    const copy: GeneratedCopy = await generateCopy(theme)
    return { copy }
  },
}
