import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { getNodeDefinition } from '../../engine/nodeRegistry'
import { useWorkflowStore } from '../../store/workflowStore'
import { useExecutionStore } from '../../store/executionStore'
import type { NodeExecutionStatus } from '../../types/node'

type BaseNodeData = {
  label: string
  icon?: string
  config?: Record<string, unknown>
  preview?: string
  [key: string]: unknown
}

function BaseNodeComponent({ id, data, selected }: NodeProps) {
  const nodeData = data as BaseNodeData | undefined
  const nodeType = (nodeData as any)?.type as string | undefined
  const def = nodeType ? getNodeDefinition(nodeType) : undefined
  const label = nodeData?.label ?? def?.label ?? nodeType ?? ''
  const icon = def?.icon ?? '📦'

  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId)
  const status: NodeExecutionStatus =
    useExecutionStore((s) => s.nodeStatuses[id]) || 'idle'
  const errorMsg = useExecutionStore((s) => s.nodeErrors[id])

  const isSelected = selected || selectedNodeId === id

  const statusRing: Record<NodeExecutionStatus, string> = {
    idle: 'border-gray-600/50',
    running: 'border-accent animate-pulse-glow',
    success: 'border-green-400/60',
    error: 'border-red-400/60',
  }

  return (
    <div
      className={`
        group relative min-w-[180px] rounded-xl border-2 transition-all duration-200
        ${statusRing[status]}
        ${isSelected ? 'bg-surface-100 border-accent shadow-lg shadow-accent/20' : 'bg-surface-200 hover:border-gray-500/60'}
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-gray-700/30">
        <span className="text-base">{icon}</span>
        <span className="text-xs font-medium text-gray-200 truncate max-w-[120px]">
          {label}
        </span>

        {/* Status indicator */}
        {status !== 'idle' && (
          <span
            className={`ml-auto w-2 h-2 rounded-full shrink-0 ${
              status === 'running'
                ? 'bg-accent animate-pulse'
                : status === 'success'
                  ? 'bg-green-400'
                  : 'bg-red-400'
            }`}
          />
        )}
      </div>

      {/* Error message */}
      {errorMsg && (
        <div className="px-3.5 py-1.5 text-[10px] text-red-400 bg-red-400/5 border-b border-red-400/10">
          {errorMsg}
        </div>
      )}

      {/* Handles */}
      {(def?.inputs.length ?? 0) > 0 && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !bg-surface-300 !border-2 !border-gray-500 !-left-1.5 hover:!border-accent transition-colors"
        />
      )}

      {(def?.outputs.length ?? 0) > 0 && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !bg-accent !border-2 !border-accent/30 !-right-1.5 hover:!border-accent transition-colors"
        />
      )}

      {/* Preview content (execution results) */}
      {status === 'success' && nodeData?.preview && (
        <div className="px-3.5 py-2 text-[10px] text-gray-400">
          {nodeData.preview}
        </div>
      )}
    </div>
  )
}

export default memo(BaseNodeComponent)
