import { create } from 'zustand'
import type {
  PipelineState,
  PipelineActions,
  ProductTheme,
  GeneratedCopy,
  GeneratedImage,
  PipelineStep,
} from '../types'

const initialState: PipelineState = {
  currentStep: 'theme',
  theme: null,
  copy: null,
  images: [],
  isCopyLoading: false,
  isImageLoading: false,
  error: null,
  copyStatus: '',
  imageStatus: '',
}

export const useAppStore = create<PipelineState & PipelineActions>((set) => ({
  ...initialState,

  setStep: (step: PipelineStep) => set({ currentStep: step }),

  setTheme: (theme: ProductTheme) =>
    set({ theme, error: null, currentStep: 'copy' }),

  setCopy: (copy: GeneratedCopy) =>
    set({ copy, error: null, isCopyLoading: false, copyStatus: '' }),

  setImages: (images: GeneratedImage[]) =>
    set({
      images,
      error: null,
      isImageLoading: false,
      imageStatus: '',
      currentStep: 'gallery',
    }),

  addImage: (image: GeneratedImage) =>
    set((state) => ({ images: [...state.images, image] })),

  updateImageStatus: (id, status) =>
    set((state) => ({
      images: state.images.map((img) =>
        img.id === id ? { ...img, downloadStatus: status } : img
      ),
    })),

  setIsCopyLoading: (loading: boolean) =>
    set({ isCopyLoading: loading, error: loading ? null : undefined } as never),

  setIsImageLoading: (loading: boolean) =>
    set({ isImageLoading: loading, error: loading ? null : undefined } as never),

  setError: (error: string | null) =>
    set({ error, isCopyLoading: false, isImageLoading: false }),

  setCopyStatus: (copyStatus: string) => set({ copyStatus }),
  setImageStatus: (imageStatus: string) => set({ imageStatus }),

  reset: () => set(initialState),
}))
