import { useState, useEffect } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import WorkflowCanvas from './components/canvas/WorkflowCanvas'
import StatusBar from './components/layout/StatusBar'
import NodeConfigPanel from './components/panels/NodeConfigPanel'
import { ExecutionResults } from './components/panels/ExecutionPanel'

import ThemeInput from './components/pipeline/ThemeInput'
import CopyGenerator from './components/pipeline/CopyGenerator'
import ImageGenerator from './components/pipeline/ImageGenerator'
import ImageGallery from './components/pipeline/ImageGallery'

import { useAppStore } from './store/appStore'
import { useWorkflowStore } from './store/workflowStore'

type AppMode = 'quick' | 'editor'

export default function App() {
  const [mode, setMode] = useState<AppMode>('quick')
  const currentStep = useAppStore((s) => s.currentStep)
  const loadLatestWorkflow = useWorkflowStore((s) => s.loadLatestWorkflow)

  // Load saved workflow on first enter to editor mode
  useEffect(() => {
    if (mode === 'editor') {
      loadLatestWorkflow()
    }
  }, [mode, loadLatestWorkflow])

  // ---- Quick mode: current pipeline ----
  const renderQuickMode = () => {
    switch (currentStep) {
      case 'theme':
        return <ThemeInput />
      case 'copy':
        return <CopyGenerator />
      case 'generate':
        return <ImageGenerator />
      case 'gallery':
        return <ImageGallery />
      default:
        return <ThemeInput />
    }
  }

  // ---- Editor mode: React Flow canvas ----
  const renderEditorMode = () => (
    <ReactFlowProvider>
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <WorkflowCanvas />
        <NodeConfigPanel />
      </div>
      <StatusBar />
      {/* Execution results overlay at bottom */}
      <div className="absolute bottom-10 left-[216px] right-[296px] pointer-events-none">
        <div className="pointer-events-auto max-h-[30vh] overflow-y-auto px-4">
          <ExecutionResults />
        </div>
      </div>
    </ReactFlowProvider>
  )

  return (
    <div className="flex flex-col h-screen bg-surface-300 relative">
      <Header mode={mode} onModeChange={setMode} />

      {mode === 'quick' ? (
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-6 py-8">{renderQuickMode()}</div>
        </main>
      ) : (
        renderEditorMode()
      )}

      {/* Footer (quick mode only, editor has its own status bar) */}
      {mode === 'quick' && (
        <footer className="shrink-0 bg-surface-200 border-t border-gray-700/50 px-6 py-2.5">
          <div className="flex items-center justify-center gap-4 text-[10px] text-gray-600">
            <span>DeepSeek 文案生成</span>
            <span className="text-gray-700">|</span>
            <span>即梦 Seedream 图片生成</span>
            <span className="text-gray-700">|</span>
            <span>所有图片 AI 生成，仅供学习参考</span>
          </div>
        </footer>
      )}
    </div>
  )
}
