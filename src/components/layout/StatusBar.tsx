import { useWorkflowStore } from '../../store/workflowStore'
import { useExecutionStore } from '../../store/executionStore'

export default function StatusBar() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const edges = useWorkflowStore((s) => s.edges)

  const isRunning = useExecutionStore((s) => s.isRunning)
  const progress = useExecutionStore((s) => s.progress)

  const successCount = Object.values(
    useExecutionStore((s) => s.nodeStatuses)
  ).filter((v) => v === 'success').length

  const totalCount = Object.keys(
    useExecutionStore((s) => s.nodeStatuses)
  ).length

  return (
    <footer className="shrink-0 bg-surface-200 border-t border-gray-700/50 px-4 py-1.5">
      <div className="flex items-center justify-between max-w-full">
        {/* Left: status */}
        <div className="flex items-center gap-3">
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning ? 'bg-accent animate-pulse' : 'bg-green-400/60'
            }`}
          />
          <span className="text-[10px] text-gray-400">
            {progress || '就绪'}
          </span>
        </div>

        {/* Right: stats */}
        <div className="flex items-center gap-4 text-[10px] text-gray-500">
          <span>
            节点: <span className="text-gray-300">{nodes.length}</span>
          </span>
          <span>
            连线: <span className="text-gray-300">{edges.length}</span>
          </span>
          {totalCount > 0 && (
            <span>
              进度:{' '}
              <span className="text-accent">
                {successCount}/{totalCount}
              </span>
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
