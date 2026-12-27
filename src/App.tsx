import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PointerEvent } from 'react'
import { jsPDF } from 'jspdf'
import { FileText, ImagePlus, Plus, Trash2, Waves, PenLine, Download, ChevronRight, ArrowLeft, Camera, Eraser, CheckCircle2 } from 'lucide-react'

type Inflatable = { id: string; name: string; photo?: string }
type SavedDraft = { inflatables: Inflatable[] }\ntype ContractDraft = { selected: string; client: string; date: string; address: string; accessories: string; notes: string; ineFront: string; ineBack: string; signature: string }
const DB_NAME = 'inflatepe-local'
const STORE = 'workspace'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
async function readInflatables(): Promise<Inflatable[]> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).get('inflatables')
    request.onsuccess = () => resolve((request.result as SavedDraft | undefined)?.inflatables ?? [])
    request.onerror = () => reject(request.error)
  })
}
async function readContractDraft(): Promise<ContractDraft | undefined> {\n  const db = await openDatabase()\n  return new Promise((resolve, reject) => {\n    const request = db.transaction(STORE, 'readonly').objectStore(STORE).get('contract')\n    request.onsuccess = () => resolve(request.result as ContractDraft | undefined)\n    request.onerror = () => reject(request.error)\n  })\n}\nasync function writeContractDraft(draft: ContractDraft) {\n  const db = await openDatabase()\n  return new Promise<void>((resolve, reject) => {\n    const tx = db.transaction(STORE, 'readwrite')\n    tx.objectStore(STORE).put(draft, 'contract')\n    tx.oncomplete = () => resolve()\n    tx.onerror = () => reject(tx.error)\n  })\n}\nasync function writeInflatables(items: Inflatable[]) {
  const db = await openDatabase()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put({ inflatables: items }, 'inflatables')
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
function compressImage(data: string, maxWidth = 1600): Promise<string> {
  return new Promise(resolve => {
    const image = new window.Image()
    image.onload = () => {
      const scale = Math.min(1, maxWidth / image.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    image.src = data
  })
}
function SignaturePad({ onChange }: { onChange: (value: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }
  }
  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    canvas.setPointerCapture(event.pointerId)
    drawing.current = true
    const p = point(event)
    const ctx = canvas.getContext('2d')!
    ctx.beginPath(); ctx.moveTo(p.x, p.y)
  }
  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const p = point(event)
    const ctx = canvasRef.current!.getContext('2d')!
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#173b63'
    ctx.lineTo(p.x, p.y); ctx.stroke()
  }
  const finish = () => {
    if (!drawing.current) return
    drawing.current = false
    onChange(canvasRef.current!.toDataURL('image/png'))
  }
  const clear = () => {
    const canvas = canvasRef.current!
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height)
    onChange('')
  }
  return <div className="signature-wrap"><canvas ref={canvasRef} width={900} height={230} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} /><button type="button" className="quiet-button" onClick={clear}><Eraser size={15}/> Limpiar firma</button></div>
}

