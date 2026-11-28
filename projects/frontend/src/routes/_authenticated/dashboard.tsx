import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

// * Pantalla mínima: su contenido lo reemplaza la primera feature real detrás del login.
export const Route = createFileRoute('/_authenticated/dashboard')({
  staticData: { breadcrumb: 'shared:navegacion.panel' },
  component: PanelPage,
})

function PanelPage() {
  const { t } = useTranslation('shared')

  return <p className="text-muted-foreground">{t('panel.vacio')}</p>
}
