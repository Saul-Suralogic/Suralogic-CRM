import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { UsersRound, Target, Wallet, CheckCircle2, CalendarDays, ArrowUpRight, Clock3 } from 'lucide-react'
import { type Lead, type Appointment, type Advisor, type Tenant, dateLabel, money, compactMoney, stages, day } from '../data/model'
import { activitySeries, metrics } from '../data/repository'
import { Avatar, Section, StageBadge, TextButton, Empty } from '../components/ui'

interface Props { leads:Lead[]; appointments:Appointment[]; advisors:Advisor[]; tenant:Tenant; days:number; setDays:(n:number)=>void; onNavigate:(page:string)=>void; onEdit:(lead:Lead)=>void }
export default function Dashboard({leads,appointments,advisors,tenant,days,setDays,onNavigate,onEdit}:Props) {
  const m = metrics(leads,days)
  const upcoming = appointments.filter(a=>!a.done&&a.date>=day()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
  const kpis = [
    {label:'Prospectos captados',value:m.total,detail:'Registrados en el periodo',icon:UsersRound,color:'blue'},
    {label:'Oportunidades activas',value:m.active,detail:'En seguimiento comercial',icon:Target,color:'purple'},
    {label:'Valor del pipeline',value:compactMoney(m.value),detail:'Potencial abierto · MXN',icon:Wallet,color:'green'},
    {label:'Ventas ganadas',value:m.won,detail:`${money(m.revenue)} · MXN`,icon:CheckCircle2,color:'orange'}
  ]
  const recent=[...leads].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,5)
  return <>
    <div className="page-heading"><div><div className="eyebrow">GESTIÓN COMERCIAL</div><h1>Resumen comercial</h1><p>Monitorea el desempeño y las oportunidades de {tenant.name}.</p></div><label className="period"><CalendarDays size={17}/><select aria-label="Periodo del dashboard" value={days} onChange={e=>setDays(+e.target.value)}><option value={7}>Últimos 7 días</option><option value={30}>Últimos 30 días</option><option value={90}>Últimos 90 días</option></select></label></div>
    <div className="kpi-grid">{kpis.map(({label,value,detail,icon:Icon,color})=><div className="kpi" key={label}><div className="kpi-header"><span>{label}</span><div className={`kpi-icon ${color}`}><Icon size={20} strokeWidth={1.9}/></div></div><div className="kpi-value">{value}</div><span className="kpi-detail">{detail}</span></div>)}</div>
    <div className="dashboard-grid">
      <Section title="Actividad comercial" subtitle="Captación y oportunidades ganadas por fecha de alta" className="chart-panel" action={<div className="chart-legend"><span><i/>Prospectos</span><span><i/>Ganados</span></div>}>
        <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activitySeries(leads,days).map(r=>({...r,label:dateLabel(r.date)}))} margin={{left:-18,right:12,top:10,bottom:0}}><defs><linearGradient id="areaProspects" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={tenant.accent} stopOpacity={.23}/><stop offset="100%" stopColor={tenant.accent} stopOpacity={.015}/></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4"/><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill:'var(--muted)',fontSize:11}} tickMargin={12}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill:'var(--muted)',fontSize:11}}/><Tooltip contentStyle={{background:'var(--surface)',border:'1px solid var(--line)',borderRadius:10,color:'var(--text)'}}/><Area type="monotone" dataKey="prospectos" name="Prospectos" stroke={tenant.accent} fill="url(#areaProspects)" strokeWidth={2.4}/><Area type="monotone" dataKey="ganados" name="Ganados" stroke="#8ca1ce" strokeWidth={2} fill="transparent" strokeDasharray="5 4"/></AreaChart></ResponsiveContainer></div>
      </Section>
      <Section title="Embudo comercial" subtitle="Distribución de prospectos del periodo" action={<button className="icon-button" aria-label="Abrir embudo comercial" onClick={()=>onNavigate('pipeline')}><ArrowUpRight size={19}/></button>}>
        <div className="funnel">{stages.map(stage=>{const count=m.period.filter(l=>l.stage===stage.id).length;return <div key={stage.id} className="funnel-row"><div><span><i style={{background:stage.color}}/>{stage.label}</span><strong>{count}</strong></div><div className="track"><div style={{width:`${m.total?count/m.total*100:0}%`,background:stage.color}}/></div></div>})}</div>
        <div className="conversion"><div><span>Tasa de cierre</span><small>Ganados / cerrados</small></div><strong>{m.conversion}%</strong></div>
      </Section>
    </div>
    <div className="dashboard-grid lower-grid">
      <Section title="Prospectos recientes" subtitle="Últimos registros de la empresa" action={<TextButton onClick={()=>onNavigate('leads')}>Ver todos</TextButton>}>
        <div className="table-wrap"><table className="compact-table"><thead><tr><th>Prospecto</th><th>Etapa</th><th>Asesor</th><th>Ingreso</th></tr></thead><tbody>{recent.map(l=><tr key={l.id}><td><button className="person" onClick={()=>onEdit(l)}><Avatar name={l.name} color={advisors.find(a=>a.id===l.advisorId)?.color}/><span><strong>{l.name}</strong><small>{l.source}</small></span></button></td><td><StageBadge stage={l.stage}/></td><td>{advisors.find(a=>a.id===l.advisorId)?.name.split(' ')[0]??'—'}</td><td>{dateLabel(l.createdAt)}</td></tr>)}</tbody></table>{!recent.length&&<Empty/>}</div>
      </Section>
      <Section title="Próximas actividades" subtitle="Agenda de seguimiento de tu equipo" action={<TextButton onClick={()=>onNavigate('agenda')}>Ver agenda</TextButton>}>
        <div className="activity-list">{upcoming.slice(0,4).map(a=><div className="activity" key={a.id}><div className="activity-date"><strong>{a.date.slice(-2)}</strong><span>{dateLabel(a.date,{month:'short'})}</span></div><div><strong>{a.title}</strong><span>{leads.find(l=>l.id===a.leadId)?.name??'Prospecto'}</span><small><Clock3 size={12}/>{a.time}{a.date===day()?' · Hoy':''}</small></div></div>)}{!upcoming.length&&<Empty text="No hay actividades próximas."/>}</div>
      </Section>
    </div>
  </>
}