export default function App() {
  const [page, setPage] = useState<'inflatables' | 'contract'>('inflatables')
  const [inflatables, setInflatables] = useState<Inflatable[]>([])
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState('')
  const [selected, setSelected] = useState('')
  const [client, setClient] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [address, setAddress] = useState('')
  const [accessories, setAccessories] = useState('')
  const [notes, setNotes] = useState('')
  const [ineFront, setIneFront] = useState('')
  const [ineBack, setIneBack] = useState('')
  const [signature, setSignature] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')\n  const [draftLoaded, setDraftLoaded] = useState(false)

  useEffect(() => {\n    Promise.all([readInflatables(), readContractDraft()]).then(([items, draft]) => {\n      setInflatables(items)\n      if (draft) { setSelected(draft.selected); setClient(draft.client); setDate(draft.date); setAddress(draft.address); setAccessories(draft.accessories); setNotes(draft.notes); setIneFront(draft.ineFront); setIneBack(draft.ineBack); setSignature(draft.signature) }\n      setDraftLoaded(true)\n    }).catch(() => setError('No se pudo abrir el almacenamiento local.'))\n  }, [])\n  useEffect(() => {\n    if (!draftLoaded) return\n    const draft: ContractDraft = { selected, client, date, address, accessories, notes, ineFront, ineBack, signature }\n    writeContractDraft(draft).catch(() => setError('No se pudo guardar el borrador local.'))\n  }, [draftLoaded, selected, client, date, address, accessories, notes, ineFront, ineBack, signature])
  async function persist(items: Inflatable[]) {
    setInflatables(items)
    try { await writeInflatables(items) } catch { setError('No se pudo guardar. Revisa el espacio disponible en tu dispositivo.') }
  }
  async function addInflatable(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    await persist([...inflatables, { id: crypto.randomUUID(), name: name.trim(), photo }])
    setName(''); setPhoto('')
  }
  async function choosePhoto(file?: File) {
    if (!file) return
    setPhoto(await compressImage(await readImage(file), 1200))
  }
  async function chooseIne(file: File | undefined, setter: (value: string) => void) {
    if (file) setter(await compressImage(await readImage(file), 1600))
  }
  function resetContract() {
    setClient(''); setAddress(''); setAccessories(''); setNotes('')
    setIneFront(''); setIneBack(''); setSignature(''); setSaved(false)
  }
  async function generatePdf() {
    const item = inflatables.find(value => value.id === selected)
    if (!item || !client.trim()) { setError('Selecciona un inflable y escribe el nombre del cliente.'); return }
    setError('')
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
    const pageWidth = 210
    pdf.setFillColor(239, 246, 253); pdf.rect(0, 0, pageWidth, 34, 'F')
    pdf.setTextColor(31, 75, 120); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(19)
    pdf.text('CONSTANCIA DE ENTREGA DE INFLABLE', 15, 19)
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text('InflaTEpe Local · Registro de entrega', 15, 27)
    let y = 47
    pdf.setTextColor(40, 52, 68); pdf.setFontSize(11)
    const line = (label: string, value: string) => { pdf.setFont('helvetica', 'bold'); pdf.text(label, 15, y); pdf.setFont('helvetica', 'normal'); const lines = pdf.splitTextToSize(value || 'No especificado', 125); pdf.text(lines, 65, y); y += Math.max(8, lines.length * 5) }
    line('Cliente:', client); line('Fecha:', date); line('Domicilio:', address); line('Inflable entregado:', item.name); line('Accesorios que se dejan:', accessories); line('Observaciones:', notes)
    if (item.photo) { pdf.setFont('helvetica', 'bold'); pdf.text('Fotografía del inflable:', 15, y); y += 4; pdf.addImage(item.photo, 'JPEG', 15, y, 65, 43, undefined, 'FAST'); y += 49 }
    if (ineFront || ineBack) {
      if (y > 190) { pdf.addPage(); y = 20 }
      pdf.setFont('helvetica', 'bold'); pdf.text('Identificación (INE)', 15, y); y += 5
      if (ineFront) { pdf.setFont('helvetica', 'normal'); pdf.text('Frente', 15, y + 4); pdf.addImage(ineFront, 'JPEG', 15, y + 7, 82, 52, undefined, 'FAST') }
      if (ineBack) { pdf.setFont('helvetica', 'normal'); pdf.text('Reverso', 110, y + 4); pdf.addImage(ineBack, 'JPEG', 110, y + 7, 82, 52, undefined, 'FAST') }
      y += 65
    }
    if (signature) {
      if (y > 245) { pdf.addPage(); y = 25 }
      pdf.setFont('helvetica', 'bold'); pdf.text('Firma del cliente', 15, y)
      pdf.addImage(signature, 'PNG', 15, y + 3, 75, 22)
      pdf.setDrawColor(130); pdf.line(15, y + 28, 90, y + 28)
    } else {
      if (y > 260) { pdf.addPage(); y = 25 }
      pdf.setFont('helvetica', 'bold'); pdf.text('Firma del cliente', 15, y)
      pdf.setDrawColor(130); pdf.line(15, y + 25, 90, y + 25)
    }
    pdf.setFontSize(8); pdf.setTextColor(120); pdf.text('Documento generado localmente. Verifique los datos antes de firmar.', 15, 285)
    pdf.save(`entrega-${client.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`)
    setSaved(true)
  }

  return <div className="local-app">
    <header className="app-header">
      <div className="brand"><div className="brand-symbol"><Waves size={22}/></div><div><strong>InflaTEpe</strong><small>LOCAL</small></div></div>
      <div className="local-pill"><span/> Guardado en este dispositivo</div>
    </header>
    <main className="app-main">
      <div className="page-heading"><div><p className="eyebrow">HERRAMIENTA DE ENTREGA</p><h1>{page === 'inflatables' ? 'Mis inflables' : 'Generar contrato PDF'}</h1><p className="subheading">{page === 'inflatables' ? 'Registra los inflables que utilizas en tus entregas.' : 'Completa los datos manualmente y genera tu comprobante.'}</p></div></div>
      <nav className="tabs"><button className={page === 'inflatables' ? 'tab active' : 'tab'} onClick={() => setPage('inflatables')}><ImagePlus size={17}/> Mis inflables</button><button className={page === 'contract' ? 'tab active' : 'tab'} onClick={() => setPage('contract')}><FileText size={17}/> Generar PDF</button></nav>
      {error && <div className="error-message">{error}<button onClick={() => setError('')} aria-label="Cerrar">×</button></div>}
      {page === 'inflatables' ? <section className="two-column">
        <form className="panel form-panel" onSubmit={addInflatable}>
          <div className="panel-title"><div className="panel-icon"><Plus size={19}/></div><div><h2>Agregar inflable</h2><p>Solo necesitas un nombre y, si quieres, una foto.</p></div></div>
          <label>Nombre del inflable<input value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Castillo azul" required maxLength={70}/></label>
          <label>Fotografía (opcional)<input type="file" accept="image/*" capture="environment" onChange={e => choosePhoto(e.target.files?.[0])}/></label>
          {photo && <img className="photo-preview" src={photo} alt="Vista previa del inflable"/>}
          <button className="primary-button" type="submit"><Plus size={17}/> Guardar inflable</button>
        </form>
        <section className="panel list-panel"><div className="panel-title"><div className="panel-icon"><ImagePlus size={19}/></div><div><h2>Mis inflables</h2><p>{inflatables.length} registrados en este dispositivo.</p></div></div>
          {inflatables.length === 0 ? <div className="empty-state"><ImagePlus size={30}/><strong>Aún no agregas inflables</strong><span>Registra el primero usando el formulario.</span></div> : <div className="inflatable-list">{inflatables.map(item => <article className="inflatable-item" key={item.id}>{item.photo ? <img src={item.photo} alt={item.name}/> : <div className="no-photo"><Waves size={22}/></div>}<strong>{item.name}</strong><button className="delete-button" aria-label={`Eliminar ${item.name}`} onClick={() => { if (confirm(`¿Eliminar ${item.name}?`)) persist(inflatables.filter(value => value.id !== item.id)) }}><Trash2 size={17}/></button></article>)}</div>}
          <button className="secondary-button full-button" onClick={() => setPage('contract')} disabled={inflatables.length === 0}>Continuar a generar PDF <ChevronRight size={17}/></button>
        </section>
      </section> : <section className="panel contract-panel">
        <div className="panel-title"><div className="panel-icon"><FileText size={19}/></div><div><h2>Datos de entrega</h2><p>Todo se captura manualmente. Los campos opcionales pueden dejarse vacíos.</p></div></div>
        <div className="form-grid">
          <label className="wide">Inflable entregado<select value={selected} onChange={e => {setSelected(e.target.value);setSaved(false)}}><option value="">Selecciona un inflable</option>{inflatables.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Nombre del cliente<input value={client} onChange={e => {setClient(e.target.value);setSaved(false)}} placeholder="Nombre completo" required/></label>
          <label>Fecha de entrega<input type="date" value={date} onChange={e => setDate(e.target.value)}/></label>
          <label className="wide">Domicilio de entrega<input value={address} onChange={e => setAddress(e.target.value)} placeholder="Calle, número, colonia (opcional)"/></label>
          <label className="wide">Accesorios que se dejan<textarea value={accessories} onChange={e => setAccessories(e.target.value)} placeholder="Ej. extensión eléctrica, lona, tapete..." rows={3}/></label>
          <label className="wide">Observaciones<textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Detalles adicionales (opcional)" rows={2}/></label>
        </div>
        <div className="section-divider"><h3>Identificación del cliente</h3><p>Fotografía del INE por ambos lados (opcional). Se conserva localmente en este dispositivo.</p></div>
        <div className="upload-grid">
          <label className="upload-card"><Camera size={21}/><strong>INE · Frente</strong><span>{ineFront ? 'Imagen agregada · tocar para cambiar' : 'Tomar foto o elegir archivo'}</span><input type="file" accept="image/*" capture="environment" onChange={e => chooseIne(e.target.files?.[0], setIneFront)}/>{ineFront && <img src={ineFront} alt="INE frente"/>}</label>
          <label className="upload-card"><Camera size={21}/><strong>INE · Reverso</strong><span>{ineBack ? 'Imagen agregada · tocar para cambiar' : 'Tomar foto o elegir archivo'}</span><input type="file" accept="image/*" capture="environment" onChange={e => chooseIne(e.target.files?.[0], setIneBack)}/>{ineBack && <img src={ineBack} alt="INE reverso"/>}</label>
        </div>
        <div className="section-divider"><h3>Firma del cliente</h3><p>El cliente puede firmar directamente en la pantalla.</p></div>
        <SignaturePad onChange={value => {setSignature(value);setSaved(false)}}/>
        <div className="contract-actions"><button className="secondary-button" onClick={resetContract}><ArrowLeft size={16}/> Limpiar formulario</button><button className="primary-button" onClick={generatePdf} disabled={!inflatables.length}><Download size={17}/> Generar y descargar PDF</button></div>
        {saved && <div className="success-message"><CheckCircle2 size={18}/> PDF generado. Revisa tus descargas.</div>}
      </section>}
      <footer className="app-footer">InflaTEpe Local · Los datos se guardan en este dispositivo.</footer>
    </main>
  </div>
}
