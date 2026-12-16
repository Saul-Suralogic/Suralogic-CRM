import type { DevelopmentId, Lead } from './model'

export interface Development {
  id: DevelopmentId
  name: string
  location: string
  surface: string
  details: string
  commercial: string
  photo: string
  url: string
}

/** Datos visibles en las fichas públicas, comprobados el 16/12/2026.
 * No representan un inventario de lotes ni una oferta comercial vigente. */
export const salasDevelopments: readonly Development[] = [
  {
    id: 'privadas-del-arenal',
    name: 'Privadas del Arenal',
    location: 'El Arenal, Hidalgo',
    surface: '120 m² típicos, por confirmar',
    details: '8 × 15 m por confirmar · Régimen ejidal',
    commercial: 'Enganche publicado: $25,000 MXN · Contado: consultar',
    photo: 'developments/arenal.webp',
    url: 'https://inmobiliaria-salas.suralogic.com/privadas-del-arenal.html',
  },
  {
    id: 'punta-del-cielo',
    name: 'Punta del Cielo',
    location: 'La Estanzuela, Mineral del Chico, Hidalgo',
    surface: 'Desde 300 m²',
    details: 'Entorno natural · Escritura pública sujeta a consulta de documentación',
    commercial: 'Contado y financiamiento: consultar condiciones',
    photo: 'developments/punta.webp',
    url: 'https://inmobiliaria-salas.suralogic.com/punta-del-cielo.html',
  },
]

export const developmentOf = (lead: Pick<Lead,'developmentId'|'offer'>): Development | undefined =>
  salasDevelopments.find(d=>d.id===lead.developmentId) ??
  salasDevelopments.find(d=>d.name===lead.offer)

export const acquisitionLabels = {
  contado: 'Contado',
  financiamiento: 'Financiamiento',
  ambas: 'Ambas modalidades',
} as const
