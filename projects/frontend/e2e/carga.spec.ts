import { expect, test, type Page } from '@playwright/test'
import { crearCuenta } from './soporte/api'
import { entorno } from './soporte/entorno'
import { iniciarSesion } from './soporte/pagina'

/** Retiene las peticiones que coinciden hasta que se llama a `soltar`. */
async function retener(page: Page, patron: RegExp) {
  let soltar!: () => void
  const abierta = new Promise<void>((resolve) => (soltar = resolve))
  await page.route(patron, async (ruta) => {
    await abierta
    await ruta.continue()
  })
  return soltar
}

const enlaceDelMenu = (page: Page, nombre: string) =>
  page.getByRole('navigation').getByRole('link', { name: nombre, exact: true })
const esqueletos = (page: Page) => page.getByRole('main').locator('[data-slot="skeleton"]')

const PANTALLAS = [
  { enlace: 'Usuarios', archivo: /users\.tsx\?tsr-split/, datos: /\/api\/v1\/users\/search/, columna: 'Correo' },
  { enlace: 'Bitácora', archivo: /audit-log\.tsx\?tsr-split/, datos: /\/api\/v1\/audit-log/, columna: 'Fecha' },
  { enlace: 'Mis sesiones', archivo: /my-sessions\.tsx\?tsr-split/, datos: /\/api\/v1\/auth\/sessions/, columna: 'Dispositivo' },
]

for (const { enlace, archivo, datos, columna } of PANTALLAS) {
  test(`al abrir «${enlace}» por primera vez se ve la pantalla al instante y los datos cargando`, async ({ page }) => {
    await iniciarSesion(page, entorno.admin)
    const soltarCodigo = await retener(page, archivo)
    const soltarDatos = await retener(page, datos)

    await enlaceDelMenu(page, enlace).click()

    // 1. Sin el código de la pantalla: ya cambió el título y hay un esqueleto.
    await expect(page.getByRole('heading', { level: 1, name: enlace })).toBeVisible()
    await expect(page.getByRole('main').getByRole('status', { name: 'Cargando...' })).toBeVisible()

    // 2. Con el código y sin los datos: la pantalla real, con las filas en esqueleto.
    soltarCodigo()
    await expect(page.getByRole('columnheader', { name: columna })).toBeVisible()
    await expect(esqueletos(page).first()).toBeVisible()

    // 3. Con los datos: no queda ningún esqueleto.
    soltarDatos()
    await expect(esqueletos(page)).toHaveCount(0)
  })
}

test('el menú y la cabecera no se vuelven a montar al cambiar de pantalla', async ({ page }) => {
  await iniciarSesion(page, await crearCuenta())
  await page.getByRole('banner').evaluate((cabecera) => cabecera.setAttribute('data-misma', 'si'))

  await enlaceDelMenu(page, 'Mis sesiones').click()
  await expect(page.getByRole('columnheader', { name: 'Dispositivo' })).toBeVisible()

  await expect(page.getByRole('banner')).toHaveAttribute('data-misma', 'si')
})

test('sin rol de administrador, su pantalla no llega a verse ni mientras carga', async ({ page }) => {
  await iniciarSesion(page, await crearCuenta())
  // * Anota cada título que aparece, aunque dure un instante.
  await page.addInitScript(() => {
    const vistos: string[] = ((window as unknown as { titulos: string[] }).titulos = [])
    new MutationObserver(() => {
      for (const titulo of document.querySelectorAll('h1, th')) vistos.push(titulo.textContent ?? '')
    }).observe(document, { subtree: true, childList: true, characterData: true })
  })

  await page.goto('/users')

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Panel' })).toBeVisible()
  const vistos = await page.evaluate(() => (window as unknown as { titulos: string[] }).titulos)
  expect(vistos).toContain('Panel')
  expect(vistos).not.toContain('Usuarios')
  expect(vistos).not.toContain('Correo')
})

test('si no se puede cargar una pantalla, se ve el error y no un esqueleto sin fin', async ({ page }) => {
  await iniciarSesion(page, await crearCuenta())
  await page.route(/my-sessions\.tsx\?tsr-split/, (ruta) => ruta.abort())

  await enlaceDelMenu(page, 'Mis sesiones').click()

  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('status', { name: 'Cargando...' })).toHaveCount(0)
})
