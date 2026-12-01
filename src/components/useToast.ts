import { useContext } from 'react'
import { ToastContext } from './toast-context.ts'

export const useToast = () => useContext(ToastContext)
