import { describe, expect, it } from 'vitest'
import { byTenant, day } from '../src/data/model'
import { activitySeries, createDemo, metrics, migrateDemo, moveLead, saveAppointment, upsertLead } from '../src/data/repository'

describe('CRM demo repository', () => {
  it('keeps tenant data separate', () => {
    const data = createDemo()
    expect(byTenant(data.leads,'salas')).toHaveLength(40)
    expect(byTenant(data.leads,'industrial')).toHaveLength(8)
    expect(byTenant(data.inventory,'industrial')).toHaveLength(1)
  })
  it('includes both developments with fictional inventory and consistent lead references', () => {
    const data=createDemo()
    expect(data.leads.filter(l=>l.developmentId==='privadas-del-arenal')).toHaveLength(28)
    expect(data.leads.filter(l=>l.developmentId==='punta-del-cielo')).toHaveLength(12)
    expect(data.inventory.filter(i=>i.developmentId==='privadas-del-arenal')).toHaveLength(12)
    expect(data.inventory.filter(i=>i.developmentId==='punta-del-cielo')).toHaveLength(8)
    expect(data.appointments.every(a=>data.leads.some(l=>l.id===a.leadId&&l.tenantId===a.tenantId))).toBe(true)
  })
  it('migrates legacy state without replacing modifications or duplicating the new scenario', () => {
    const fresh=createDemo()
    const legacy={leads:fresh.leads.filter(l=>l.developmentId!=='punta-del-cielo').map(l=>({...l,developmentId:undefined})),inventory:fresh.inventory.filter(i=>i.developmentId!=='punta-del-cielo').map(i=>({...i,developmentId:undefined})),appointments:fresh.appointments.filter(a=>!a.id.startsWith('punta-a'))}
    legacy.leads[0].notes='Edited note'
    legacy.inventory[0].status='Apartado'
    legacy.appointments[0].done=true
    const migrated=migrateDemo(legacy)
    expect(migrated.leads[0].notes).toBe('Edited note')
    expect(migrated.inventory[0].status).toBe('Apartado')
    expect(migrated.appointments[0].done).toBe(true)
    expect(byTenant(migrated.leads,'industrial')).toEqual(byTenant(legacy.leads,'industrial'))
    expect(migrated.leads).toHaveLength(48)
    expect(migrated.inventory).toHaveLength(21)
    expect(migrateDemo(migrated)).toEqual(migrated)
  })
  it('blocks cross-tenant leads and advisor assignment', () => {
    const data = createDemo()
    const lead = data.leads[0]
    expect(()=>upsertLead(data,'industrial',lead)).toThrow()
    expect(()=>upsertLead(data,'salas',{...lead, advisorId:'industrial-a1'})).toThrow()
    expect(moveLead(data,'industrial',lead.id,'won')).toBe(data)
  })
  it('changes stage immutably and recalculates metrics', () => {
    const data = createDemo()
    const lead = data.leads[0]
    const before = metrics(byTenant(data.leads,'salas'))
    const next = moveLead(data,'salas',lead.id,'won')
    expect(data.leads[0].stage).toBe('new')
    expect(metrics(byTenant(next.leads,'salas')).won).toBe(before.won+1)
    expect(metrics(byTenant(next.leads,'salas')).value).toBe(before.value-lead.value)
  })
  it('rejects appointments for another tenant', () => {
    const data = createDemo()
    expect(()=>saveAppointment(data,'industrial',{...data.appointments[0],tenantId:'industrial'})).toThrow()
  })
  it('matches chart and period totals', () => {
    const leads = byTenant(createDemo().leads,'salas')
    for(const days of [7,30,90]) expect(activitySeries(leads,days).reduce((n,s)=>n+s.prospectos,0)).toBe(metrics(leads,days).total)
    expect(leads[0].createdAt).toBe(day())
  })
})
