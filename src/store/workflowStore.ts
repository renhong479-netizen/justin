import { create } from 'zustand'
import type { Node, Edge } from '@xyflow/react'
import type { WorkflowDefinition } from '../types/workflow'

const STORAGE_KEY = 'workflow-editor-state'
const WORKFLOW_LIST_KEY = 'workflow-list'

interface WorkflowState {
  // ---- Workflow metadata ----
  currentWorkflowId: string | null
  workflowName: string

  // ---- React Flow state ----
  nodes: Node[]
  edges: Edge[]
  selectedNodeId: string | null

  // ---- Actions ----
  setNodes: (nodes: Node[]) => void
  setEdges: (edges: Edge[]) => void
  addNode: (node: Node) => void
  removeNode: (id: string) => void
  updateNodeData: (id: string, data: Record<string, unknown>) => void
  setSelectedNode: (id: string | null) => void
  setWorkflowName: (name: string) => void

  // ---- Persistence ----
  saveWorkflow: () => void
  loadWorkflow: (id: string) => boolean
  loadLatestWorkflow: () => boolean
  resetWorkflow: () => void
  getWorkflowList: () => WorkflowSummary[]
}

export interface WorkflowSummary {
  id: string
  name: string
  updatedAt: number
}

/** 生成唯一 ID */
function uid(): string {
  return `wf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/** 默认预设工作流节点 */
function createDefaultNodes(): Node[] {
  const centerX = 400
  const startY = 200
  const gapX = 280

  return [
    {
      id: uid(),
      type: 'themeInput',
      position: { x: centerX - gapX, y: startY },
      data: { label: '产品主题', config: {} },
    },
    {
      id: uid(),
      type: 'deepseekCopy',
      position: { x: centerX, y: startY },
      data: { label: 'DeepSeek 文案', config: {} },
    },
    {
      id: uid(),
      type: 'seedreamImage',
      position: { x: centerX + gapX, y: startY - 80 },
      data: { label: 'Seedream 生图', config: { imageCount: 4, imageSize: '1:1' } },
    },
    {
      id: uid(),
      type: 'imageGallery',
      position: { x: centerX + gapX * 2, y: startY },
      data: { label: '图片画廊', config: {} },
    },
  ]
}

/** 默认预设工作流连线 */
function createDefaultEdges(nodes: Node[]): Edge[] {
  const themeNode = nodes.find((n) => n.type === 'themeInput')
  const copyNode = nodes.find((n) => n.type === 'deepseekCopy')
  const imageNode = nodes.find((n) => n.type === 'seedreamImage')
  const galleryNode = nodes.find((n) => n.type === 'imageGallery')

  const edges: Edge[] = []
  if (themeNode && copyNode) {
    edges.push({
      id: `e_${themeNode.id}_${copyNode.id}`,
      source: themeNode.id,
      target: copyNode.id,
      animated: true,
    })
  }
  if (copyNode && imageNode) {
    edges.push({
      id: `e_${copyNode.id}_${imageNode.id}`,
      source: copyNode.id,
      target: imageNode.id,
      animated: true,
    })
  }
  if (imageNode && galleryNode) {
    edges.push({
      id: `e_${imageNode.id}_${galleryNode.id}`,
      source: imageNode.id,
      target: galleryNode.id,
      animated: true,
    })
  }
  return edges
}

/** 从 localStorage 读取工作流列表 */
function readWorkflowList(): WorkflowSummary[] {
  try {
    const raw = localStorage.getItem(WORKFLOW_LIST_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

/** 写入工作流列表 */
function writeWorkflowList(list: WorkflowSummary[]) {
  localStorage.setItem(WORKFLOW_LIST_KEY, JSON.stringify(list))
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  currentWorkflowId: null,
  workflowName: '我的工作流',
  nodes: [],
  edges: [],
  selectedNodeId: null,

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  addNode: (node) => set((s) => ({ nodes: [...s.nodes, node] })),

  removeNode: (id) =>
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    })),

  updateNodeData: (id, data) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
    })),

  setSelectedNode: (id) => set({ selectedNodeId: id }),
  setWorkflowName: (name) => set({ workflowName: name }),

  // ---- Persistence ----
  saveWorkflow: () => {
    const { currentWorkflowId, workflowName, nodes, edges } = get()
    const id = currentWorkflowId || uid()
    const definition: WorkflowDefinition = {
      id,
      name: workflowName,
      nodes,
      edges,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    localStorage.setItem(`${STORAGE_KEY}_${id}`, JSON.stringify(definition))

    // Update workflow list
    const list = readWorkflowList()
    const existing = list.findIndex((w) => w.id === id)
    const summary: WorkflowSummary = { id, name: workflowName, updatedAt: Date.now() }
    if (existing >= 0) {
      list[existing] = summary
    } else {
      list.push(summary)
    }
    writeWorkflowList(list)

    set({ currentWorkflowId: id })
  },

  loadWorkflow: (id) => {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_${id}`)
      if (!raw) return false
      const def: WorkflowDefinition = JSON.parse(raw)
      set({
        currentWorkflowId: def.id,
        workflowName: def.name,
        nodes: def.nodes,
        edges: def.edges,
        selectedNodeId: null,
      })
      return true
    } catch {
      return false
    }
  },

  loadLatestWorkflow: () => {
    const list = readWorkflowList()
    if (list.length === 0) {
      // No saved workflows — load default preset
      const nodes = createDefaultNodes()
      const edges = createDefaultEdges(nodes)
      set({ nodes, edges, workflowName: '电商产品图工作流' })
      return true
    }
    // Load the most recently updated
    list.sort((a, b) => b.updatedAt - a.updatedAt)
    return get().loadWorkflow(list[0].id)
  },

  resetWorkflow: () => {
    const nodes = createDefaultNodes()
    const edges = createDefaultEdges(nodes)
    set({
      currentWorkflowId: null,
      workflowName: '我的工作流',
      nodes,
      edges,
      selectedNodeId: null,
    })
  },

  getWorkflowList: () => readWorkflowList(),
}))
