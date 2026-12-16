import { salasDevelopments, developmentOf } from './developments'
import { advisors, byTenant, day, isOpen, tenants, type Appointment, type DemoData, type InventoryItem, type Lead, type Stage, type TenantId } from './model'

const names = ['Valeria Méndez','Carlos Flores','Elena Navarro','Javier Ortiz','María Cabrera','Daniel Reyes','Laura Castillo','Fernando Ríos','Diana Moreno','Andrés Vega','Patricia Núñez','Hugo Medina','Lucía Campos','Roberto Aguilar','Natalia Castro','Emilio Peña','Gabriela Soto','Iván Silva','Adriana Ruiz','Óscar Delgado','Mónica Paredes','Luis Mendoza','Clara Gallardo','Sergio Fuentes','Julia Robles','David Cortés','Rosa Espinoza','Mateo Salazar']
const puntaNames = ['Camila Serrano','Arturo Benítez','Renata Mejía','Eduardo Solís','Irene Ponce','Alberto Robles','Carolina Prado','Mauricio León','Valentina Ochoa','Esteban Miranda','Alicia Figueroa','Pablo Acosta']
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
        offer: tenant.offer, ...(tenant.id==='salas'?{ developmentId:'privadas-del-arenal' as const, acquisition: (['contado','financiamiento','ambas'] as const)[i%3]}:{}), value: tenant.id === 'salas' ? [100000,120000,150000,100000,130000][i%5] : [35000,52000,80000][i%3],
        stage, source: (['Facebook','Sitio web','WhatsApp','Facebook','Referido','Directo'] as const)[i%6],
        advisorId: members[i%members.length].id, createdAt: day(-age), updatedAt: day(-Math.max(0,age-3)),
        notes: i%3 === 0 ? 'Solicitó información y disponibilidad. Dar seguimiento al interés comercial.' : ''
      }
    })
  })
  // Altas completamente ficticias para mostrar el nuevo desarrollo en el CRM.
  const punta = salasDevelopments[1]
  const puntaStages: Stage[] = ['new','contacted','visit','new','negotiation','contacted','won','visit','new','lost','negotiation','won']
  const salasTeam = byTenant(advisors,'salas')
  leads.push(...puntaNames.map((name,i):Lead=>({
    id:'salas-punta-p'+(i+1),tenantId:'salas',name,
    email:'punta-demo'+(i+1)+'@example.com',phone:'+52 000 001 '+String(i+1).padStart(4,'0'),
    offer:punta.name,developmentId:punta.id,acquisition:(['contado','financiamiento','ambas'] as const)[i%3],
    value:[350000,420000,490000,390000][i%4],stage:puntaStages[i],
    source:(['Sitio web','Facebook','WhatsApp','Referido'] as const)[i%4],
    advisorId:salasTeam[i%salasTeam.length].id,createdAt:day(-[0,2,3,5,7,9,12,14,17,19,22,24][i]),updatedAt:day(-[0,1,2,3,4,6,9,10,14,15,19,21][i]),
    notes:['Ejemplo: busca terreno para cabaña. Solicita información de escritura y servicios.','Ejemplo: quiere conocer las alternativas de contado y financiamiento.','Ejemplo: solicitó programar visita al desarrollo.'][i%3]
  })))
  const appointments: Appointment[] = [
    { id: 'a1', tenantId: 'salas', leadId: 'salas-p4', title: 'Visita a Privadas del Arenal', date: day(), time: '10:30', done: false },
    { id: 'a2', tenantId: 'salas', leadId: 'salas-p5', title: 'Llamada de seguimiento', date: day(), time: '13:00', done: false },
    { id: 'a3', tenantId: 'salas', leadId: 'salas-p9', title: 'Presentación del desarrollo', date: day(1), time: '11:00', done: false },
    { id: 'a4', tenantId: 'salas', leadId: 'salas-p13', title: 'Recorrido con prospecto', date: day(3), time: '16:00', done: false },
    { id: 'punta-a1', tenantId: 'salas', leadId: 'salas-punta-p3', title: 'Visita a Punta del Cielo', date: day(), time: '16:30', done: false },
    { id: 'punta-a2', tenantId: 'salas', leadId: 'salas-punta-p5', title: 'Consulta de condiciones · Punta del Cielo', date: day(1), time: '12:30', done: false },
    { id: 'punta-a3', tenantId: 'salas', leadId: 'salas-punta-p8', title: 'Recorrido en La Estanzuela', date: day(4), time: '10:00', done: false },
    { id: 'b1', tenantId: 'industrial', leadId: 'industrial-p4', title: 'Reunión de diagnóstico', date: day(1), time: '09:00', done: false }
  ]
  const inventory: InventoryItem[] = Array.from({length: 12}, (_,i) => ({
    id: `SAL-DEMO-${String(i+1).padStart(3,'0')}`, tenantId: 'salas', developmentId:'privadas-del-arenal', name: `Lote demo ${String(i+1).padStart(2,'0')}`, location: 'El Arenal, Hidalgo', detail: '120 m² · 8 × 15 m (ejemplo)', value: [100000,120000,130000][i%3],
    status: i<8?'Disponible':i<10?'Apartado':'Vendido'
  }))
  inventory.push(...Array.from({length:8},(_,i):InventoryItem=>({
    id:'SAL-DEMO-PDC-'+String(i+1).padStart(3,'0'),tenantId:'salas',developmentId:punta.id,
    name:'Lote demo '+String(i+1).padStart(2,'0'),location:punta.location,
    detail:[300,350,400,450][i%4]+' m² (ejemplo)',value:[350000,420000,490000,390000][i%4],
    status:i<5?'Disponible':i<7?'Apartado':'Vendido'
  })))
  inventory.push({ id:'IND-DEMO-01', tenantId:'industrial', name:'Mantenimiento preventivo', location:'Demo Industrial', detail:'Servicio B2B', value:52000, status:'Disponible' })
  return { leads, appointments, inventory }
}

