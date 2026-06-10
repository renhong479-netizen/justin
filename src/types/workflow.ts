import type { Node, Edge } from '@xyflow/react'

/** 工作流定义（可序列化存储） */
export interface WorkflowDefinition {
  id: string
  name: string
  nodes: Node[]
  edges: Edge[]
  createdAt: number
  updatedAt: number
}

/** 节点端口 */
export interface Port {
  id: string
  label: string
  type: 'data' | 'control'
}

/** 节点执行输入（上游节点的输出集合） */
export type NodeInput = Record<string, unknown>

/** 节点执行输出 */
export type NodeOutput = Record<string, unknown>

/** 节点执行上下文 */
export interface ExecutionContext {
  /** nodeId → 该节点的输出 */
  results: Map<string, NodeOutput>
  /** nodeId → 该节点的错误消息 */
  errors: Map<string, string>
}
