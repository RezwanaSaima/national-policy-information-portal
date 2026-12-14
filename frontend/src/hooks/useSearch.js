import { useMutation } from '@tanstack/react-query'
import { search } from '../services/chatService.js'

export function useSearch() {
  return useMutation({ mutationFn: search })
}
