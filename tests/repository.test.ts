import { describe, expect, it } from 'vitest'
import { byTenant, day } from '../src/data/model'
import { activitySeries, createDemo, metrics, moveLead, saveAppointment, upsertLead } from '../src/data/repository'

describe('CRM demo repository', () => {
  it('keeps tenant data separate', () => {
    const data = createDemo()
    expect(byTenant(data.leads,'salas')).toHaveLength(28)
    expect(byTenant(data.leads,'industrial')).toHaveLength(8)
    expect(byTenant(data.inventory,'industrial')).toHaveLength(1)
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
