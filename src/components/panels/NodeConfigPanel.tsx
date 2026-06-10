import { useWorkflowStore } from '../../store/workflowStore'
import { getNodeDefinition } from '../../engine/nodeRegistry'

/**
 * 右侧节点配置面板
 * 选中画布上的节点后显示，根据节点类型渲染不同的配置表单
 */
export default function NodeConfigPanel() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId)
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode)
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)

  if (!selectedNodeId) return null

  const node = nodes.find((n) => n.id === selectedNodeId)
  if (!node) return null

  const def = getNodeDefinition(node.type!)
  if (!def) return null

  const config = (node.data?.config as Record<string, unknown>) || {}

  const handleConfigChange = (key: string, value: unknown) => {
    updateNodeData(selectedNodeId, {
      config: { ...config, [key]: value },
    })
  }

  const handleLabelChange = (label: string) => {
    updateNodeData(selectedNodeId, { label })
  }

  return (
    <aside className="shrink-0 w-[280px] bg-surface-200 border-l border-gray-700/50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700/50">
        <div className="flex items-center gap-2">
          <span className="text-sm">{def.icon}</span>
          <span className="text-xs font-medium text-gray-300">{def.label}</span>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="text-gray-500 hover:text-gray-300 transition-colors text-sm"
        >
          ✕
        </button>
      </div>

      {/* Config form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Node label */}
        <div>
          <label className="block text-[10px] font-medium text-gray-500 mb-1">
            节点名称
          </label>
          <input
            type="text"
            value={(node.data?.label as string) || ''}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Type-specific config */}
        {node.type === 'themeInput' && <ThemeInputConfig config={config} onChange={handleConfigChange} />}
        {node.type === 'seedreamImage' && <SeedreamConfig config={config} onChange={handleConfigChange} />}
        {node.type === 'deepseekCopy' && <DeepseekConfig />}
        {node.type === 'imageGallery' && <GalleryConfig />}
      </div>
    </aside>
  )
}

/* ---- Per-node config components ---- */

function ThemeInputConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
}) {
  return (
    <>
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          产品名称 <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={(config.productName as string) || ''}
          onChange={(e) => onChange('productName', e.target.value)}
          placeholder="例如：护手霜"
          className="w-full px-3 py-2 text-xs bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent transition-colors"
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          核心卖点 <span className="text-red-400">*</span>
        </label>
        <textarea
          value={(config.sellingPoints as string) || ''}
          onChange={(e) => onChange('sellingPoints', e.target.value)}
          placeholder="深层滋润、持久保湿..."
          rows={3}
          className="w-full px-3 py-2 text-xs bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent transition-colors resize-none"
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          目标人群
        </label>
        <input
          type="text"
          value={(config.targetAudience as string) || ''}
          onChange={(e) => onChange('targetAudience', e.target.value)}
          placeholder="25-35岁都市白领女性"
          className="w-full px-3 py-2 text-xs bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent transition-colors"
        />
      </div>

      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          视觉风格
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { v: 'minimal', l: '◻️ 简约高级' },
            { v: 'luxury', l: '💎 轻奢质感' },
            { v: 'fresh', l: '🌿 清新自然' },
            { v: 'warm', l: '☀️ 温暖治愈' },
            { v: 'tech', l: '🚀 科技潮流' },
          ].map((s) => (
            <button
              key={s.v}
              onClick={() => onChange('style', s.v)}
              className={`text-[10px] px-2 py-1.5 rounded-md border transition-all text-left ${
                (config.style as string) === s.v
                  ? 'bg-accent/10 border-accent/50 text-accent'
                  : 'bg-surface-100 border-transparent text-gray-400 hover:border-gray-600/50'
              }`}
            >
              {s.l}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          补充说明
        </label>
        <input
          type="text"
          value={(config.extraNotes as string) || ''}
          onChange={(e) => onChange('extraNotes', e.target.value)}
          placeholder="色调、氛围等..."
          className="w-full px-3 py-2 text-xs bg-surface-100 border border-gray-700/50 rounded-lg text-gray-200 placeholder-gray-600 outline-none focus:border-accent transition-colors"
        />
      </div>
    </>
  )
}

function SeedreamConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
}) {
  return (
    <>
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          生成数量: <span className="text-accent">{config.imageCount as number || 4}</span>
        </label>
        <input
          type="range"
          min={1}
          max={10}
          value={(config.imageCount as number) || 4}
          onChange={(e) => onChange('imageCount', Number(e.target.value))}
          className="w-full accent-accent"
        />
        <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
          <span>1</span>
          <span>10</span>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">
          图片尺寸
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { v: '1:1', l: '⬜ 1:1 方形' },
            { v: '3:4', l: '📱 3:4 竖版' },
            { v: '9:16', l: '📲 9:16 全屏' },
            { v: '16:9', l: '🖥️ 16:9 横版' },
          ].map((s) => (
            <button
              key={s.v}
              onClick={() => onChange('imageSize', s.v)}
              className={`text-[10px] px-2 py-1.5 rounded-md border transition-all text-left ${
                (config.imageSize as string) === s.v
                  ? 'bg-accent/10 border-accent/50 text-accent'
                  : 'bg-surface-100 border-transparent text-gray-400 hover:border-gray-600/50'
              }`}
            >
              {s.l}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

function DeepseekConfig() {
  return (
    <div className="text-[10px] text-gray-500 leading-relaxed">
      <p>DeepSeek 文案节点无需额外配置。</p>
      <p className="mt-1">AI 将根据上游「产品主题」节点自动生成文案。</p>
    </div>
  )
}

function GalleryConfig() {
  return (
    <div className="text-[10px] text-gray-500 leading-relaxed">
      <p>图片画廊展示上游「Seedream 生图」节点的结果。</p>
      <p className="mt-1">执行后点击图片即可下载。</p>
    </div>
  )
}
