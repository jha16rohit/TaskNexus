import { ToastProvider } from '@/components/ToastProvider'
import { DesignSystemPreview } from './design-preview/DesignSystemPreview'

export function App() {
  return (
    <ToastProvider>
      <DesignSystemPreview />
    </ToastProvider>
  )
}
