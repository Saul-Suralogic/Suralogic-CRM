import { advisors, byTenant, day, isOpen, tenants, type Appointment, type DemoData, type InventoryItem, type Lead, type Stage, type TenantId } from './model'

const names = ['Valeria Méndez','Carlos Flores','Elena Navarro','Javier Ortiz','María Cabrera','Daniel Reyes','Laura Castillo','Fernando Ríos','Diana Moreno','Andrés Vega','Patricia Núñez','Hugo Medina','Lucía Campos','Roberto Aguilar','Natalia Castro','Emilio Peña','Gabriela Soto','Iván Silva','Adriana Ruiz','Óscar Delgado','Mónica Paredes','Luis Mendoza','Clara Gallardo','Sergio Fuentes','Julia Robles','David Cortés','Rosa Espinoza','Mateo Salazar']
const industrialNames = ['Contacto Demo Norte','Contacto Demo Centro','Contacto Demo Sierra','Contacto Demo Valle','Contacto Demo Bajío','Contacto Demo Pacífico','Contacto Demo Sur','Contacto Demo Oriente']
const seedStages: Stage[] = ['new','new','contacted','visit','negotiation','new','contacted','negotiation','visit','new','contacted','won','visit','negotiation','contacted','new','won','negotiation','lost','contacted','new','visit','won','contacted','new','negotiation','lost','won']
export function createDemo(): DemoData {
  const leads: Lead[] = tenants.flatMap(tenant => {
    const members = byTenant(advisors, tenant.id)
    return (tenant.id === 'salas' ? names : industrialNames).map((name, i) => {
      const stage = seedStages[i]
      const age = [0,1,1,2,3,4,6,7,7,8,9,10,12,13,14,15,16,17,18,20,22,23,24,26,27,28,32,36][i]
      return { id: tenant.id + '-p' + (i+1), tenantId: tenant.id, name,
        email: `prospecto${i+1}@example.com`, phone: `+52 000 000 ${String(i+1).padStart(4,'0')}`,
        offer: tenant.offer, value: tenant.id === 'salas' ? [100000,120000,150000,100000,130000][i%5] : [35000,52000,80000][i%3],
        stage, source: (['Facebook','Sitio web','WhatsApp','Facebook','Referido','Directo'] as const)[i%6],
        advisorId: members[i%members.length].id, createdAt: day(-age), updatedAt: day(-Math.max(0,age-3)),
        notes: i%3 === 0 ? 'Solicitó información y disponibilidad. Dar seguimiento al interés comercial.' : ''
      }
    })
  })
  const appointments: Appointment[] = [
    { id: 'a1', tenantId: 'salas', leadId: 'salas-p4', title: 'Visita a Privadas del Arenal', date: day(), time: '10:30', done: false },
    { id: 'a2', tenantId: 'salas', leadId: 'salas-p5', title: 'Llamada de seguimiento', date: day(), time: '13:00', done: false },
    { id: 'a3', tenantId: 'salas', leadId: 'salas-p9', title: 'Presentación del desarrollo', date: day(1), time: '11:00', done: false },
    { id: 'a4', tenantId: 'salas', leadId: 'salas-p13', title: 'Recorrido con prospecto', date: day(3), time: '16:00', done: false },
    { id: 'b1', tenantId: 'industrial', leadId: 'industrial-p4', title: 'Reunión de diagnóstico', date: day(1), time: '09:00', done: false }
  ]
  const inventory: InventoryItem[] = Array.from({length: 12}, (_,i) => ({
    id: `SAL-DEMO-${String(i+1).padStart(3,'0')}`, tenantId: 'salas', name: `Lote ${String(i+1).padStart(2,'0')}`, location: 'Privadas del Arenal · Hidalgo', detail: '120 m² · 8 × 15 m', value: [100000,120000,130000][i%3],
    status: i<8?'Disponible':i<10?'Apartado':'Vendido'
  }))
  inventory.push({ id:'IND-DEMO-01', tenantId:'industrial', name:'Mantenimiento preventivo', location:'Demo Industrial', detail:'Servicio B2B', value:52000, status:'Disponible' })
  return { leads, appointments, inventory }
}

const STORAGE_KEY = 'suralogic-crm-demo-v1'
export function loadDemo(): DemoData {
  try {
    const storage = localStorage.getItem(STORAGE_KEY)
    if (storage) {
      const parsed: unknown = JSON.parse(storage)
      if (parsed && typeof parsed === 'object' && 'leads' in parsed && 'appointments' in parsed && 'inventory' in parsed &&
          Array.isArray(parsed.leads) && Array.isArray(parsed.appointments) && Array.isArray(parsed.inventory)) return parsed as DemoData
    }
  } catch { /* Browser storage can be unavailable. */ }
  return createDemo()
}
export function saveDemo(data: DemoData) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true }
  catch { return false }
}
export function upsertLead(data: DemoData, tenantId: TenantId, lead: Lead): DemoData {
  if (lead.tenantId !== tenantId || !byTenant(advisors, tenantId).some(a => a.id === lead.advisorId)) throw new Error('Prospecto o asesor de otra empresa')
  const existing = data.leads.find(row => row.id === lead.id)
  if (existing && existing.tenantId !== tenantId) throw new Error('Identificador de otra empresa')
  return { ...data, leads: [lead, ...data.leads.filter(row => row.id !== lead.id)] }
}
export function moveLead(data: DemoData, tenantId: TenantId, id: string, stage: Stage): DemoData {
  const lead = data.leads.find(row => row.tenantId === tenantId && row.id === id)
  return lead ? upsertLead(data, tenantId, { ...lead, stage, updatedAt: day() }) : data
}
export function saveAppointment(data: DemoData, tenantId: TenantId, appointment: Appointment): DemoData {
  if (appointment.tenantId !== tenantId || !data.leads.some(l => l.id === appointment.leadId && l.tenantId === tenantId)) throw new Error('Cita de otra empresa')
  if (data.appointments.some(a => a.id === appointment.id && a.tenantId !== tenantId)) throw new Error('Identificador de otra empresa')
  return { ...data, appointments: [...data.appointments.filter(a => a.id !== appointment.id), appointment] }
}
export function metrics(leads: Lead[], days = 30) {
  const period = leads.filter(l => l.createdAt >= day(-(days-1)) && l.createdAt <= day())
  const active = period.filter(l => isOpen(l.stage))
  const won = period.filter(l => l.stage === 'won')
  const closed = period.filter(l => !isOpen(l.stage))
  return { period, active: active.length, total: period.length, value: active.reduce((sum,l)=>sum+l.value,0), won: won.length,
    revenue: won.reduce((sum,l)=>sum+l.value,0), conversion: closed.length ? Math.round(won.length / closed.length * 100) : 0 }
}
export function activitySeries(leads: Lead[], days: number) {
  const count = days === 7 ? 7 : days === 30 ? 6 : 9
  const step = Math.ceil(days/count)
  return Array.from({ length: count }, (_, i) => {
    const start = day(-(days-1) + i*step)
    const end = day(Math.min(0,-(days-1)+(i+1)*step-1))
    const cohort = leads.filter(l => l.createdAt>=start && l.createdAt<=end)
    return { date:start, prospectos:cohort.length, ganados:cohort.filter(l=>l.stage==='won').length }
  })
}
