import { useState, useEffect } from 'react'
import { ChevronDown, Bell, Sun, Moon, Plus, Search, CalendarDays, CheckCircle2, X, Settings2 } from 'lucide-react'
import { advisors, byTenant, tenants, type Lead, type Appointment, type InventoryItem, type Stage, type TenantId } from './data/model'
import { createDemo, loadDemo, moveLead, saveAppointment, saveDemo, upsertLead } from './data/repository'
import { Avatar } from './components/ui'
import Dashboard from './pages/Dashboard'
import Leads, { LeadForm } from './pages/Leads'
import { Team, Agenda, Inventory, Reports, Settings } from './pages/Operations'

const pages = [
  { id: 'dashboard', label: 'Mesa comercial' },
  { id: 'leads', label: 'Prospectos' },
  { id: 'pipeline', label: 'Embudo' },
  { id: 'clients', label: 'Clientes' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'team', label: 'Asesores' },
  { id: 'inventory', label: 'Inventario' },
  { id: 'reports', label: 'Reportes' },
  { id: 'settings', label: 'Configuración' },
]
const validPage = () => {
  const id = window.location.hash.replace('#', '')
  return pages.some(p => p.id === id) ? id : 'dashboard'
}

export default function App() {
  const [data, setData] = useState(loadDemo)
  const [tenantId, setTenantId] = useState<TenantId>('salas')
  const [page, setPage] = useState(validPage)
  const [days, setDays] = useState(30)
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('crm-theme') === 'dark' } catch { return false }
  })
  const [companies, setCompanies] = useState(false)
  const [notifications, setNotifications] = useState(false)
  const [edit, setEdit] = useState<Lead | null | undefined>(undefined)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [storageOk, setStorageOk] = useState(true)
  const tenant = tenants.find(t => t.id === tenantId)!
  const leads = byTenant(data.leads, tenantId)
  const appointments = byTenant(data.appointments, tenantId)
  const inventory = byTenant(data.inventory, tenantId)
  const team = byTenant(advisors, tenantId)

  useEffect(() => { setStorageOk(saveDemo(data)) }, [data])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('crm-theme', dark ? 'dark' : 'light') } catch { /* optional preference */ }
  }, [dark])
  useEffect(() => {
    const handle = () => { setPage(validPage()); setQuery('') }
    window.addEventListener('hashchange', handle)
    return () => window.removeEventListener('hashchange', handle)
  }, [])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3300)
    return () => clearTimeout(id)
  }, [toast])
  useEffect(() => {
    if (!companies && !notifications) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setCompanies(false); setNotifications(false) }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [companies, notifications])

  function nav(id: string) {
    setPage(id); window.history.replaceState(null, '', '#' + id); setQuery(''); setNotifications(false); setCompanies(false)
  }
  function switchCompany(id: TenantId) {
    setTenantId(id); setEdit(undefined); setToast(''); nav('dashboard')
  }
  function onSave(lead: Lead) {
    setData(d => upsertLead(d, tenantId, lead)); setEdit(undefined); setToast(edit ? 'Prospecto actualizado' : 'Prospecto registrado')
  }
  function onMove(id: string, stage: Stage) {
    setData(d => moveLead(d, tenantId, id, stage)); setToast('Etapa actualizada')
  }
  function onAppointment(appointment: Appointment) {
    setData(d => saveAppointment(d, tenantId, appointment))
    setToast(appointment.done ? 'Actividad completada' : 'Actividad actualizada')
  }
  function onInventory(item: InventoryItem) {
    setData(d => ({ ...d, inventory: d.inventory.map(i => i.id === item.id && i.tenantId === tenantId ? item : i) }))
    setToast('Disponibilidad de demo actualizada')
  }
  const pending = appointments.filter(a => !a.done)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  return <div className="app" style={{ '--accent': tenant.accent, '--accent-dark': tenant.accentDark } as React.CSSProperties}>
    <header className="masthead">
      <div className="masthead-inner">
        <button className="wordmark" onClick={() => nav('dashboard')} aria-label="Suralogic CRM, inicio">
          <span className="wordmark-symbol" aria-hidden="true"><i/><i/><i/></span>
          <span className="wordmark-text">suralogic<span>.</span></span><span className="wordmark-product">crm</span>
        </button>
        <div className="company-picker">
          <button className="company-choice" aria-label={'Empresa activa: ' + tenant.name} aria-expanded={companies} onClick={() => {setCompanies(!companies);setNotifications(false)}}>
            <span className="company-logo">{tenant.initials}</span>
            <span className="company-choice-name"><strong>{tenant.name}</strong><small>{tenant.industry}</small></span>
            <ChevronDown size={15}/>
          </button>
          {companies && <div className="company-menu"><span>Seleccionar empresa</span>{tenants.map(t =>
            <button key={t.id} onClick={() => switchCompany(t.id)}><span className="company-logo" style={{ background: t.accent }}>{t.initials}</span><span>{t.name}</span>{tenantId === t.id && <CheckCircle2 size={16}/>}</button>
          )}</div>}
        </div>
        <div className="header-actions">
          <label className="global-search"><Search size={17}/><input placeholder="Buscar prospecto" aria-label="Buscar prospecto global" value={page === 'leads' ? query : ''} onChange={e => { setPage('leads'); window.history.replaceState(null, '', '#leads'); setQuery(e.target.value) }}/></label>
          <button className="icon-button theme-toggle" aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'} onClick={() => setDark(!dark)}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
          <div className="notification-wrap">
            <button className="icon-button notification-button" aria-label="Notificaciones" aria-expanded={notifications} onClick={() => {setNotifications(!notifications);setCompanies(false)}}><Bell size={19}/>{pending.length > 0 && <i/>}</button>
            {notifications && <div className="notification-pop"><header><strong>Actividades pendientes</strong><button className="icon-button small" aria-label="Cerrar notificaciones" onClick={() => setNotifications(false)}><X size={16}/></button></header>{pending.slice(0, 4).map(a => <button key={a.id} onClick={() => nav('agenda')}><CalendarDays size={17}/><span><strong>{a.title}</strong><small>{a.date} · {a.time}</small></span></button>)}{!pending.length && <p>No hay actividades pendientes.</p>}</div>}
          </div>
          <span className="user-info"><Avatar name="Admin Demo" color="#478775" size={30}/><span><strong>Admin Demo</strong><small>Administrador</small></span></span>
          <button className="primary-button top-new" aria-label="Nuevo prospecto" onClick={() => setEdit(null)}><Plus size={18}/><span>Nuevo prospecto</span></button>
        </div>
      </div>
      <div className="nav-strip"><div className="nav-inner">
        <nav className="main-nav" aria-label="Menú principal">{pages.map(p => <button key={p.id} aria-current={page === p.id ? 'page' : undefined} className={page === p.id ? 'active' : ''} onClick={() => nav(p.id)}>{p.id === 'settings' && <Settings2 size={15}/>}<span>{p.label}</span></button>)}</nav>
        <div className="demo-indicator"><i/> Modo demostración</div>
      </div></div>
    </header>
    <main className="main-content" key={tenantId + page}>
      {!storageOk && <div className="warning-banner">El almacenamiento local no está disponible. Los cambios se perderán al recargar.</div>}
      {page === 'dashboard' && <Dashboard leads={leads} appointments={appointments} advisors={team} tenant={tenant} days={days} setDays={setDays} onNavigate={nav} onEdit={setEdit} onAppointment={onAppointment}/>}
      {['leads', 'pipeline', 'clients'].includes(page) && <Leads key={page + tenantId} leads={leads} advisors={team} onEdit={setEdit} onMove={onMove} onNavigate={nav} query={query} setQuery={setQuery} clients={page === 'clients'} board={page === 'pipeline'}/>}
      {page === 'team' && <Team advisors={team} leads={leads}/>}
      {page === 'agenda' && <Agenda appointments={appointments} leads={leads} onSave={onAppointment} tenant={tenant}/>}
      {page === 'inventory' && <Inventory items={inventory} tenant={tenant} onUpdate={onInventory}/>}
      {page === 'reports' && <Reports tenant={tenant} leads={leads} advisors={team}/>}
      {page === 'settings' && <Settings tenant={tenant} dark={dark} onToggle={() => setDark(!dark)} onReset={() => { setData(createDemo()); setToast('Datos de demostración restablecidos') }}/>}
      <footer className="main-footer"><span>Suralogic CRM · v0.4.0</span><span>Datos ficticios · Sin conexión · MXN</span></footer>
    </main>
    {edit !== undefined && <LeadForm lead={edit} tenant={tenant} advisors={team} onClose={() => setEdit(undefined)} onSave={onSave}/>}
    {toast && <div className="toast" role="status"><CheckCircle2 size={19}/>{toast}<button className="icon-button small" aria-label="Cerrar aviso" onClick={() => setToast('')}><X size={17}/></button></div>}
  </div>
}
