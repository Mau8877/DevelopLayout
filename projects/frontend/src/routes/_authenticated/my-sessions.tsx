import { createFileRoute } from '@tanstack/react-router'
import { MisSesionesScreen } from '@/features/auth'

export const Route = createFileRoute('/_authenticated/my-sessions')({
  staticData: { breadcrumb: 'shared:navegacion.misSesiones' },
  component: MisSesionesScreen,
})
