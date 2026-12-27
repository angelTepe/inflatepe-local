import { useState } from 'react'
import {
  Archive, CalendarDays, Check, ChevronRight, CircleHelp, ClipboardList,
  CloudDownload, FileText, Home, Image, Menu, Plus, Settings, ShieldCheck,
  Sparkles, Users, X
} from 'lucide-react'

type Section = 'inicio' | 'rentas' | 'inflables' | 'clientes' | 'respaldos' | 'configuracion'

const navigation: { id: Section; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'rentas', label: 'Rentas', icon: CalendarDays },
  { id: 'inflables', label: 'Mis inflables', icon: Image },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'respaldos', label: 'Respaldos', icon: Archive },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
]

function App() {
  const [section, setSection] = useState<Section>('inicio')
  const [menuOpen, setMenuOpen] = useState(false)

  const active = navigation.find((item) => item.id === section) ?? navigation[0]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={21} /></div>
          <div><strong>InflaTEpe</strong><span>LOCAL</span></div>
          <button className="icon-button close-menu" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)}><X size={19} /></button>
        </div>
        <div className="workspace-label">MI NEGOCIO</div>
        <nav>
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${section === id ? 'active' : ''}`} onClick={() => { setSection(id); setMenuOpen(false) }}>
              <Icon size={19} /><span>{label}</span>{section === id && <ChevronRight size={16} className="nav-chevron" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <ShieldCheck size={19} />
          <div><strong>Tus datos son tuyos</strong><span>Se guardarán en este dispositivo.</span></div>
        </div>
        <div className="sidebar-footer">Una herramienta sencilla para tu negocio.</div>
      </aside>

      {menuOpen && <button className="scrim" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Abrir menú" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <div className="breadcrumb">Mi negocio <ChevronRight size={14} /> <strong>{active.label}</strong></div>
          <div className="local-status"><span /> Modo local</div>
        </header>

        <div className="page-content">
          {section === 'inicio' ? (
            <>
              <div className="welcome-row">
                <div><div className="eyebrow">PANEL DE CONTROL</div><h1>¡Hola! 👋</h1><p>Administra tus rentas de forma fácil y desde un solo lugar.</p></div>
                <button className="primary-button" onClick={() => setSection('rentas')}><Plus size={18} /> Nueva renta</button>
              </div>

              <div className="setup-banner">
                <div className="setup-icon"><Sparkles size={22} /></div>
                <div className="setup-copy"><strong>Tu negocio, más organizado</strong><span>Comienza agregando tus inflables y registra tu primera renta.</span></div>
                <button className="text-button" onClick={() => setSection('configuracion')}>Configurar negocio <ChevronRight size={16} /></button>
              </div>

              <section className="stats-grid" aria-label="Resumen del negocio">
                <article className="stat-card"><div className="stat-icon blue"><CalendarDays size={20} /></div><span>Rentas registradas</span><strong>0</strong><small>Comienza registrando una renta</small></article>
                <article className="stat-card"><div className="stat-icon violet"><Image size={20} /></div><span>Inflables</span><strong>0</strong><small>Tu catálogo comienza aquí</small></article>
                <article className="stat-card"><div className="stat-icon amber"><Users size={20} /></div><span>Clientes</span><strong>0</strong><small>Se guardarán tus clientes</small></article>
              </section>

              <section className="content-grid">
                <article className="panel next-panel">
                  <div className="panel-heading"><div><h2>Comienza aquí</h2><p>Prepara tu espacio de trabajo en unos minutos.</p></div><span className="soft-tag">Primeros pasos</span></div>
                  <button className="action-row" onClick={() => setSection('inflables')}><span className="action-icon"><Image size={19} /></span><span><strong>Agrega tus inflables</strong><small>Nombre, precio y fotografías.</small></span><ChevronRight size={18} /></button>
                  <button className="action-row" onClick={() => setSection('clientes')}><span className="action-icon"><Users size={19} /></span><span><strong>Registra tus clientes</strong><small>Ten sus datos a la mano.</small></span><ChevronRight size={18} /></button>
                  <button className="action-row" onClick={() => setSection('rentas')}><span className="action-icon"><ClipboardList size={19} /></span><span><strong>Crea tu primera renta</strong><small>Registra fecha, artículos y pagos.</small></span><ChevronRight size={18} /></button>
                </article>
                <article className="panel privacy-panel">
                  <div className="privacy-art"><ShieldCheck size={34} /></div>
                  <h2>Tu información permanece contigo</h2>
                  <p>InflaTEpe Local está diseñado para guardar tus registros en el dispositivo. No necesitas crear una cuenta ni contratar un servidor.</p>
                  <div className="privacy-foot"><Check size={16} /> Diseñado para trabajar sin conexión</div>
                </article>
              </section>
            </>
          ) : (
            <section className="section-placeholder">
              <div className="placeholder-icon">{section === 'rentas' ? <CalendarDays /> : section === 'inflables' ? <Image /> : section === 'clientes' ? <Users /> : section === 'respaldos' ? <CloudDownload /> : <Settings />}</div>
              <div className="eyebrow">INF LATEPE LOCAL</div>
              <h1>{active.label}</h1>
              <p>Esta sección se construirá paso a paso. Primero dejaremos lista la base de la aplicación.</p>
              <button className="secondary-button" onClick={() => setSection('inicio')}><Home size={17} /> Volver al inicio</button>
            </section>
          )}
          <footer className="page-footer"><span>InflaTEpe Local · Versión inicial</span><span><CircleHelp size={14} /> Hecho para rentadores de inflables</span></footer>
        </div>
      </main>
      <nav className="mobile-nav">
        {navigation.slice(0, 4).map(({ id, label, icon: Icon }) => <button key={id} className={section === id ? 'selected' : ''} onClick={() => setSection(id)}><Icon size={19} /><span>{label === 'Mis inflables' ? 'Inflables' : label}</span></button>)}
      </nav>
    </div>
  )
}

export default App