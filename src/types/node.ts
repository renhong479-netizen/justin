import type { Port, NodeInput, NodeOutput } from './workflow'

/** 节点分类 */
export type NodeCategory = 'input' | 'process' | 'output'

/** 节点定义（注册到 nodeRegistry） */
export interface NodeDefinition {
  /** 唯一类型标识（对应 React Flow 的 node.type） */
  type: string
  /** 显示标签 */
  label: string
  /** emoji 图标 */
  icon: string
  /** 分类 */
  category: NodeCategory
  /** 默认配置 */
  defaultConfig: Record<string, unknown>
  /** 输入端口 */
  inputs: Port[]
  /** 输出端口 */
  outputs: Port[]
  /** 执行函数：接收上游输入 + 节点配置，返回输出 */
  execute: (input: NodeInput, config: Record<string, unknown>) => Promise<NodeOutput>
}

/** 节点执行状态 */
export type NodeExecutionStatus = 'idle' | 'running' | 'success' | 'error'

/** 节点运行时快照 */
export interface NodeRuntime {
  nodeId: string
  status: NodeExecutionStatus
  input: NodeInput | null
  output: NodeOutput | null
  error: string | null
  startedAt: number | null
  finishedAt: number | null
}
