/** 产品主题输入 */
export interface ProductTheme {
  /** 产品名称/类别，如"护手霜" */
  productName: string
  /** 核心卖点 */
  sellingPoints: string
  /** 目标人群 */
  targetAudience: string
  /** 风格偏好 */
  style: 'minimal' | 'luxury' | 'fresh' | 'warm' | 'tech'
  /** 补充说明 */
  extraNotes?: string
  /** 生成的图片数量 */
  imageCount: number
  /** 图片尺寸偏好 */
  imageSize: '1:1' | '3:4' | '9:16' | '16:9'
}

/** DeepSeek 生成的文案 */
export interface GeneratedCopy {
  /** 主标题 */
  headline: string
  /** 副标题 */
  subheadline: string
  /** 卖点列表 */
  sellingPoints: string[]
  /** 宣传文案正文 */
  bodyText: string
  /** 图片生成提示词列表 */
  imagePrompts: ImagePrompt[]
}

/** 单条图片生成提示词 */
export interface ImagePrompt {
  /** 中文描述 */
  prompt: string
  /** 英文翻译/补充（可选，Seedream 对英文响应也较好） */
  promptEn?: string
  /** 图片风格 */
  style: string
  /** 构图建议 */
  composition: string
}

/** 生成的图片结果 */
export interface GeneratedImage {
  id: string
  /** 原始提示词 */
  prompt: string
  /** 图片 URL（24h 有效） */
  url: string
  /** base64 数据 */
  b64Json?: string
  /** 生成时间 */
  createdAt: number
  /** 下载状态 */
  downloadStatus: 'pending' | 'downloading' | 'done' | 'error'
}

/** 流水线步骤 */
export type PipelineStep = 'theme' | 'copy' | 'generate' | 'gallery'

/** 流水线状态 */
export interface PipelineState {
  currentStep: PipelineStep
  /** Step 1: 主题 */
  theme: ProductTheme | null
  /** Step 2: 生成的文案 */
  copy: GeneratedCopy | null
  /** Step 3-4: 生成的图片 */
  images: GeneratedImage[]
  /** 是否正在生成文案 */
  isCopyLoading: boolean
  /** 是否正在生成图片 */
  isImageLoading: boolean
  /** 错误消息 */
  error: string | null
  /** 文案生成进度文本 */
  copyStatus: string
  /** 图片生成进度文本 */
  imageStatus: string
}

/** 流水线操作 */
export interface PipelineActions {
  setStep: (step: PipelineStep) => void
  setTheme: (theme: ProductTheme) => void
  setCopy: (copy: GeneratedCopy) => void
  setImages: (images: GeneratedImage[]) => void
  addImage: (image: GeneratedImage) => void
  updateImageStatus: (id: string, status: GeneratedImage['downloadStatus']) => void
  setIsCopyLoading: (loading: boolean) => void
  setIsImageLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setCopyStatus: (status: string) => void
  setImageStatus: (status: string) => void
  reset: () => void
}
