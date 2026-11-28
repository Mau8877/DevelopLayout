import { createFileRoute, Outlet, redirect, useMatches } from '@tanstack/react-router'
import { ensureSession } from '@/features/auth'
import { LayoutPorRol } from '@/layouts'
import { traducirMensaje } from '@/shared/language'
import { queryClient } from '@/store'

// Layout "pathless" (prefijo `_`) que envuelve todas las rutas privadas.
// Ninguna ruta nueva que necesite sesión se valida a mano por su cuenta:
// se agrega como hija de este archivo (carpeta `_authenticated/`) y hereda
// este guard. Ver .claude/rules/frontend/RUTAS_NAVEGACION_FRONTEND.md.
//
// * El guard es solo UX: pregunta al backend (/auth/me) quién es el usuario y
// * redirige al login si no hay sesión. La autorización real la hace el
// * backend en cada request.
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async () => {
    const usuario = await ensureSession(queryClient)
    if (!usuario) {
      throw redirect({ to: '/login' })
    }
    // Disponible para las rutas hijas (ej. para elegir el layout por rol).
    return { usuario }
  },
  component: AuthenticatedLayout,
})

// * El layout vive acá y no en cada pantalla: así el menú y la cabecera no se
// * vuelven a montar al navegar, y el esqueleto de carga aparece dentro de ellos.
function AuthenticatedLayout() {
  const { usuario } = Route.useRouteContext()
  // El título de cada pantalla es el `staticData.breadcrumb` de su ruta.
  const titulo = useMatches({ select: (matches) => matches.at(-1)?.staticData.breadcrumb })

  return (
    <LayoutPorRol title={traducirMensaje(titulo) ?? ''} usuario={usuario}>
      <Outlet />
    </LayoutPorRol>
  )
}
