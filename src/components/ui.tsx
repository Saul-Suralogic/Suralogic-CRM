import { useEffect, useRef, type ReactNode } from 'react'
import { X, Search, Inbox, ChevronRight } from 'lucide-react'
import { initials, stageOf, type Stage } from '../data/model'
export function Avatar({name, color = '#8d9fb8', size = 36}:{name:string;color?:string;size?:number}) {
  return <span className="avatar" style={{width:size,height:size,background:`${color}27`,color:'var(--text)'}} aria-hidden="true">{initials(name)}</span>
}
export function StageBadge({stage}:{stage:Stage}) {
  const s = stageOf(stage)
  return <span className="stage-badge" style={{'--stage-color':s.color} as React.CSSProperties}><i/>{s.label}</span>
}
export function SearchField({value,onChange,placeholder='Buscar…'}:{value:string;onChange:(v:string)=>void;placeholder?:string}) {
  return <label className="search-field"><Search size={17}/><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}/>{value && <button className="icon-button small" aria-label="Limpiar búsqueda" onClick={()=>onChange('')}><X size={15}/></button>}</label>
}
export function Empty({text='No hay registros que coincidan.'}:{text?:string}) {
  return <div className="empty"><Inbox size={28}/><p>{text}</p></div>
}
export function Section({title,subtitle,action,children,className=''}:{title:string;subtitle?:string;action?:ReactNode;children:ReactNode;className?:string}) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>{children}</section>
}
export function TextButton({children,onClick}:{children:ReactNode;onClick:()=>void}) {
  return <button onClick={onClick} className="text-button">{children}<ChevronRight size={15}/></button>
}
export function Modal({title,subtitle,children,onClose}:{title:string;subtitle?:string;children:ReactNode;onClose:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(()=>{ const d = dialog.current; if(d&&!d.open)d.showModal(); return ()=>{if(d?.open)d.close()} },[])
  return <dialog ref={dialog} className="modal" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}>
    <div className="modal-inner"><header><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-button" aria-label="Cerrar" onClick={onClose}><X size={20}/></button></header>{children}</div>
  </dialog>
}
