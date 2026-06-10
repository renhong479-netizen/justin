import { create } from 'zustand'
import type { NodeExecutionStatus } from '../types/node'

interface ExecutionState {
  isRunning: boolean
  currentNodeId: string | null

  /** nodeId → status */
  nodeStatuses: Record<string, NodeExecutionStatus>
  /** nodeId → output data */
  nodeResults: Record<string, unknown>
  /** nodeId → error message */
  nodeErrors: Record<string, string>

  /** 用户可读的进度文本 */
  progress: string

  // ---- Actions ----
  startExecution: (nodeIds: string[]) => void
  updateNodeStatus: (nodeId: string, status: NodeExecutionStatus) => void
  setNodeResult: (nodeId: string, result: unknown) => void
  setNodeError: (nodeId: string, error: string) => void
  setProgress: (text: string) => void
  setCurrentNode: (nodeId: string | null) => void
  stopExecution: () => void
  resetExecution: () => void
}

export const useExecutionStore = create<ExecutionState>((set) => ({
  isRunning: false,
  currentNodeId: null,
  nodeStatuses: {},
  nodeResults: {},
  nodeErrors: {},
  progress: '',

  startExecution: (nodeIds) =>
    set({
      isRunning: true,
      currentNodeId: null,
      nodeStatuses: Object.fromEntries(nodeIds.map((id) => [id, 'idle' as NodeExecutionStatus])),
      nodeResults: {},
      nodeErrors: {},
      progress: '准备执行...',
    }),

  updateNodeStatus: (nodeId, status) =>
    set((s) => ({
      nodeStatuses: { ...s.nodeStatuses, [nodeId]: status },
      currentNodeId: status === 'running' ? nodeId : s.currentNodeId,
    })),

  setNodeResult: (nodeId, result) =>
    set((s) => ({
      nodeResults: { ...s.nodeResults, [nodeId]: result },
    })),

  setNodeError: (nodeId, error) =>
    set((s) => ({
      nodeErrors: { ...s.nodeErrors, [nodeId]: error },
    })),

  setProgress: (text) => set({ progress: text }),
  setCurrentNode: (nodeId) => set({ currentNodeId: nodeId }),

  stopExecution: () =>
    set({
      isRunning: false,
      currentNodeId: null,
      progress: '已停止',
    }),

  resetExecution: () =>
    set({
      isRunning: false,
      currentNodeId: null,
      nodeStatuses: {},
      nodeResults: {},
      nodeErrors: {},
      progress: '',
    }),
}))