const STORAGE_KEY = 'suralogic-crm-demo-v2'
const LEGACY_STORAGE_KEY = 'suralogic-crm-demo-v1'

/** Conserva datos y cambios anteriores. Sólo añade el escenario nuevo de Punta. */
export function migrateDemo(previous: DemoData): DemoData {
  const seed = createDemo()
  const appendMissing = <T extends {id:string}>(current:T[], added:T[]) =>
    [...current,...added.filter(row=>!current.some(old=>old.id===row.id))]
  const leads = previous.leads.map(l=>{
    const development = l.tenantId==='salas'?developmentOf(l):undefined
    return development&&!l.developmentId?{...l,developmentId:development.id}:l
  })
  const inventory = previous.inventory.map(i=>i.tenantId==='salas'&&!i.developmentId&&i.id.startsWith('SAL-DEMO-')&&!i.id.startsWith('SAL-DEMO-PDC-')?{...i,developmentId:'privadas-del-arenal' as const}:i)
  return {
    leads:appendMissing(leads,seed.leads.filter(l=>l.developmentId==='punta-del-cielo')),
    appointments:appendMissing(previous.appointments,seed.appointments.filter(a=>a.id.startsWith('punta-a'))),
    inventory:appendMissing(inventory,seed.inventory.filter(i=>i.developmentId==='punta-del-cielo'))
  }
}

function parseDemo(raw:string|null):DemoData|undefined {
  if (!raw) return
  const parsed:unknown=JSON.parse(raw)
  if(parsed&&typeof parsed==='object'&&'leads' in parsed&&'appointments' in parsed&&'inventory' in parsed&&
     Array.isArray(parsed.leads)&&Array.isArray(parsed.appointments)&&Array.isArray(parsed.inventory)) return parsed as DemoData
}
export function loadDemo(): DemoData {
  try {
    const current = parseDemo(localStorage.getItem(STORAGE_KEY))
    if(current) return current
    const legacy = parseDemo(localStorage.getItem(LEGACY_STORAGE_KEY))
    if(legacy) return migrateDemo(legacy)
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
