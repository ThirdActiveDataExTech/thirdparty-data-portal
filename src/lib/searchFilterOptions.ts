import { mockStore } from '@/services/mockStore'

export const SOURCE_TYPE_OPTIONS = [
  { value: 'structured-data', label: 'structured-data' },
  { value: 'news', label: 'news' },
  { value: 'video', label: 'video' },
  { value: 'blog', label: 'blog' },
] as const

export function getPublisherOptions(): string[] {
  return [...new Set(mockStore.getAll().map((d) => d.publisher))].sort()
}
