import type { Node, Edge } from '@xyflow/react'

/**
 * 拓扑排序（Kahn 算法）
 * 返回节点 ID 的有序列表，保证每个节点在其所有前驱节点之后
 */
export function topologicalSort(nodes: Node[], edges: Edge[]): string[] {
  const nodeIds = new Set(nodes.map((n) => n.id))
  const inDegree = new Map<string, number>()
  const adjacency = new Map<string, string[]>()

  // 初始化
  for (const id of nodeIds) {
    inDegree.set(id, 0)
    adjacency.set(id, [])
  }

  // 构建邻接表和入度
  for (const edge of edges) {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      adjacency.get(edge.source)!.push(edge.target)
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1)
    }
  }

  // Kahn 算法
  const queue: string[] = []
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id)
  }

  const sorted: string[] = []
  while (queue.length > 0) {
    const current = queue.shift()!
    sorted.push(current)
    for (const neighbor of adjacency.get(current) || []) {
      const newDeg = inDegree.get(neighbor)! - 1
      inDegree.set(neighbor, newDeg)
      if (newDeg === 0) queue.push(neighbor)
    }
  }

  // 检测环
  if (sorted.length !== nodeIds.size) {
    throw new Error('工作流存在循环依赖，请检查连线')
  }

  return sorted
}

/**
 * 检测图中是否存在环
 */
export function hasCycle(nodes: Node[], edges: Edge[]): boolean {
  try {
    topologicalSort(nodes, edges)
    return false
  } catch {
    return true
  }
}

/**
 * 查找节点的所有直接前驱（指向该节点的边的 source）
 */
export function getPredecessors(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.target === nodeId).map((e) => e.source)
}

/**
 * 查找节点的所有直接后继（从该节点出发的边的 target）
 */
export function getSuccessors(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.source === nodeId).map((e) => e.target)
}

/**
 * 查找入度为 0 的节点（没有前驱，即输入节点）
 */
export function getStartNodes(nodes: Node[], edges: Edge[]): Node[] {
  const targetIds = new Set(edges.map((e) => e.target))
  return nodes.filter((n) => !targetIds.has(n.id))
}

/**
 * 查找出度为 0 的节点（没有后继，即输出节点）
 */
export function getEndNodes(nodes: Node[], edges: Edge[]): Node[] {
  const sourceIds = new Set(edges.map((e) => e.source))
  return nodes.filter((n) => !sourceIds.has(n.id))
}

/**
 * 检测孤立节点（既无入边也无出边的节点）
 */
export function getIsolatedNodes(nodes: Node[], edges: Edge[]): Node[] {
  const connectedIds = new Set<string>()
  for (const edge of edges) {
    connectedIds.add(edge.source)
    connectedIds.add(edge.target)
  }
  return nodes.filter((n) => !connectedIds.has(n.id))
}
