import { createFileRoute, redirect } from '@tanstack/react-router'

// * Layout pathless de las rutas de administrador: solo el guard, que es UX
// * (cada endpoint lo autoriza el backend). El layout lo pone `_authenticated`.
export const Route = createFileRoute('/_authenticated/_admin')({
  beforeLoad: ({ context }) => {
    if (!context.usuario.roles.includes('SUPER_ADMIN')) {
      throw redirect({ to: '/dashboard' })
    }
  },
})
