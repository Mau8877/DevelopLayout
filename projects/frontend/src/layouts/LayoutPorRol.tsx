import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { UsuarioSesion } from '@/features/auth'
import { AdminLayout } from './admin'
import { UsuarioLayout } from './usuario'

interface LayoutPorRolProps {
  usuario: UsuarioSesion
  title: string
  children: ReactNode
}

/**
 * Elige el layout según el rol. Lo monta una sola vez la ruta `_authenticated`
 * para todas las pantallas privadas. Es solo experiencia de usuario: la
 * autorización es del backend.
 */
export function LayoutPorRol({ usuario, title, children }: LayoutPorRolProps) {
  const { t } = useTranslation('shared')
  const esAdmin = usuario.roles.includes('SUPER_ADMIN')
  const Layout = esAdmin ? AdminLayout : UsuarioLayout

  return (
    <Layout title={title} user={{ nombre: usuario.email, rol: t(esAdmin ? 'rol.administrador' : 'rol.usuario') }}>
      {children}
    </Layout>
  )
}
