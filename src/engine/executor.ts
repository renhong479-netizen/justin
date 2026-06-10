import type { Node, Edge } from '@xyflow/react'
import type { NodeInput } from '../types/workflow'
import { topologicalSort, getPredecessors, getIsolatedNodes } from '../utils/graphUtils'
import { getNodeDefinition } from './nodeRegistry'
import { useExecutionStore } from '../store/executionStore'

export interface ExecutionResult {
  success: boolean
  finalResults: Record<string, unknown>
  errors: Record<string, string>
}

/**
 * 执行工作流
 *
 * 1. 图验证
 * 2. 拓扑排序
 * 3. 顺序执行每个节点
 * 4. 返回结果
 */
export async function executeWorkflow(
  nodes: Node[],
  edges: Edge[]
): Promise<ExecutionResult> {
  const store = useExecutionStore.getState()

  if (nodes.length === 0) {
    throw new Error('画布上没有节点，请先添加节点')
  }

  // ---- 1. 图验证 ----
  const isolated = getIsolatedNodes(nodes, edges)
  if (isolated.length > 0 && nodes.length > 1) {
    const names = isolated.map((n) => n.data?.label || n.type).join('、')
    console.warn(`存在孤立节点: ${names}`)
  }

  // ---- 2. 拓扑排序 ----
  let sortedIds: string[]
  try {
    sortedIds = topologicalSort(nodes, edges)
  } catch (err) {
    throw new Error(`工作流存在循环依赖，请检查连线: ${(err as Error).message}`)
  }

  // ---- 3. 初始化执行上下文 ----
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  store.startExecution(sortedIds)

  const results = new Map<string, unknown>()
  const errors = new Map<string, string>()

  // ---- 4. 顺序执行 ----
  for (let i = 0; i < sortedIds.length; i++) {
    const nodeId = sortedIds[i]
    const node = nodeMap.get(nodeId)
    if (!node) continue

    const def = getNodeDefinition(node.type!)
    if (!def) {
      errors.set(nodeId, `未知节点类型: ${node.type}`)
      store.setNodeError(nodeId, `未知节点类型: ${node.type}`)
      continue
    }

    const label = node.data?.label || def.label
    store.updateNodeStatus(nodeId, 'running')
    store.setCurrentNode(nodeId)
    store.setProgress(`正在执行: ${label} (${i + 1}/${sortedIds.length})`)

    try {
      // 收集上游节点输出
      const input: NodeInput = {}
      const predecessors = getPredecessors(nodeId, edges)
      for (const predId of predecessors) {
        if (results.has(predId)) {
          const predResult = results.get(predId) as Record<string, unknown>
          Object.assign(input, predResult)
        }
      }

      // 合并节点自身配置
      const config = (node.data?.config as Record<string, unknown>) || {}

      const output = await def.execute(input, config)
      results.set(nodeId, output)
      store.setNodeResult(nodeId, output)
      store.updateNodeStatus(nodeId, 'success')
    } catch (err) {
      const msg = err instanceof Error ? err.message : '未知错误'
      errors.set(nodeId, msg)
      store.setNodeError(nodeId, msg)
      store.updateNodeStatus(nodeId, 'error')
      // 不中断，继续执行不依赖此节点的后续节点
    }
  }

  // ---- 5. 收尾 ----
  const hadErrors = errors.size > 0
  const successCount = sortedIds.length - errors.size

  store.setCurrentNode(null)
  store.setProgress(
    hadErrors
      ? `执行完成: ${successCount}/${sortedIds.length} 成功, ${errors.size} 失败`
      : `全部完成: ${successCount} 个节点执行成功`
  )

  return {
    success: !hadErrors,
    finalResults: Object.fromEntries(results),
    errors: Object.fromEntries(errors),
  }
}
