import type { NodeDefinition } from '../types/node'
import { themeInputNode } from './nodes/themeInput.node'
import { deepseekCopyNode } from './nodes/deepseekCopy.node'
import { seedreamImageNode } from './nodes/seedreamImage.node'
import { imageGalleryNode } from './nodes/imageGallery.node'

/** 所有已注册的节点类型 */
const registry = new Map<string, NodeDefinition>()

/** 注册单个节点类型 */
export function registerNode(def: NodeDefinition): void {
  if (registry.has(def.type)) {
    console.warn(`节点类型 "${def.type}" 已存在，将被覆盖`)
  }
  registry.set(def.type, def)
}

/** 获取节点定义 */
export function getNodeDefinition(type: string): NodeDefinition | undefined {
  return registry.get(type)
}

/** 获取所有已注册节点（用于侧边栏展示） */
export function getAllNodeDefinitions(): NodeDefinition[] {
  return Array.from(registry.values())
}

/** 按分类获取节点 */
export function getNodesByCategory(category: string): NodeDefinition[] {
  return getAllNodeDefinitions().filter((n) => n.category === category)
}

// ---- 注册 v1 4 个节点 ----
registerNode(themeInputNode)
registerNode(deepseekCopyNode)
registerNode(seedreamImageNode)
registerNode(imageGalleryNode)
