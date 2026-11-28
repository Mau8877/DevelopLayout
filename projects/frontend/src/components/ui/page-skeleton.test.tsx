import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PageSkeleton } from './page-skeleton'

describe('PageSkeleton', () => {
  it('anuncia que está cargando y dibuja bloques de esqueleto', () => {
    const { container } = render(<PageSkeleton />)

    expect(screen.getByRole('status', { name: 'Cargando...' })).toBeInTheDocument()
    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(3)
  })
})
