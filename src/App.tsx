import { useState, useEffect } from 'react'
import { LayoutDashboard, UsersRound, ContactRound, Columns3, CalendarDays, Map, ChartNoAxesCombined, Settings2, ChevronDown, PanelLeftClose, PanelLeftOpen, Bell, Sun, Moon, Plus, Search, Building2, Menu, X, CheckCircle2, Activity } from 'lucide-react'
import { advisors, byTenant, day, tenants, type Lead, type Appointment, type InventoryItem, type Stage, type TenantId } from './data/model'
import { createDemo, loadDemo, moveLead, saveAppointment, saveDemo, upsertLead } from './data/repository'
import { Avatar } from './components/ui'
import Dashboard from './pages/Dashboard'
import Leads, { LeadForm } from './pages/Leads'
import { Team, Agenda, Inventory, Reports, Settings } from './pages/Operations'
const groups = [
  { label:'ESPACIO DE TRABAJO',items:[{id:'dashboard',label:'Resumen',icon:LayoutDashboard},{id:'leads',label:'Prospectos',icon:UsersRound},{id:'pipeline',label:'Embudo comercial',icon:Columns3},{id:'clients',label:'Clientes',icon:ContactRound},{id:'agenda',label:'Agenda',icon:CalendarDays}]},
  { label:'GESTIÓN',items:[{id:'team',label:'Asesores',icon:Building2},{id:'inventory',label:'Inventario',icon:Map},{id:'reports',label:'Reportes',icon:ChartNoAxesCombined},{id:'settings',label:'Configuración',icon:Settings2}]},
]
const allPages=groups.flatMap(g=>g.items)
const validPage=()=>{const id=window.location.hash.replace('#','');return allPages.some(p=>p.id===id)?id:'dashboard'}
export default function App(){
  const [data,setData]=useState(loadDemo)
  const [tenantId,setTenantId]=useState<TenantId>('salas')
  const [page,setPage]=useState(validPage)
  const [days,setDays]=useState(30)
  const [dark,setDark]=useState(()=>{try{return localStorage.getItem('crm-theme')==='dark'}catch{return false}})
  const [compact,setCompact]=useState(false),[mobile,setMobile]=useState(false)
  const [companies,setCompanies]=useState(false),[notifications,setNotifications]=useState(false)
  const [edit,setEdit]=useState<Lead|null|undefined>(undefined)
  const [query,setQuery]=useState('')
  const [toast,setToast]=useState('')
  const [storageOk,setStorageOk]=useState(true)
  const tenant=tenants.find(t=>t.id===tenantId)!
  const leads=byTenant(data.leads,tenantId), appointments=byTenant(data.appointments,tenantId), inventory=byTenant(data.inventory,tenantId), team=byTenant(advisors,tenantId)
  useEffect(()=>{setStorageOk(saveDemo(data))},[data])
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('crm-theme',dark?'dark':'light')}catch{/* optional preference */}},[dark])
  useEffect(()=>{const handle=()=>{setPage(validPage());setQuery('')}; window.addEventListener('hashchange',handle);return()=>window.removeEventListener('hashchange',handle)},[])
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),3300);return()=>clearTimeout(id)},[toast])
  function nav(id:string){setPage(id);window.history.replaceState(null,'','#'+id);setQuery('');setMobile(false);setNotifications(false)}
  function switchCompany(id:TenantId){setTenantId(id);setCompanies(false);setEdit(undefined);setQuery('');setNotifications(false);nav('dashboard')}
  function onSave(lead:Lead){setData(d=>upsertLead(d,tenantId,lead));setEdit(undefined);setToast(edit?'Prospecto actualizado':'Prospecto registrado')}
  function onMove(id:string,stage:Stage){setData(d=>moveLead(d,tenantId,id,stage));setToast('Etapa actualizada')}
  function onAppointment(appointment:Appointment){setData(d=>saveAppointment(d,tenantId,appointment));setToast('Actividad actualizada')}
  function onInventory(item:InventoryItem){setData(d=>({...d,inventory:d.inventory.map(i=>i.id===item.id&&i.tenantId===tenantId?item:i)}));setToast('Disponibilidad de demo actualizada')}
  const pending=appointments.filter(a=>!a.done&&a.date>=day()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
  const pageName=allPages.find(p=>p.id===page)?.label??'Resumen'
  return <div className={`app ${compact?'collapsed':''}`} style={{'--accent':tenant.accent,'--accent-dark':tenant.accentDark} as React.CSSProperties}>
    {mobile&&<button className="mobile-scrim" aria-label="Cerrar menú" onClick={()=>setMobile(false)}/>}
    <aside className={`sidebar ${mobile?'mobile-open':''}`}>
      <div className="brand"><span className="brand-mark"><Activity size={24} strokeWidth={2.6}/></span><div className="brand-word"><strong>SURALOGIC<span>.</span></strong><small>CRM</small></div><button className="sidebar-toggle" title={compact?'Expandir menú':'Contraer menú'} aria-label={compact?'Expandir menú':'Contraer menú'} onClick={()=>setCompact(!compact)}>{compact?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button></div>
      <div className="tenant-wrap"><button className="tenant-select" aria-expanded={companies} onClick={()=>setCompanies(!companies)}><span className="company-logo">{tenant.initials}</span><span className="tenant-name"><strong>{tenant.name}</strong><small>{tenant.industry}</small></span><ChevronDown className="tenant-chevron" size={16}/></button>{companies&&<div className="company-menu"><span>Seleccionar empresa</span>{tenants.map(t=><button key={t.id} onClick={()=>switchCompany(t.id)}><span className="company-logo" style={{background:t.accent}}>{t.initials}</span><span>{t.name}</span>{tenantId===t.id&&<CheckCircle2 size={16}/>}</button>)}</div>}</div>
      <nav aria-label="Menú principal">{groups.map(g=><div className="nav-group" key={g.label}><div className="nav-label">{g.label}</div>{g.items.map(({id,label,icon:Icon})=><button key={id} title={label} aria-current={page===id?'page':undefined} className={page===id?'active':''} onClick={()=>nav(id)}><Icon size={19} strokeWidth={1.8}/><span>{label}</span>{id==='leads'&&<small>{leads.length}</small>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="demo-info"><span className="demo-dot"/><div><strong>Entorno de prueba</strong><small>Datos ficticios · sin conexión</small></div></div><div className="sidebar-footer"><span>Suralogic CRM</span><small>v0.1.0</small></div></div>
    </aside>
    <div className="workspace"><header className="topbar"><div className="breadcrumb"><button className="icon-button mobile-menu" aria-label="Abrir menú" onClick={()=>setMobile(true)}><Menu size={23}/></button><span>Espacio comercial</span><span className="slash">/</span><strong>{pageName}</strong></div><div className="top-actions"><label className="global-search"><Search size={17}/><input placeholder="Buscar prospecto" aria-label="Buscar prospecto global" value={page==='leads'?query:''} onChange={e=>{setPage('leads');window.history.replaceState(null,'','#leads');setQuery(e.target.value)}}/></label><button className="icon-button" aria-label={dark?'Activar modo claro':'Activar modo oscuro'} onClick={()=>setDark(!dark)}>{dark?<Sun size={20}/>:<Moon size={19}/>}</button><div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notificaciones" aria-expanded={notifications} onClick={()=>setNotifications(!notifications)}><Bell size={20}/>{pending.length>0&&<i/>}</button>{notifications&&<div className="notification-pop"><header><strong>Próximas actividades</strong><button className="icon-button small" aria-label="Cerrar notificaciones" onClick={()=>setNotifications(false)}><X size={16}/></button></header>{pending.slice(0,4).map(a=><button key={a.id} onClick={()=>nav('agenda')}><CalendarDays size={17}/><span><strong>{a.title}</strong><small>{a.date} · {a.time}</small></span></button>)}{!pending.length&&<p>No hay actividades pendientes.</p>}</div>}</div><div className="user-info"><Avatar name="Admin Demo" color="#3c977e" size={37}/><div><strong>Admin Demo</strong><small>Administrador</small></div></div><button className="primary-button top-new" onClick={()=>setEdit(null)}><Plus size={18}/><span>Prospecto</span></button></div></header>
      <main className="main-content" key={tenantId}>{!storageOk&&<div className="warning-banner">El almacenamiento local no está disponible. Los cambios se perderán al recargar.</div>}
        {page==='dashboard'&&<Dashboard leads={leads} appointments={appointments} advisors={team} tenant={tenant} days={days} setDays={setDays} onNavigate={nav} onEdit={setEdit}/>}
        {['leads','pipeline','clients'].includes(page)&&<Leads key={page+tenantId} leads={leads} advisors={team} onEdit={setEdit} onNew={()=>setEdit(null)} onMove={onMove} onNavigate={nav} query={query} setQuery={setQuery} clients={page==='clients'} board={page==='pipeline'}/>}
        {page==='team'&&<Team advisors={team} leads={leads}/>}
        {page==='agenda'&&<Agenda appointments={appointments} leads={leads} onSave={onAppointment} tenant={tenant}/>}
        {page==='inventory'&&<Inventory items={inventory} tenant={tenant} onUpdate={onInventory}/>}
        {page==='reports'&&<Reports tenant={tenant} leads={leads} advisors={team}/>}
        {page==='settings'&&<Settings tenant={tenant} dark={dark} onToggle={()=>setDark(!dark)} onReset={()=>{setData(createDemo());setToast('Datos de demostración restablecidos')}}/>}
        <footer className="main-footer"><span>© Suralogic · CRM</span><span>Demostración · MXN</span></footer>
      </main>
    </div>
    {edit!==undefined&&<LeadForm lead={edit} tenant={tenant} advisors={team} onClose={()=>setEdit(undefined)} onSave={onSave}/>}
    {toast&&<div className="toast" role="status"><CheckCircle2 size={19}/>{toast}<button className="icon-button small" aria-label="Cerrar aviso" onClick={()=>setToast('')}><X size={17}/></button></div>}
  </div>
}
