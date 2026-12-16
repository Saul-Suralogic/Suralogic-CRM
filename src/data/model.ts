export type TenantId = 'salas' | 'industrial'
export type DevelopmentId = 'privadas-del-arenal' | 'punta-del-cielo'
export type AcquisitionMode = 'contado' | 'financiamiento' | 'ambas'
export type Stage = 'new' | 'contacted' | 'visit' | 'negotiation' | 'won' | 'lost'
export type Source = 'Facebook' | 'Sitio web' | 'WhatsApp' | 'Referido' | 'Directo'
export interface Tenant {
  id: TenantId; name: string; initials: string; industry: string; accent: string; accentDark: string
  offer: string; category: string; description: string
}
export interface Advisor { id: string; tenantId: TenantId; name: string; role: string; color: string }
export interface Lead {
  id: string; tenantId: TenantId; name: string; email: string; phone: string
  offer: string; developmentId?: DevelopmentId; acquisition?: AcquisitionMode; value: number; stage: Stage; source: Source; advisorId: string
  createdAt: string; updatedAt: string; notes: string
}
export interface Appointment {
  id: string; tenantId: TenantId; leadId: string; title: string; date: string; time: string; done: boolean
}
export type InventoryStatus = 'Disponible' | 'Apartado' | 'Vendido'
export interface InventoryItem {
  id: string; tenantId: TenantId; developmentId?: DevelopmentId; name: string; location: string; detail: string; value: number; status: InventoryStatus
}
export interface DemoData { leads: Lead[]; appointments: Appointment[]; inventory: InventoryItem[] }
export const stages = [
  { id: 'new', label: 'Nuevo', color: '#6481de' },
  { id: 'contacted', label: 'Contactado', color: '#8a65d1' },
  { id: 'visit', label: 'Visita / reunión', color: '#dc9a36' },
  { id: 'negotiation', label: 'Negociación', color: '#15998e' },
  { id: 'won', label: 'Ganado', color: '#3b9d6b' },
  { id: 'lost', label: 'Perdido', color: '#87929d' },
] as const satisfies readonly { id: Stage; label: string; color: string }[]
export const sources: Source[] = ['Facebook', 'Sitio web', 'WhatsApp', 'Referido', 'Directo']
export const tenants: Tenant[] = [
  { id: 'salas', name: 'Grupo Salas', initials: 'GS', industry: 'Inmobiliaria', accent: '#15866e', accentDark: '#0e6e59', offer: 'Privadas del Arenal', category: 'Terrenos', description: 'Gestión de prospectos y lotes inmobiliarios' },
  { id: 'industrial', name: 'Empresa Demo Industrial', initials: 'DI', industry: 'Servicios industriales', accent: '#537ac2', accentDark: '#395c9f', offer: 'Servicios de mantenimiento', category: 'Servicios', description: 'Ejemplo independiente de gestión de oportunidades B2B' },
]
export const advisors: Advisor[] = [
  { id: 'salas-a1', tenantId: 'salas', name: 'Andrea Martínez', role: 'Asesora comercial', color: '#d5a77c' },
  { id: 'salas-a2', tenantId: 'salas', name: 'Miguel Torres', role: 'Asesor comercial', color: '#7997ca' },
  { id: 'salas-a3', tenantId: 'salas', name: 'Sofía Ramírez', role: 'Coordinadora comercial', color: '#9d82c7' },
  { id: 'salas-a4', tenantId: 'salas', name: 'Diego Vargas', role: 'Asesor comercial', color: '#63a18f' },
  { id: 'industrial-a1', tenantId: 'industrial', name: 'Paula Herrera', role: 'Ejecutiva comercial', color: '#9d82c7' },
  { id: 'industrial-a2', tenantId: 'industrial', name: 'Ricardo Luna', role: 'Asesor comercial', color: '#63a18f' },
]
export const money = (amount: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(amount)
export const compactMoney = (amount: number) => amount >= 1_000_000 ? `$${(amount / 1_000_000).toFixed(2)} M` : amount >= 1000 ? `$${(amount / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })} mil` : money(amount)
export const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join('')
export function day(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
export const dateLabel = (value: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('es-MX', opts).format(new Date(value.slice(0,10)+'T12:00:00'))
export const isOpen = (stage: Stage) => stage !== 'won' && stage !== 'lost'
export const byTenant = <T extends { tenantId: TenantId }>(rows: T[], tenantId: TenantId): T[] => rows.filter(row => row.tenantId === tenantId)
export const stageOf = (id: Stage) => stages.find(stage => stage.id === id)!
