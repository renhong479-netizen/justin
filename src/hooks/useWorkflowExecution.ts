import { useCallback } from 'react'
import { useWorkflowStore } from '../store/workflowStore'
import { useExecutionStore } from '../store/executionStore'
import { executeWorkflow } from '../engine/executor'

/**
 * Hook: 执行当前画布上的工作流
 */
export function useWorkflowExecution() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const edges = useWorkflowStore((s) => s.edges)
  const isRunning = useExecutionStore((s) => s.isRunning)
  const progress = useExecutionStore((s) => s.progress)
  const nodeStatuses = useExecutionStore((s) => s.nodeStatuses)
  const nodeResults = useExecutionStore((s) => s.nodeResults)
  const nodeErrors = useExecutionStore((s) => s.nodeErrors)
  const resetExecution = useExecutionStore((s) => s.resetExecution)

  const run = useCallback(async () => {
    if (isRunning) return
    resetExecution()
    try {
      await executeWorkflow(nodes, edges)
    } catch (err) {
      const msg = err instanceof Error ? err.message : '未知错误'
      useExecutionStore.getState().setProgress(`执行失败: ${msg}`)
      throw err
    }
  }, [nodes, edges, isRunning, resetExecution])

  const stop = useCallback(() => {
    // 目前不支持中断，只能重置
    useExecutionStore.getState().stopExecution()
  }, [])

  return {
    run,
    stop,
    isRunning,
    progress,
    nodeStatuses,
    nodeResults,
    nodeErrors,
  }
}
