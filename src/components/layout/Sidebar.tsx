import { useDragToCanvas } from '../../hooks/useDragToCanvas'
import { getAllNodeDefinitions } from '../../engine/nodeRegistry'
import type { NodeCategory } from '../../types/node'

const CATEGORIES: { key: NodeCategory; label: string; icon: string }[] = [
  { key: 'input', label: '输入', icon: '📥' },
  { key: 'process', label: '处理', icon: '⚙️' },
  { key: 'output', label: '输出', icon: '📤' },
]

export default function Sidebar() {
  const { onDragStart } = useDragToCanvas()
  const allNodes = getAllNodeDefinitions()

  return (
    <aside className="shrink-0 w-[200px] bg-surface-200 border-r border-gray-700/50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-700/50">
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
          节点库
        </span>
      </div>

      {/* Node list by category */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {CATEGORIES.map((cat) => {
          const nodes = allNodes.filter((n) => n.category === cat.key)
          if (nodes.length === 0) return null

          return (
            <div key={cat.key}>
              <div className="flex items-center gap-1.5 mb-2 text-[10px] text-gray-500 uppercase tracking-wider">
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </div>
              <div className="space-y-1">
                {nodes.map((node) => (
                  <div
                    key={node.type}
                    draggable
                    onDragStart={(e) => onDragStart(e, node.type, node.label, node.icon)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-100 border border-gray-700/40 hover:border-accent/50 hover:bg-surface-100/80 cursor-grab active:cursor-grabbing transition-all group"
                  >
                    <span className="text-sm">{node.icon}</span>
                    <span className="text-xs text-gray-300 group-hover:text-gray-200 truncate">
                      {node.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Tip */}
      <div className="px-3 py-2 border-t border-gray-700/50">
        <p className="text-[10px] text-gray-600 leading-relaxed">
          拖拽节点到画布或双击添加
        </p>
      </div>
    </aside>
  )
}
