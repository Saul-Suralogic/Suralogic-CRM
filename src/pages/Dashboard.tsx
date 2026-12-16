import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { ArrowRight, ArrowUpRight, Check, CalendarDays, ChevronRight, PhoneCall, CheckCircle2, UsersRound, TrendingUp, Wallet, Target } from 'lucide-react'
import { type Lead, type Appointment, type Advisor, type Tenant, dateLabel, money, compactMoney, stages, day, isOpen } from '../data/model'
import { activitySeries, metrics } from '../data/repository'
import { Avatar, StageBadge, Empty } from '../components/ui'
import { AnimatedNumber, useReducedMotion } from '../components/motion'

interface Props {
  leads: Lead[]; appointments: Appointment[]; advisors: Advisor[]; tenant: Tenant
  days: number; setDays: (n: number) => void; onNavigate: (page: string) => void
  onEdit: (lead: Lead) => void; onAppointment: (appointment: Appointment) => void
}

export default function Dashboard({ leads, appointments, advisors, tenant, days, setDays, onNavigate, onEdit, onAppointment }: Props) {
  const [queue, setQueue] = useState<'new' | 'active' | 'recent'>('new')
  const m = metrics(leads, days)
  const reducedMotion = useReducedMotion()
  const counts = stages.map(stage => ({ ...stage, count: m.period.filter(l => l.stage === stage.id).length }))
  const newLeads = leads.filter(l => l.stage === 'new').sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const activeLeads = leads.filter(l => isOpen(l.stage) && l.stage !== 'new').sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
  const recent = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const list = queue === 'new' ? newLeads : queue === 'active' ? activeLeads : recent
  const due = appointments.filter(a => !a.done && a.date <= day()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const next = appointments.filter(a => !a.done && a.date > day()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const today = dateLabel(day(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const todayTotal = appointments.filter(a => a.date <= day()).length
  const completed = todayTotal - due.length
  const progress = todayTotal ? Math.round(completed / todayTotal * 100) : 0
  const nextContact = newLeads[0]
  const selectedAdvisor = nextContact ? advisors.find(a => a.id === nextContact.advisorId) : undefined
  return <div className="dashboard-home">
    <section className="desk-heading welcome-surface">
      <div className="welcome-copy"><div className="desk-date"><CalendarDays size={15}/> {today.charAt(0).toUpperCase()+today.slice(1)}</div><h1>Mesa comercial<span>.</span></h1><p>{tenant.name} <span className="middot">·</span> {nextContact ? <><strong>{newLeads.length}</strong> prospectos por contactar.</> : 'No hay contactos nuevos pendientes.'}</p></div>
      {nextContact ? <div className="quick-contact"><div className="quick-contact-icon"><PhoneCall size={21}/></div><div className="quick-contact-info"><span>Próximo primer contacto</span><strong>{nextContact.name}</strong><small>{selectedAdvisor?.name ?? 'Sin asesor'} · {dateLabel(nextContact.createdAt)}</small></div><button className="quick-contact-action" onClick={() => onEdit(nextContact)} aria-label={'Abrir seguimiento de ' + nextContact.name}><ArrowRight size={22}/></button></div> : <div className="quick-contact all-clear"><div className="quick-contact-icon"><CheckCircle2 size={24}/></div><div className="quick-contact-info"><span>Primeros contactos</span><strong>¡Al día!</strong><small>Consulta el resto de oportunidades</small></div><button className="quick-contact-action" onClick={() => { setQueue('active') }} aria-label="Ver oportunidades en proceso"><ArrowRight size={22}/></button></div>}
    </section>


    <div className="desk-grid">
      <section className="work-queue">
        <div className="desk-section-heading"><div><h2>Bandeja de seguimiento</h2><p>Prospectos de toda la cartera</p></div><button className="desk-link" onClick={() => onNavigate('leads')}>Abrir cartera <ArrowUpRight size={16}/></button></div>
        <div className="queue-tabs" aria-label="Filtro de seguimiento">
          <button aria-pressed={queue === 'new'} className={queue === 'new' ? 'selected' : ''} onClick={() => setQueue('new')}>Por contactar <span>{newLeads.length}</span></button>
          <button aria-pressed={queue === 'active'} className={queue === 'active' ? 'selected' : ''} onClick={() => setQueue('active')}>En proceso <span>{activeLeads.length}</span></button>
          <button aria-pressed={queue === 'recent'} className={queue === 'recent' ? 'selected' : ''} onClick={() => setQueue('recent')}>Recientes</button>
        </div>
        <div className="table-wrap"><table className="queue-table"><thead><tr><th>Prospecto / origen</th><th>Etapa</th><th>Valor</th><th>Asesor</th><th>{queue === 'active' ? 'Actualización' : 'Ingreso'}</th><th aria-label="Abrir registro"/></tr></thead><tbody key={queue}>
          {list.slice(0, 5).map((l, index) => {
            const advisor = advisors.find(a => a.id === l.advisorId)
            return <tr key={l.id} style={{'--row-index':index} as React.CSSProperties}><td><button className="person" onClick={() => onEdit(l)}><Avatar name={l.name} color={advisor?.color} size={36}/><span><strong>{l.name}</strong><small>{l.source} · {l.offer}</small></span></button></td><td><StageBadge stage={l.stage}/></td><td className="strong">{money(l.value)}</td><td className="advisor-cell"><span className="advisor-dot" style={{ background: advisor?.color }}/>{advisor?.name.split(' ')[0] ?? '—'}</td><td className="muted">{dateLabel(queue === 'active' ? l.updatedAt : l.createdAt)}</td><td><button className="icon-button small" onClick={() => onEdit(l)} aria-label={'Abrir ' + l.name}><ChevronRight size={18}/></button></td></tr>
          })}
        </tbody></table>{!list.length && <Empty text={queue === 'new' ? 'No hay prospectos pendientes de primer contacto.' : 'No hay registros para esta vista.'}/>}</div>
        <div className="queue-footer"><span>{Math.min(list.length, 5)} de {list.length} prospectos</span><span>{queue === 'recent' ? 'Más recientes primero' : 'Más antiguos primero'}</span></div>
      </section>

      <section className="daily-agenda">
        <div className="agenda-head"><div><h2>Agenda del día</h2><p>{dateLabel(day(), { weekday: 'long' })} · {dateLabel(day(), { month: 'long' })}</p></div><div className="agenda-day">{day().slice(-2)}</div></div>
        <div className="agenda-status"><span className="agenda-status-dot"/><strong>{due.length}</strong> {due.length === 1 ? 'actividad' : 'actividades'} por completar</div>
        <div className="agenda-progress"><div><span>Progreso de actividades hasta hoy</span><strong>{completed}/{todayTotal}</strong></div><div className="agenda-progress-track" role="progressbar" aria-label="Actividades completadas hasta hoy" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><div style={{width:progress+'%'}}/></div></div>
        <div className="daily-list">
          {due.slice(0, 3).map(a => <div className="daily-event" key={a.id}>
            <div className="event-time">{a.time}{a.date < day() && <small>{dateLabel(a.date)}</small>}</div>
            <div className="event-content"><strong>{a.title}</strong><span>{leads.find(l => l.id === a.leadId)?.name ?? 'Prospecto'}</span>{a.date < day() && <small>Fecha vencida</small>}</div>
            <button onClick={() => onAppointment({ ...a, done: true })} aria-label={'Completar ' + a.title} title="Completar actividad" className="event-check"><Check size={15}/></button>
          </div>)}
          {!due.length && <p className="agenda-empty">Estás al día con tus actividades pendientes.</p>}
        </div>
        <div className="agenda-next"><span>Próximas</span>{next.slice(0, 2).map(a => <div key={a.id}><time>{dateLabel(a.date)} · {a.time}</time><strong>{a.title}</strong></div>)}{!next.length && <p>Sin actividades futuras.</p>}</div>
        <button className="agenda-open" onClick={() => onNavigate('agenda')}>Abrir agenda completa <ArrowRight size={17}/></button>
      </section>
    </div>

    <section aria-label="Estado de cartera" className="performance-panel">
      <div className="performance-head"><h2>Tu cartera en números</h2><label className="period"><CalendarDays size={16}/><select aria-label="Periodo del dashboard" value={days} onChange={e => setDays(+e.target.value)}><option value={7}>Últimos 7 días</option><option value={30}>Últimos 30 días</option><option value={90}>Últimos 90 días</option></select></label></div>
      <div className="ledger-strip">
        <div className="ledger-metric metric-blue"><div className="metric-label"><span>Prospectos captados</span><UsersRound size={19}/></div><strong><AnimatedNumber value={m.total}/></strong><small>En el periodo</small></div>
        <div className="ledger-metric metric-purple"><div className="metric-label"><span>Oportunidades activas</span><Target size={19}/></div><strong><AnimatedNumber value={m.active}/></strong><small>En el periodo</small></div>
        <div className="ledger-metric ledger-highlight metric-green"><div className="metric-label"><span>Valor de cartera abierta</span><Wallet size={19}/></div><strong><AnimatedNumber value={m.value} format={compactMoney}/></strong><small>MXN · oportunidades del periodo</small></div>
        <div className="ledger-metric metric-amber"><div className="metric-label"><span>Oportunidades ganadas</span><TrendingUp size={19}/></div><strong><AnimatedNumber value={m.won}/> <span className="ledger-secondary">{money(m.revenue)}</span></strong><small>Valor ganado · MXN</small></div>
      </div>
    </section>

    <div className="desk-analysis">
      <section className="pipeline-overview"><div className="desk-section-heading"><div><h2>Estado del embudo</h2><p>Prospectos captados en el periodo seleccionado</p></div><button className="desk-link" onClick={() => onNavigate('pipeline')}>Ver embudo <ArrowUpRight size={16}/></button></div>
        <div className="pipeline-stripe" role="img" aria-label={counts.map(s => s.label + ': ' + s.count).join(', ')}>{counts.filter(s => s.count).map(s => <span key={s.id} style={{ flex: s.count, background: s.color }} title={s.label + ': ' + s.count}/>)}</div>
        <div className="pipeline-legend">{counts.map(s => <div key={s.id}><span><i style={{ background: s.color }}/>{s.label}</span><strong>{s.count}</strong></div>)}</div>
        <div className="closing-summary"><div><span>Tasa de cierre</span><small>Ganados / (ganados + perdidos)</small></div><strong><AnimatedNumber value={m.conversion} format={v => v + '%'}/></strong></div>
      </section>
      <section className="capture-overview"><div className="desk-section-heading"><div><h2>Ritmo de captación</h2><p>Altas de prospectos por intervalo</p></div><button className="desk-link" onClick={() => onNavigate('reports')}>Reportes <ArrowUpRight size={16}/></button></div>
        <div className="capture-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={activitySeries(leads, days).map(r => ({ ...r, label: dateLabel(r.date) }))} margin={{ left: -24, right: 3, top: 12, bottom: 1 }}><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4"/><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickMargin={8}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><Tooltip cursor={{ fill: 'var(--hover)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 3, color: 'var(--text)' }}/><Bar dataKey="prospectos" name="Prospectos" fill={tenant.accent} maxBarSize={36} radius={[5,5,1,1]} isAnimationActive={!reducedMotion} animationDuration={650}/></BarChart></ResponsiveContainer></div>
      </section>
    </div>
  </div>
}
