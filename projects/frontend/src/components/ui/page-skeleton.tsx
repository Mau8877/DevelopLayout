import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

const FILAS = 6

/** Lo que se ve mientras llega el código de una pantalla: nunca queda congelada la anterior. */
function PageSkeleton() {
  const { t } = useTranslation('shared')
  return (
    <div data-slot="page-skeleton" role="status" aria-label={t('comun.cargando')} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="flex flex-col gap-3 rounded-md border p-3">
        {Array.from({ length: FILAS }, (_, fila) => (
          <Skeleton key={fila} className="h-5 w-full" />
        ))}
      </div>
    </div>
  )
}

export { PageSkeleton }
