import { describe, expect, it } from 'vitest'

const rutas = import.meta.glob<string>('/src/routes/_authenticated/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('pantallas privadas', () => {
  // * `_admin.tsx` es un layout sin pantalla: no tiene título propio.
  const pantallas = Object.entries(rutas).filter(([ruta]) => !/\/_[^/]+\.tsx$/.test(ruta))

  it('encuentra las rutas', () => {
    expect(pantallas.length).toBeGreaterThanOrEqual(6)
  })

  it.each(pantallas)('%s declara su título y no monta otro layout', (_ruta, codigo) => {
    expect(codigo).toMatch(/staticData:\s*\{\s*breadcrumb:/)
    expect(codigo).not.toMatch(/LayoutPorRol|AdminLayout|UsuarioLayout/)
  })
})
