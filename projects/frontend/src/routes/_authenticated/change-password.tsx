import { createFileRoute } from '@tanstack/react-router'
import { CambiarPasswordScreen } from '@/features/auth'

export const Route = createFileRoute('/_authenticated/change-password')({
  staticData: { breadcrumb: 'auth:cambiarPassword.titulo' },
  component: CambiarPasswordScreen,
})
