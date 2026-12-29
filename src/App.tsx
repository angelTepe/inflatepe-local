import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PointerEvent } from 'react'
import { jsPDF } from 'jspdf'
import { FileText, ImagePlus, Plus, Trash2, Waves, Download, ChevronRight, Camera, Eraser, CheckCircle2, Building2, Wallet, Truck, ShieldCheck, HelpCircle, Heart, Copy, X } from 'lucide-react'

type Inflatable = { id: string; name: string; photo?: string }
type BusinessProfile = { name: string; logo: string }
type Payment = { id: string; amount: string; date: string; method: string; reference: string }
type SavedContract = { id: string; createdAt: string; updatedAt: string; status: 'pendiente' | 'entregado' | 'liquidado' | 'cancelado'; data: ContractDraft }
type ContractDraft = {
  selected: string; client: string; phone: string; identification: string; startAt: string; endAt: string
  address: string; accessories: string; notes: string; total: string; additionalHourRate: string; freight: string
  payments: Payment[]; deliveryConfirmed: boolean; deliveredAccessories: string; deliveryNotes: string
  ineFront: string; ineBack: string; deliveryPhoto: string; deliverySignature: string
}
const DB_NAME = 'inflatepe-local'
const STORE = 'workspace'
const today = () => new Date().toISOString().slice(0, 10)
const emptyContract = (): ContractDraft => ({
  selected: '', client: '', phone: '', identification: '', startAt: today() + 'T10:00', endAt: today() + 'T14:00',
  address: '', accessories: '', notes: '', total: '', additionalHourRate: '', freight: '',
  payments: [], deliveryConfirmed: false, deliveredAccessories: '', deliveryNotes: '',
  ineFront: '', ineBack: '', deliveryPhoto: '', deliverySignature: ''
})
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
async function readValue<T>(key: string): Promise<T | undefined> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key)
    request.onsuccess = () => resolve(request.result as T | undefined)
    request.onerror = () => reject(request.error)
  })
}
async function writeValue(key: string, value: unknown) {
  const db = await openDatabase()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(value, key)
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
  return new Promise((resolve, reject) => {
    const image = new window.Image()
    image.onload = () => {
      const scale = Math.min(1, maxWidth / image.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale)
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    image.onerror = reject
    image.src = data
  })
}
function downloadImage(data: string, filename: string) { const a=document.createElement('a'); a.href=data; a.download=filename; document.body.appendChild(a); a.click(); a.remove() }
function PhotoField({title,value,onSelect,onRemove,onPreview,filename,capture=false}:{title:string;value:string;onSelect:(f:File|undefined)=>void;onRemove:()=>void;onPreview:(src:string,title:string)=>void;filename:string;capture?:boolean}) {
 return <div className="photo-field"><label className="upload-card"><Camera size={21}/><strong>{value?'Reemplazar '+title:title}</strong><span>Tomar foto o elegir una imagen del dispositivo.</span><input type="file" accept="image/*" capture={capture?'environment':undefined} onChange={e=>{onSelect(e.target.files?.[0]);e.currentTarget.value=''}}/></label>{value&&<div className="photo-field-actions"><button type="button" className="photo-thumb-button" onClick={()=>onPreview(value,title)}><img src={value} alt={title}/><span>Ver imagen</span></button><button type="button" className="secondary-button" onClick={()=>downloadImage(value,filename)}><Download size={15}/> Descargar imagen</button><button type="button" className="quiet-button" onClick={onRemove}><Trash2 size={15}/> Eliminar</button></div>}</div>
}
function SignaturePad({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !value) return
    const image = new Image()
    image.onload = () => canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
    image.src = value
  }, [value])
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!, rect = canvas.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }
  }
  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    canvas.setPointerCapture(event.pointerId); drawing.current = true
    const p = point(event); canvas.getContext('2d')!.beginPath(); canvas.getContext('2d')!.moveTo(p.x, p.y)
  }
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const p = point(event), ctx = canvasRef.current!.getContext('2d')!
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#173b63'; ctx.lineTo(p.x, p.y); ctx.stroke()
  }
  const finish = () => { if (drawing.current) { drawing.current = false; onChange(canvasRef.current!.toDataURL('image/png')) } }
  const clear = () => { const c = canvasRef.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); onChange('') }
  return <div className="signature-wrap"><strong className="signature-label">{label}</strong><canvas ref={canvasRef} width={900} height={230} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}/><button type="button" className="quiet-button" onClick={clear}><Eraser size={15}/> Limpiar firma</button></div>
}
const money = (value: string) => Math.max(0, Number(value) || 0)
const currency = (value: number) => value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
const safePart = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sin-dato'
const dateFile = (value: string) => value ? value.slice(8, 10) + value.slice(5, 7) + value.slice(0, 4) : 'sin-fecha'
const dateText = (value: string) => value ? new Date(value + 'T12:00:00').toLocaleDateString('es-MX') : 'No especificada'

export default function App() {
  const [page, setPage] = useState<'home' | 'inflatables' | 'contract' | 'history' | 'help'>('home')
  const [inflatables, setInflatables] = useState<Inflatable[]>([])
  const [business, setBusiness] = useState<BusinessProfile>({ name: '', logo: '' })
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState('')
  const [contract, setContract] = useState<ContractDraft>(emptyContract())
  const [saved, setSaved] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [showPaymentsModal, setShowPaymentsModal] = useState(false)
  const [showSignatureModal, setShowSignatureModal] = useState(false)
  const [showPdfErrorModal, setShowPdfErrorModal] = useState(false)
  const [showPdfSuccessModal, setShowPdfSuccessModal] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState('')
  const [downloadName, setDownloadName] = useState('')
  const [showBackupSuccessModal, setShowBackupSuccessModal] = useState(false)
  const [backupDownloadName, setBackupDownloadName] = useState('')
  const [backupSummaryName, setBackupSummaryName] = useState('')
  const [backupDownloadUrl, setBackupDownloadUrl] = useState('')
  const [backupSummaryUrl, setBackupSummaryUrl] = useState('')
  const [showDonationModal, setShowDonationModal] = useState(false)
  const [copiedDonationField, setCopiedDonationField] = useState('')
  const [signatureDraft, setSignatureDraft] = useState('')
  const [previewImage, setPreviewImage] = useState<{src:string;title:string}|null>(null)
  const [error, setError] = useState('')
  function showPdfError(message: string) { setError(message); setShowPdfErrorModal(true) }
  async function copyDonationValue(field: string, value: string) { try { await navigator.clipboard.writeText(value); setCopiedDonationField(field); window.setTimeout(() => setCopiedDonationField(''), 2200) } catch { setError('No se pudo copiar automáticamente. Mantén presionado el dato para copiarlo.') } }
  const [loaded, setLoaded] = useState(false)
  const [history, setHistory] = useState<SavedContract[]>([])
  const [pending, setPending] = useState<SavedContract[]>([])
  const [activePendingId, setActivePendingId] = useState<string | null>(null)
  const [historySearch, setHistorySearch] = useState('')
  const [storageInfo, setStorageInfo] = useState('')
  const update = <K extends keyof ContractDraft>(key: K, value: ContractDraft[K]) => { setContract(old => ({ ...old, [key]: value })); setSaved(false) }

  useEffect(() => {
    Promise.all([readValue<{ inflatables: Inflatable[] }>('inflatables'), readValue<ContractDraft>('contract'), readValue<BusinessProfile>('business'), readValue<SavedContract[]>('contracts'), readValue<SavedContract[]>('pendingContracts')])
      .then(([items, draft, profile, records, pendingRecords]) => {
        setHistory(Array.isArray(records) ? records : [])
        setPending(Array.isArray(pendingRecords) ? pendingRecords : [])
        setInflatables(items?.inflatables ?? [])
        if (draft) {
          const migrated = { ...emptyContract(), ...draft, payments: draft.payments ?? [] } as ContractDraft & { date?: string; startTime?: string; endTime?: string; signature?: string }
          if (!migrated.startAt) migrated.startAt = (migrated.date || today()) + 'T' + (migrated.startTime || '10:00')
          if (!migrated.endAt) migrated.endAt = (migrated.date || today()) + 'T' + (migrated.endTime || '14:00')
          setContract(migrated)
        }
        if (profile) setBusiness(profile)
        setLoaded(true)
      }).catch(() => setError('No se pudo abrir el almacenamiento local.'))
  }, [])
  useEffect(() => { if (loaded) writeValue('contract', contract).catch(() => setError('No se pudo guardar el contrato local.')) }, [loaded, contract])
  useEffect(() => { if (loaded) writeValue('business', business).catch(() => setError('No se pudo guardar el perfil del negocio.')) }, [loaded, business])
  useEffect(() => { if (loaded) writeValue('contracts', history).catch(() => setError('No se pudo guardar el historial local.')) }, [loaded, history])
  useEffect(() => { if (loaded) writeValue('pendingContracts', pending).catch(() => setError('No se pudieron guardar los contratos pendientes.')) }, [loaded, pending])
  useEffect(() => {
    if (!loaded || !activePendingId) return
    setPending(old => old.map(record => record.id === activePendingId ? { ...record, updatedAt: new Date().toISOString(), data: structuredClone(contract) } : record))
  }, [loaded, activePendingId, contract])
  useEffect(() => {
    if (navigator.storage?.estimate) navigator.storage.estimate().then(info => setStorageInfo('Uso aproximado: ' + ((info.usage ?? 0) / 1024 / 1024).toFixed(1) + ' MB')).catch(() => {})
    navigator.storage?.persist?.().catch(() => {})
  }, [])
  async function persist(items: Inflatable[]) {
    setInflatables(items)
    try { await writeValue('inflatables', { inflatables: items }) } catch { setError('No se pudo guardar. Revisa el espacio disponible en tu dispositivo.') }
  }
  async function addInflatable(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    await persist([...inflatables, { id: crypto.randomUUID(), name: name.trim(), photo }])
    setName(''); setPhoto('')
  }
  async function chooseImage(file: File | undefined, setter: (value: string) => void, width = 1600) {
    if (!file) return
    try { setter(await compressImage(await readImage(file), width)) } catch { setError('No se pudo procesar la imagen seleccionada.') }
  }
  const showImagePreview = (src:string,title:string) => setPreviewImage({src,title})
  const total = money(contract.total) + money(contract.freight)
  const paid = contract.payments.reduce((sum, payment) => sum + money(payment.amount), 0)
  const balance = total - paid
  function addPayment() {
    update('payments', [...contract.payments, { id: crypto.randomUUID(), amount: '', date: today(), method: 'Efectivo', reference: '' }])
  }
  function updatePayment(id: string, field: keyof Payment, value: string) {
    update('payments', contract.payments.map(payment => payment.id === id ? { ...payment, [field]: value } : payment))
  }
  function isValidContract(data: ContractDraft) { return Boolean(data.selected && data.client.trim() && data.total.trim()) }
  function savePendingSnapshot() {
    if (!isValidContract(contract) || contract.deliveryConfirmed) return
    const now = new Date().toISOString(), id = activePendingId || crypto.randomUUID()
    const existing = pending.find(record => record.id === id)
    const record: SavedContract = { id, createdAt: existing?.createdAt || now, updatedAt: now, status: 'pendiente', data: structuredClone(contract) }
    setPending(old => [record, ...old.filter(item => item.id !== id)])
    setActivePendingId(id)
  }
  function startNewContract() {
    if (isValidContract(contract) && !confirm('El contrato actual quedará guardado en Pendientes. ¿Crear uno nuevo?')) return
    if (isValidContract(contract) && !contract.deliveryConfirmed) savePendingSnapshot()
    setContract(emptyContract()); setActivePendingId(null); setSaved(false); setError(''); setPage('contract')
  }
  function saveToHistory() {
    if (!isValidContract(contract)) { setError('Completa el inflable, el cliente y el precio total.'); return }
    if (!contract.deliveryConfirmed) { setError('Confirma la entrega antes de guardar en el historial.'); return }
    const now = new Date().toISOString(), id = activePendingId || crypto.randomUUID()
    const existing = pending.find(record => record.id === id)
    const record: SavedContract = { id, createdAt: existing?.createdAt || now, updatedAt: now, status: balance <= 0 ? 'liquidado' : 'entregado', data: structuredClone(contract) }
    setHistory(old => [record, ...old.filter(item => item.id !== id)])
    setPending(old => old.filter(item => item.id !== id))
    setActivePendingId(null); setContract(emptyContract()); setError(''); setPage('history')
  }
  function openPending(record: SavedContract) {
    setContract(structuredClone(record.data)); setActivePendingId(record.id); setSaved(false); setPage('contract')
  }
  function restoreRecord(record: SavedContract) {
    if (!confirm('¿Cargar este contrato en el formulario? El borrador actual será reemplazado.')) return
    setContract(structuredClone(record.data)); setActivePendingId(null); setSaved(false); setPage('contract')
  }
  function deleteRecord(id: string) {
    if (confirm('¿Eliminar este contrato del historial? Esta acción no se puede deshacer.')) setHistory(old => old.filter(record => record.id !== id))
  }
  function changeRecordStatus(id: string, status: SavedContract['status']) {
    setHistory(old => old.map(record => record.id === id ? { ...record, status, updatedAt: new Date().toISOString() } : record))
  }
  function exportBackup() {
    const exportedAt = new Date()
    const stamp = exportedAt.toLocaleDateString('es-MX').replace(/\//g, '-')
    const backup = { app: 'InflaTEpe Local', version: 2, exportedAt: exportedAt.toISOString(), business, inflatables, history, pending, draft: contract }
    const jsonName = 'Respaldo_InflaTEpe_' + stamp + '.json'
    const jsonBlob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const jsonUrl = URL.createObjectURL(jsonBlob)
    const jsonLink = document.createElement('a'); jsonLink.href = jsonUrl; jsonLink.download = jsonName; jsonLink.click()
    window.setTimeout(() => URL.revokeObjectURL(jsonUrl), 60000)

    const delivered = history.filter(record => record.status === 'entregado' || record.status === 'liquidado').length
    const settled = history.filter(record => record.status === 'liquidado').length
    const cancelled = history.filter(record => record.status === 'cancelado').length
    const registeredPayments = history.reduce((sum, record) => sum + (record.data.payments || []).reduce((amount, payment) => amount + money(payment.amount), 0), 0)
    const report = new jsPDF({ unit: 'mm', format: 'a4' })
    report.setFillColor(235, 244, 253); report.rect(0, 0, 210, 42, 'F')
    report.setTextColor(31, 75, 120); report.setFont('helvetica', 'bold'); report.setFontSize(20)
    report.text('Resumen de respaldo', 15, 20)
    report.setFont('helvetica', 'normal'); report.setFontSize(10)
    report.text(business.name || 'InflaTEpe', 15, 30)
    report.text('Generado: ' + exportedAt.toLocaleString('es-MX'), 15, 36)
    report.setTextColor(45, 58, 72); report.setFont('helvetica', 'bold'); report.setFontSize(12)
    report.text('Información incluida', 15, 58)
    report.setFont('helvetica', 'normal'); report.setFontSize(11)
    const rows = [
      'Inflables registrados: ' + inflatables.length,
      'Rentas en historial: ' + history.length,
      'Rentas entregadas o liquidadas: ' + delivered,
      'Rentas liquidadas: ' + settled,
      'Rentas canceladas: ' + cancelled,
      'Contratos pendientes: ' + pending.length,
      'Pagos registrados en historial: ' + currency(registeredPayments),
    ]
    rows.forEach((row, index) => report.text(row, 18, 72 + index * 10))
    report.setFillColor(239, 245, 251); report.roundedRect(15, 158, 180, 27, 3, 3, 'F')
    report.setFont('helvetica', 'bold'); report.setFontSize(10); report.setTextColor(36, 83, 130)
    report.text('Importante', 20, 169)
    report.setFont('helvetica', 'normal'); report.setFontSize(9); report.setTextColor(55, 68, 83)
    report.text('Este PDF es solo un resumen para lectura. Para restaurar la aplicación utiliza', 20, 176)
    report.text('el archivo JSON de respaldo. El JSON contiene datos personales y evidencias.', 20, 181)
    const pdfName = 'Resumen_InflaTEpe_' + stamp + '.pdf'
    const pdfBlob = report.output('blob')
    const pdfUrl = URL.createObjectURL(pdfBlob)
    const pdfLink = document.createElement('a'); pdfLink.href = pdfUrl; pdfLink.download = pdfName; pdfLink.click()
    window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000)
    setBackupDownloadName(jsonName)
    setBackupSummaryName(pdfName)
    setBackupDownloadUrl(jsonUrl)
    setBackupSummaryUrl(pdfUrl)
    setShowBackupSuccessModal(true)
  }
  async function importBackup(file?: File) {
    if (!file) return
    try {
      const backup = JSON.parse(await file.text())
      if (backup.app !== 'InflaTEpe Local' || !Array.isArray(backup.history) || !Array.isArray(backup.inflatables) || !backup.business) throw new Error('invalid')
      if (!confirm('La restauración reemplazará el perfil, los inflables, el borrador y el historial actuales. ¿Continuar?')) return
      const draft = backup.draft ?? emptyContract()
      await Promise.all([writeValue('business', backup.business), writeValue('inflatables', { inflatables: backup.inflatables }), writeValue('contracts', backup.history), writeValue('pendingContracts', Array.isArray(backup.pending) ? backup.pending : []), writeValue('contract', draft)])
      setBusiness(backup.business); setInflatables(backup.inflatables); setHistory(backup.history); setPending(Array.isArray(backup.pending) ? backup.pending : []); setContract(draft); setPage('history'); setError('')
    } catch { setError('No se pudo restaurar el respaldo. Selecciona un archivo JSON válido de InflaTEpe Local.') }
  }

  async function generatePdf(stage: 'contract' | 'delivery') {
    const item = inflatables.find(value => value.id === contract.selected)
    if (!item || !contract.client.trim() || !contract.total.trim()) { showPdfError('Selecciona un inflable e indica el cliente y el precio total.'); return }
    if (paid > total) { showPdfError('Los pagos registrados superan el total del servicio. Revisa los importes.'); return }
    setError('')
    setGenerating(true)
    await new Promise(resolve => window.setTimeout(resolve, 80))
    try {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
    const left = 15
    let y = 18
    const ensure = (height: number) => { if (y + height > 278) { pdf.addPage(); y = 18; header(true) } }
    const header = (continued = false) => {
      pdf.setFillColor(235, 244, 253); pdf.rect(0, 0, 210, 35, 'F')
      if (business.logo) { try { pdf.addImage(business.logo, 'JPEG', 15, 6, 22, 22, undefined, 'FAST') } catch { /* ignore invalid optional logo */ } }
      pdf.setTextColor(31, 75, 120); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(continued ? 13 : 18)
      pdf.text((business.name || 'Contrato de renta').slice(0, 48), business.logo ? 43 : 15, 17)
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text(continued ? 'Contrato de renta · continuación' : 'Contrato digital de renta de inflable', business.logo ? 43 : 15, 25)
      y = 44
    }
    const section = (title: string) => { ensure(14); pdf.setFillColor(239, 245, 251); pdf.roundedRect(left, y - 5, 180, 10, 2, 2, 'F'); pdf.setTextColor(36, 83, 130); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.text(title.toUpperCase(), left + 3, y + 1); y += 13 }
    const line = (label: string, value: string) => {
      const wrapped = pdf.splitTextToSize(value || 'No especificado', 120)
      ensure(Math.max(9, wrapped.length * 5 + 3))
      pdf.setTextColor(55, 68, 83); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.text(label, left + 2, y)
      pdf.setFont('helvetica', 'normal'); pdf.text(wrapped, 68, y); y += Math.max(7, wrapped.length * 4.5)
    }
    const signature = (label: string, data: string) => {
      ensure(34); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.text(label, left + 2, y)
      if (data) { try { pdf.addImage(data, 'PNG', left + 2, y + 2, 65, 19, undefined, 'FAST') } catch { /* ignore */ } }
      pdf.setDrawColor(140); pdf.line(left + 2, y + 25, left + 72, y + 25); y += 32
    }
    header()
    pdf.setTextColor(35, 54, 76); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(15)
    pdf.text(stage === 'contract' ? 'CONTRATO DE RENTA' : 'CONSTANCIA DE ENTREGA', left, y); y += 12
    line('Cliente:', contract.client); line('Teléfono:', contract.phone); line('Identificación:', contract.identification)
    section('Datos del servicio')
    line('Inflable:', item.name); line('Inicio:', contract.startAt ? new Date(contract.startAt).toLocaleString('es-MX') : 'No especificado'); line('Finalización:', contract.endAt ? new Date(contract.endAt).toLocaleString('es-MX') : 'No especificada'); line('Domicilio:', contract.address)
    section('Resumen económico')
    line('Precio del servicio:', currency(money(contract.total)))
    line('Cargo por flete:', currency(money(contract.freight)))
    line('Total:', currency(total))
    line('Pagos registrados:', currency(paid))
    line('Saldo pendiente:', currency(balance))
    if (contract.additionalHourRate) line('Hora adicional:', currency(money(contract.additionalHourRate)))
    if (contract.payments.length) {
      section('Registro manual de pagos')
      contract.payments.forEach((payment, index) => line('Pago ' + (index + 1) + ':', currency(money(payment.amount)) + ' · ' + dateText(payment.date) + ' · ' + payment.method + (payment.reference ? ' · Ref. ' + payment.reference : '')))
    }
    section('Condiciones de renta y seguridad')
    const clauses = [
      'El cliente se compromete a cubrir el precio acordado. Los anticipos y pagos se registran únicamente cuando el rentador confirma manualmente su recepción.',
      'Cualquier extensión del horario deberá acordarse previamente y podrá generar el cargo por hora adicional indicado en este contrato.',
      'El cliente deberá permitir la entrega y devolución del inflable y sus accesorios en las condiciones acordadas. Los daños deberán documentarse y revisarse entre las partes para determinar su reparación o costo.',
      'El inflable deberá utilizarse bajo supervisión adulta, respetando la capacidad, las instrucciones de uso, el anclaje y las condiciones climáticas seguras. Suspender el uso ante lluvia, viento fuerte, tormenta eléctrica o condiciones inseguras.',
      'No introducir alimentos, bebidas, objetos punzocortantes, calzado ni objetos que puedan dañar el inflable. Mantener alejados animales y fuentes de calor.',
      'El cliente deberá revisar el área de instalación y mantener a los menores supervisados durante todo el servicio. Los objetos personales son responsabilidad de sus propietarios.',
      'Cualquier cargo adicional por flete, daños, limpieza extraordinaria o extensión deberá explicarse y acordarse con el cliente; este documento no elimina las responsabilidades que establezca la legislación aplicable.'
    ]
    clauses.forEach((clause, index) => { const lines = pdf.splitTextToSize((index + 1) + '. ' + clause, 174); ensure(lines.length * 4.5 + 4); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(55, 68, 83); pdf.text(lines, left + 2, y); y += lines.length * 4.5 + 4 })
    if (stage === 'contract') { section('Accesorios y observaciones'); line('Accesorios:', contract.accessories); line('Observaciones:', contract.notes) }
    if (stage === 'delivery') {
      section('Constancia de entrega')
      line('Entrega confirmada:', contract.deliveryConfirmed ? 'Sí' : 'Pendiente de confirmar')
      line('Accesorios entregados:', contract.deliveredAccessories || contract.accessories)
      line('Estado y observaciones:', contract.deliveryNotes)
      if (contract.deliveryPhoto) { ensure(48); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.text('Fotografía del inflable instalado', left + 2, y); try { pdf.addImage(contract.deliveryPhoto, 'JPEG', left + 2, y + 3, 75, 38, undefined, 'FAST') } catch { /* ignore optional evidence */ } y += 45 }
      signature('Firma al recibir el inflable', contract.deliverySignature)
    }
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(6.5); pdf.setTextColor(155, 163, 174); pdf.text('Automatizacion documental desarrollada por Angel Tepetitla · InflaTEpe', 105, 289, { align: 'center' })
    if (stage === 'contract') savePendingSnapshot()
    const fileName = safePart(item.name) + '-' + safePart(contract.client) + '-' + dateFile(contract.startAt.slice(0, 10)) + (stage === 'delivery' ? '-entrega' : '') + '.pdf'
    const fileBlob = pdf.output('blob')
    const fileUrl = URL.createObjectURL(fileBlob)
    const downloadLink = document.createElement('a')
    downloadLink.href = fileUrl
    downloadLink.download = fileName
    document.body.appendChild(downloadLink)
    downloadLink.click()
    downloadLink.remove()
    setDownloadUrl(oldUrl => { if (oldUrl) URL.revokeObjectURL(oldUrl); return fileUrl })
    setDownloadName(fileName)
    setShowPdfSuccessModal(true)
    setSaved(true)
    if (stage === 'delivery') saveToHistory()
    } catch { showPdfError('No se pudo generar el PDF. Inténtalo nuevamente.') }
    finally { setGenerating(false) }
  }

  return <div className="local-app">
    <header className="app-header">
      <div className="brand"><div className="brand-symbol">{business.logo ? <img src={business.logo} alt="Logotipo"/> : <Waves size={22}/>}</div><div><strong>{business.name.trim() || 'Mi negocio'}</strong><small>HERRAMIENTA LOCAL · OFFLINE</small></div></div>
      <div className="local-pill"><span/> Guardado en este dispositivo</div>
    </header>
    <main className="app-main">
      <div className="page-heading"><div><p className="eyebrow">HERRAMIENTA PARA RENTADORES</p><h1>{page === 'home' ? 'Mi negocio' : page === 'inflatables' ? 'Mis inflables' : page === 'history' ? 'Historial de contratos' : page === 'help' ? 'Ayuda y guía de uso' : 'Generar contrato'}</h1><p className="subheading">{page === 'home' ? 'Configura la información que aparecerá en tus contratos.' : page === 'inflatables' ? 'Registra los inflables que utilizas en tus rentas.' : page === 'history' ? 'Consulta, recupera y respalda tus rentas guardadas.' : page === 'help' ? 'Aprende a utilizar InflaTEpe Local paso a paso.' : 'Prepara el contrato y registra la entrega cuando corresponda.'}</p></div></div>
      <nav className="tabs">
        <button className={page === 'home' ? 'tab active' : 'tab'} onClick={() => setPage('home')}><Building2 size={17}/> Mi negocio</button>
        <button className={page === 'inflatables' ? 'tab active' : 'tab'} onClick={() => setPage('inflatables')}><ImagePlus size={17}/> Mis inflables</button>
        <button className={page === 'contract' ? 'tab active' : 'tab'} onClick={() => setPage('contract')}><FileText size={17}/> Contratos</button>
        <button className={page === 'history' ? 'tab active' : 'tab'} onClick={() => setPage('history')}><Wallet size={17}/> Historial</button>
        <button className={page === 'help' ? 'tab active' : 'tab'} onClick={() => setPage('help')}><HelpCircle size={17}/> Ayuda</button>
      </nav>
      {error && !showPdfErrorModal && <div className="error-message">{error}<button onClick={() => setError('')} aria-label="Cerrar">×</button></div>}
      {page === 'help' ? <section className="panel contract-panel help-panel">
        <div className="panel-title"><div className="panel-icon"><HelpCircle size={19}/></div><div><h2>Guía rápida para comenzar</h2><p>No necesitas conocimientos técnicos. Sigue estos pasos.</p></div></div>
        <div className="help-callout"><strong>¿Qué es InflaTEpe Local?</strong><p>Es una herramienta gratuita para organizar la renta de tus inflables, preparar contratos, registrar entregas y consultar tus rentas. Funciona en este dispositivo y puede utilizarse sin conexión después de cargar la aplicación.</p></div>
        <div className="help-section"><h3>1. Configura tu negocio</h3><ol><li>Entra en <strong>Mi negocio</strong>.</li><li>Escribe el nombre que quieres mostrar en tus contratos.</li><li>Si tienes logotipo, selecciónalo desde tu celular. Es opcional.</li><li>Presiona <strong>Continuar</strong>.</li></ol></div>
        <div className="help-section"><h3>2. Registra tus inflables</h3><ol><li>Abre <strong>Mis inflables</strong>.</li><li>Escribe un nombre fácil de identificar, por ejemplo: Castillo azul.</li><li>Agrega una fotografía si lo deseas y guarda.</li><li>Repite para cada inflable. Después podrás seleccionarlos al crear una renta.</li></ol></div>
        <div className="help-section"><h3>3. Crea y descarga un contrato</h3><ol><li>Entra en <strong>Contratos</strong> y selecciona el inflable.</li><li>Captura el nombre y teléfono del cliente, fecha, horario y domicilio.</li><li>Indica el precio, flete y tarifa por hora adicional cuando aplique.</li><li>Registra anticipos o pagos que ya hayas recibido en <strong>Agregar pago</strong>. El saldo se calcula automáticamente.</li><li>Presiona <strong>Descargar contrato PDF</strong> si solo quieres enviar el contrato. Esto no confirma que ya entregaste el inflable.</li></ol></div>
        <div className="help-section"><h3>4. Registra la entrega</h3><ol><li>Cuando el inflable ya esté instalado, agrega una fotografía de evidencia si la necesitas.</li><li>Puedes guardar imágenes del INE del cliente como referencia local. Son opcionales y no se agregan al PDF.</li><li>Marca la casilla de confirmación de entrega.</li><li>Registra los accesorios entregados y observaciones.</li><li>Captura la firma de recepción del cliente.</li><li>Descarga la <strong>Constancia de entrega</strong>. Al generar la descarga, la renta se mueve al historial automáticamente.</li></ol><p>El estado será Liquidado si el saldo es cero o menor; de lo contrario quedará como Entregado.</p></div>
        <div className="help-section"><h3>5. Contratos pendientes e historial</h3><ul><li>Si empiezas otro contrato antes de terminar el actual, la aplicación puede conservarlo en <strong>Pendientes</strong>.</li><li>Desde <strong>Historial</strong> puedes buscar por cliente o inflable, cambiar el estado, abrir un registro para generar documentos o eliminarlo.</li><li>Eliminar un registro del historial no se puede deshacer, por eso conviene exportar un respaldo antes.</li></ul></div>
        <div className="help-section"><h3>6. Respalda o restaura tu información</h3><ul><li>En Historial presiona <strong>Exportar respaldo</strong>. Se descargan un archivo JSON y un resumen PDF.</li><li>El <strong>JSON</strong> es el respaldo real: contiene los datos necesarios para restaurar la aplicación.</li><li>El <strong>PDF</strong> solo sirve para leer un resumen; no restaura información.</li><li>Para recuperar datos, presiona <strong>Restaurar respaldo</strong> y selecciona el JSON. La restauración reemplaza los datos actuales del dispositivo.</li></ul></div>
        <div className="help-warning"><strong>Cuida tu información</strong><p>Los datos se guardan localmente en el dispositivo y no se sincronizan automáticamente con otros celulares. Si borras los datos del navegador, cambias de dispositivo o desinstalas la aplicación, podrías perderlos. Exporta respaldos con frecuencia y guárdalos en un lugar privado: pueden contener teléfonos, identificaciones, firmas y fotografías.</p></div>
        <div className="help-section"><h3>Preguntas frecuentes</h3><details><summary>¿La aplicación tiene costo?</summary><p>No. InflaTEpe Local es gratuita. No necesitas pagar para utilizar sus funciones.</p></details><details><summary>¿Necesito internet?</summary><p>Después de instalar o cargar la aplicación por primera vez, sus funciones principales pueden utilizarse sin conexión. Para actualizarla o volver a cargarla puede ser necesario internet.</p></details><details><summary>¿Puedo usar la misma información en dos celulares?</summary><p>No se sincroniza automáticamente. Debes exportar el respaldo JSON de un dispositivo y restaurarlo en el otro.</p></details><details><summary>¿La aplicación cobra a mis clientes?</summary><p>No. Solo permite registrar manualmente los pagos que tú confirmes haber recibido. No procesa cobros ni transferencias.</p></details><details><summary>¿Dónde encuentro mis archivos?</summary><p>Normalmente se guardan en la carpeta Descargas del celular o del navegador. El navegador puede mostrar una notificación al terminar.</p></details></div>
        <div className="help-donation-card"><div className="donation-heart"><Heart size={22}/></div><div><h3>InflaTEpe Local es gratis</h3><p>Esta aplicación se creó para ayudar a quienes rentan inflables. Si te resulta útil y deseas apoyar su mantenimiento y desarrollo, puedes hacer una donación voluntaria. No es obligatoria y no desbloquea funciones.</p><button className="primary-button" onClick={() => { setCopiedDonationField(''); setShowDonationModal(true) }}><Heart size={17}/> Quiero apoyar con una donación</button></div></div>
      </section> : page === 'history' ? <section className="panel contract-panel"><div className="panel-title"><div className="panel-icon"><FileText size={19}/></div><div><h2>Historial local</h2><p>{history.length} contratos guardados en este dispositivo. {storageInfo}</p></div></div><div className="history-toolbar"><input value={historySearch} onChange={e => setHistorySearch(e.target.value)} placeholder="Buscar por cliente o inflable"/><button className="secondary-button" onClick={exportBackup}><Download size={16}/> Exportar respaldo</button><label className="secondary-button">Restaurar respaldo<input type="file" accept="application/json,.json" hidden onChange={e => importBackup(e.target.files?.[0])}/></label></div>{history.length === 0 ? <div className="empty-state"><FileText size={30}/><strong>Aún no hay contratos guardados</strong><span>Guarda una renta desde la pestaña Contrato para verla aquí.</span></div> : <div className="history-list">{history.filter(record => (record.data.client + ' ' + (inflatables.find(item => item.id === record.data.selected)?.name ?? '')).toLowerCase().includes(historySearch.toLowerCase())).map(record => <article className="history-card" key={record.id}><div className="history-card-main"><strong>{record.data.client || 'Cliente sin nombre'}</strong><span>{inflatables.find(item => item.id === record.data.selected)?.name ?? 'Inflable no disponible'} · {new Date(record.data.startAt).toLocaleString('es-MX')}</span><b>{currency(money(record.data.total) + money(record.data.freight))}</b></div><select aria-label="Estado del contrato" value={record.status} onChange={e => changeRecordStatus(record.id, e.target.value as SavedContract['status'])}><option value="pendiente">Pendiente</option><option value="entregado">Entregado</option><option value="liquidado">Liquidado</option><option value="cancelado">Cancelado</option></select><div className="history-actions"><button className="secondary-button" onClick={() => restoreRecord(record)}>Abrir / generar PDF</button><button className="delete-button" onClick={() => deleteRecord(record.id)} aria-label="Eliminar contrato"><Trash2 size={17}/></button></div></article>)}</div>}<p className="backup-note">El respaldo contiene datos personales, fotografías de INE, firmas y evidencias. Guárdalo en un lugar privado.</p></section> : page === 'home' ? <section className="panel contract-panel">
        <div className="panel-title"><div className="panel-icon"><Building2 size={19}/></div><div><h2>Datos de mi negocio</h2><p>Esta información aparecerá en la cabecera de tus contratos.</p></div></div>
        <label className="business-field">Nombre del negocio<input value={business.name} onChange={e => setBusiness({ ...business, name: e.target.value })} placeholder="Ej. Diversiones Cris" maxLength={70}/></label>
        <div className="section-divider"><h3>Logotipo</h3><p>Opcional. Se guarda únicamente en este dispositivo.</p></div>
        <PhotoField title="Logotipo del negocio" value={business.logo} onSelect={f=>chooseImage(f,v=>setBusiness(old=>({...old,logo:v})),700)} onRemove={()=>setBusiness(old=>({...old,logo:''}))} onPreview={showImagePreview} filename="Logotipo_InflaTEpe.jpg"/>
        <button className="primary-button" onClick={() => setPage('inflatables')}>Continuar <ChevronRight size={17}/></button>
      </section> : page === 'inflatables' ? <section className="two-column">
        <form className="panel form-panel" onSubmit={addInflatable}>
          <div className="panel-title"><div className="panel-icon"><Plus size={19}/></div><div><h2>Agregar inflable</h2><p>Nombre y fotografía opcional.</p></div></div>
          <label>Nombre del inflable<input value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Castillo azul" required maxLength={70}/></label>
          <label>Fotografía (opcional)<input type="file" accept="image/*" capture="environment" onChange={e => chooseImage(e.target.files?.[0], setPhoto, 1200)}/></label>
          {photo && <div className="photo-field-actions"><button type="button" className="photo-thumb-button" onClick={()=>showImagePreview(photo,'Fotografía del inflable')}><img className="photo-preview" src={photo} alt="Vista previa del inflable"/><span>Ver imagen</span></button><button type="button" className="secondary-button" onClick={()=>downloadImage(photo,'Foto_inflable.jpg')}><Download size={15}/> Descargar imagen</button><button type="button" className="quiet-button" onClick={()=>setPhoto('')}><Trash2 size={15}/> Eliminar</button></div>}
          <button className="primary-button" type="submit"><Plus size={17}/> Guardar inflable</button>
        </form>
        <section className="panel list-panel"><div className="panel-title"><div className="panel-icon"><ImagePlus size={19}/></div><div><h2>Mis inflables</h2><p>{inflatables.length} registrados en este dispositivo.</p></div></div>
          {inflatables.length === 0 ? <div className="empty-state"><ImagePlus size={30}/><strong>Aún no agregas inflables</strong><span>Registra el primero usando el formulario.</span></div> : <div className="inflatable-list">{inflatables.map(item => <article className="inflatable-item" key={item.id}>{item.photo ? <img src={item.photo} alt={item.name}/> : <div className="no-photo"><Waves size={22}/></div>}<strong>{item.name}</strong><button className="delete-button" aria-label={'Eliminar ' + item.name} onClick={() => { if (confirm('¿Eliminar ' + item.name + '?')) persist(inflatables.filter(value => value.id !== item.id)) }}><Trash2 size={17}/></button></article>)}</div>}
          <button className="secondary-button full-button" onClick={() => setPage('contract')} disabled={!inflatables.length}>Crear contrato <ChevronRight size={17}/></button>
        </section>
      </section> : <section className="panel contract-panel">
        <div className="contract-top-actions"><div><span className="eyebrow">GESTIÓN DE RENTAS</span><strong>{activePendingId ? 'Editando contrato pendiente' : 'Nuevo contrato'}</strong></div><button type="button" className="secondary-button" onClick={startNewContract}><Plus size={16}/> Limpiar formulario / Crear nuevo contrato</button></div>
        {pending.length > 0 && <div className="pending-strip"><div className="pending-strip-heading"><strong>Pendientes de entrega ({pending.length})</strong><span>Selecciona un contrato para continuar con su entrega.</span></div><label className="pending-select-label">Contratos pendientes<select value="" onChange={event => { const record = pending.find(item => item.id === event.target.value); if (record) openPending(record) }}><option value="">Selecciona inflable · cliente · fecha</option>{pending.map(record => <option key={record.id} value={record.id}>{inflatables.find(item => item.id === record.data.selected)?.name || 'Inflable'} · {record.data.client || 'Sin cliente'} · {dateText((record.data.startAt || record.createdAt).slice(0,10))}</option>)}</select></label></div>}
        <div className="panel-title"><div className="panel-icon"><FileText size={19}/></div><div><h2>Datos del contrato</h2><p>Primero genera el contrato. Cuando lo entregues, registra la evidencia y firma.</p></div></div>
        <div className="form-grid">
          <label className="wide">Inflable contratado<select value={contract.selected} onChange={e => update('selected', e.target.value)}><option value="">Selecciona un inflable</option>{inflatables.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Nombre del cliente<input value={contract.client} onChange={e => update('client', e.target.value)} placeholder="Nombre completo"/></label>
          <label>Teléfono<input value={contract.phone} onChange={e => update('phone', e.target.value)} inputMode="tel" placeholder="Teléfono de contacto"/></label>
          <label>Identificación (opcional)<input value={contract.identification} onChange={e => update('identification', e.target.value)} placeholder="Número o tipo de identificación"/></label>
          <label>Inicio del servicio<input type="datetime-local" value={contract.startAt} onChange={e => update('startAt', e.target.value)}/></label>
          <label>Finalización del servicio<input type="datetime-local" value={contract.endAt} onChange={e => update('endAt', e.target.value)}/></label>
          <label className="wide">Domicilio del evento<input value={contract.address} onChange={e => update('address', e.target.value)} placeholder="Calle, número, colonia y municipio"/></label>
          <label>Precio del servicio (MXN)<input type="number" min="0" step="0.01" value={contract.total} onChange={e => update('total', e.target.value)} placeholder="0.00"/></label>
          <label>Cargo de flete (MXN)<input type="number" min="0" step="0.01" value={contract.freight} onChange={e => update('freight', e.target.value)} placeholder="0.00"/></label>
          <label>Hora adicional (MXN)<input type="number" min="0" step="0.01" value={contract.additionalHourRate} onChange={e => update('additionalHourRate', e.target.value)} placeholder="0.00"/></label>
          <label className="wide">Accesorios incluidos<textarea value={contract.accessories} onChange={e => update('accessories', e.target.value)} placeholder="Ej. extensión eléctrica, lona, tapete..." rows={2}/></label>
          <label className="wide">Observaciones<textarea value={contract.notes} onChange={e => update('notes', e.target.value)} placeholder="Acuerdos particulares..." rows={2}/></label>
        </div>
        <div className="section-divider"><h3><Wallet size={15}/> Pagos registrados manualmente</h3><p>Registra los abonos confirmados y consulta el saldo.</p></div>
        <div className="payment-summary">
          {contract.payments.length === 0 ? <div className="payment-empty">Aún no hay pagos registrados.</div> : contract.payments.length === 1 ? <article className="payment-single"><div><strong>Pago recibido</strong><span>{dateText(contract.payments[0].date)} · {contract.payments[0].method}</span></div><strong>{currency(money(contract.payments[0].amount))}</strong></article> : <div className="payment-mini-grid">{contract.payments.map((payment, index) => <article className="payment-mini" key={payment.id}><strong>Abono {index + 1}</strong><b>{currency(money(payment.amount))}</b><span>{dateText(payment.date)}</span><small>{payment.method}</small></article>)}</div>}
          <button className="secondary-button" onClick={() => setShowPaymentsModal(true)}><Wallet size={16}/> {contract.payments.length ? 'Administrar pagos' : 'Agregar pago'}</button>
        </div>
        <div className="balance-card"><div><span>Total</span><strong>{currency(total)}</strong></div><div><span>Pagado</span><strong>{currency(paid)}</strong></div><div><span>Saldo pendiente</span><strong className={balance > 0 ? 'balance-due' : 'balance-clear'}>{currency(balance)}</strong></div></div>
        <div className="contract-download-section"><div><strong>¿Solo necesitas enviar el contrato?</strong><span>Descarga el documento sin registrar la entrega del inflable.</span></div><button className="primary-button" onClick={() => generatePdf('contract')} disabled={!inflatables.length || generating}><Download size={17}/> Descargar contrato PDF</button></div>
        <div className="section-divider"><h3>Fotografía de evidencia</h3><p>Agrega una foto del inflable ya instalado en el domicilio del cliente.</p></div>
        <label className="upload-card"><Camera size={21}/><strong>{contract.deliveryPhoto ? 'Cambiar foto de instalación' : 'Agregar foto del inflable instalado'}</strong><span>Tomar foto o elegir una imagen del dispositivo.</span><input type="file" accept="image/*" capture="environment" onChange={e => chooseImage(e.target.files?.[0], value => update('deliveryPhoto', value), 1400)}/>{contract.deliveryPhoto && <img src={contract.deliveryPhoto} alt="Inflable instalado en el evento"/>}</label>
        {contract.deliveryPhoto && <button className="quiet-button" onClick={() => update('deliveryPhoto', '')}>Quitar fotografía</button>}
        <div className="section-divider"><h3>Identificación del cliente (opcional)</h3><p>Las imágenes quedan en este dispositivo y no se agregan al PDF generado.</p></div>
        <div className="upload-grid">
          <label className="upload-card"><Camera size={21}/><strong>INE · Frente</strong><span>{contract.ineFront ? 'Imagen agregada · tocar para cambiar' : 'Tomar foto o elegir archivo'}</span><input type="file" accept="image/*" capture="environment" onChange={e => chooseImage(e.target.files?.[0], value => update('ineFront', value))}/>{contract.ineFront && <img src={contract.ineFront} alt="INE frente"/>}</label>
          <label className="upload-card"><Camera size={21}/><strong>INE · Reverso</strong><span>{contract.ineBack ? 'Imagen agregada · tocar para cambiar' : 'Tomar foto o elegir archivo'}</span><input type="file" accept="image/*" capture="environment" onChange={e => chooseImage(e.target.files?.[0], value => update('ineBack', value))}/>{contract.ineBack && <img src={contract.ineBack} alt="INE reverso"/>}</label>
        </div>
        <div className="section-divider"><h3><Truck size={15}/> Constancia de entrega</h3><p>Completa esta sección cuando el inflable ya esté instalado y entregado.</p></div>
        <label className="delivery-check"><input type="checkbox" checked={contract.deliveryConfirmed} onChange={e => update('deliveryConfirmed', e.target.checked)}/> Confirmo que el inflable fue entregado al cliente</label>
        <div className="form-grid">
          <label className="wide">Accesorios entregados<textarea value={contract.deliveredAccessories} onChange={e => update('deliveredAccessories', e.target.value)} placeholder="Confirma qué accesorios se dejaron..." rows={2}/></label>
          <label className="wide">Estado del inflable y observaciones de entrega<textarea value={contract.deliveryNotes} onChange={e => update('deliveryNotes', e.target.value)} placeholder="Estado al entregar, evidencia o detalles..." rows={2}/></label>
        </div>
        <div className="section-divider"><h3><ShieldCheck size={15}/> Firma de recepción</h3><p>Al final de la entrega, solicita al cliente firmar la recepción del inflable.</p></div>
        {contract.deliverySignature ? <div className="signature-confirmed"><CheckCircle2 size={17}/> Firma del cliente guardada en este dispositivo.</div> : <p className="section-divider">Aún no se ha capturado la firma del cliente.</p>}
        {contract.deliverySignature && <div className="photo-field-actions"><button type="button" className="photo-thumb-button" onClick={()=>showImagePreview(contract.deliverySignature,'Firma del cliente')}><img src={contract.deliverySignature} alt="Firma del cliente" style={{display:'block',width:'100%',maxWidth:420,height:110,objectFit:'contain',border:'1px solid #e3eaf2',borderRadius:9,background:'#fff'}}/><span>Ver firma</span></button><button type="button" className="secondary-button" onClick={()=>downloadImage(contract.deliverySignature,'Firma_cliente.png')}><Download size={15}/> Descargar firma</button><button type="button" className="quiet-button" onClick={()=>{if(confirm('¿Eliminar la firma del cliente?'))update('deliverySignature','')}}><Trash2 size={15}/> Eliminar</button></div>}
        <button type="button" className="secondary-button signature-open" onClick={() => { setSignatureDraft(contract.deliverySignature); setShowSignatureModal(true) }}>{contract.deliverySignature ? 'Volver a firmar' : 'Capturar firma del cliente'}</button>
        
        <div className="contract-actions"><button className="secondary-button" onClick={startNewContract}><Plus size={17}/> Crear nuevo contrato</button><button className="primary-button" onClick={() => generatePdf('delivery')} disabled={!inflatables.length || !contract.deliveryConfirmed || generating}><CheckCircle2 size={17}/> Descargar constancia de entrega</button></div>
        {generating && <div className="download-status"><span className="spinner"/> Preparando y descargando PDF…</div>}
        {saved && !generating && <div className="success-message"><CheckCircle2 size={18}/> PDF generado. Revisa tus descargas.</div>}
      </section>}
      {previewImage && <div className="modal-backdrop" role="presentation" onClick={e=>{if(e.target===e.currentTarget)setPreviewImage(null)}}><section className="modal-card image-preview-modal" role="dialog" aria-modal="true"><div className="modal-heading"><h2>{previewImage.title}</h2><button className="modal-close" onClick={()=>setPreviewImage(null)}>×</button></div><img className="image-preview-large" src={previewImage.src} alt={previewImage.title}/><div className="modal-actions"><button className="secondary-button" onClick={()=>downloadImage(previewImage.src,safePart(previewImage.title)+'.jpg')}><Download size={16}/> Descargar imagen</button><button className="primary-button" onClick={()=>setPreviewImage(null)}>Cerrar</button></div></section></div>}
      {showDonationModal && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShowDonationModal(false) }}><section className="modal-card donation-modal" role="dialog" aria-modal="true" aria-labelledby="donation-title"><div className="modal-heading"><div><h2 id="donation-title">Apoya InflaTEpe Local</h2><p>La aplicación es gratuita. Tu apoyo es voluntario y ayuda a continuar mejorándola.</p></div><button className="modal-close" onClick={() => setShowDonationModal(false)} aria-label="Cerrar"><X size={19}/></button></div><div className="donation-thanks"><Heart size={24}/><strong>¡Gracias por apoyar este proyecto!</strong><span>No hay pagos obligatorios ni funciones bloqueadas.</span></div><div className="donation-account"><span>Banco / plataforma</span><strong>Mercado Pago</strong><button type="button" onClick={() => copyDonationValue('banco','Mercado Pago')}><Copy size={15}/>{copiedDonationField === 'banco' ? 'Copiado' : 'Copiar'}</button></div><div className="donation-account"><span>Nombre del titular</span><strong>Angel Tepetitla</strong><button type="button" onClick={() => copyDonationValue('titular','Angel Tepetitla')}><Copy size={15}/>{copiedDonationField === 'titular' ? 'Copiado' : 'Copiar'}</button></div><div className="donation-account"><span>Número de cuenta para transferencia</span><strong className="donation-account-number">722969010889444076</strong><button type="button" onClick={() => copyDonationValue('cuenta','722969010889444076')}><Copy size={15}/>{copiedDonationField === 'cuenta' ? 'Copiado' : 'Copiar'}</button></div><p className="donation-security-note">Antes de confirmar una transferencia, verifica que el banco muestre el nombre del titular correcto. Nunca compartas contraseñas ni códigos de seguridad.</p><div className="modal-actions"><button className="primary-button" onClick={() => setShowDonationModal(false)}>Cerrar</button></div></section></div>}
      {showPdfSuccessModal && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShowPdfSuccessModal(false) }}><section className="modal-card pdf-success-modal" role="dialog" aria-modal="true" aria-labelledby="pdf-success-title"><div className="pdf-success-icon"><CheckCircle2 size={27}/></div><div className="modal-heading pdf-success-heading"><div><h2 id="pdf-success-title">¡PDF descargado!</h2><p>El archivo se envió a las descargas de tu dispositivo.</p></div><button className="modal-close" onClick={() => setShowPdfSuccessModal(false)} aria-label="Cerrar">×</button></div><div className="download-file-name"><FileText size={18}/><span>{downloadName}</span></div><p className="pdf-success-hint">Si no lo encuentras, revisa la carpeta <strong>Descargas</strong> de tu celular o navegador.</p><div className="modal-actions pdf-success-actions"><a className="secondary-button" href={downloadUrl} target="_blank" rel="noopener noreferrer">Abrir PDF</a><a className="primary-button" href={downloadUrl} download={downloadName}><Download size={16}/> Descargar otra vez</a></div></section></div>}
      {showBackupSuccessModal && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShowBackupSuccessModal(false) }}><section className="modal-card pdf-success-modal" role="dialog" aria-modal="true" aria-labelledby="backup-success-title"><div className="pdf-success-icon"><CheckCircle2 size={27}/></div><div className="modal-heading pdf-success-heading"><div><h2 id="backup-success-title">¡Respaldo descargado!</h2><p>Se generaron dos archivos en las descargas de tu dispositivo.</p></div><button className="modal-close" onClick={() => setShowBackupSuccessModal(false)} aria-label="Cerrar">×</button></div><div className="download-file-name"><FileText size={18}/><span>{backupDownloadName}</span></div><p className="pdf-success-hint">Este archivo conserva los datos para restaurar InflaTEpe.</p><div className="download-file-name"><FileText size={18}/><span>{backupSummaryName}</span></div><p className="pdf-success-hint">Este PDF es un resumen legible; no sirve para restaurar los datos.</p><div className="modal-actions pdf-success-actions"><a className="secondary-button" href={backupSummaryUrl} target="_blank" rel="noopener noreferrer">Abrir resumen PDF</a><a className="primary-button" href={backupDownloadUrl} download={backupDownloadName}><Download size={16}/> Descargar respaldo otra vez</a></div></section></div>}
      {showPdfErrorModal && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) { setShowPdfErrorModal(false); setError('') } }}><section className="modal-card pdf-error-modal" role="alertdialog" aria-modal="true" aria-labelledby="pdf-error-title"><div className="modal-heading"><div><h2 id="pdf-error-title">No se pudo generar el PDF</h2><p>Revisa lo siguiente antes de volver a intentarlo.</p></div><button className="modal-close" onClick={() => { setShowPdfErrorModal(false); setError('') }} aria-label="Cerrar">×</button></div><p className="pdf-error-message">{error}</p><div className="modal-actions"><button type="button" className="primary-button" onClick={() => { setShowPdfErrorModal(false); setError('') }}>Entendido</button></div></section></div>}
      {showSignatureModal && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShowSignatureModal(false) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="signature-modal-title"><div className="modal-heading"><div><h2 id="signature-modal-title">Firma de recepción</h2><p>Solicita al cliente que firme dentro del recuadro.</p></div><button className="modal-close" onClick={() => setShowSignatureModal(false)} aria-label="Cerrar">×</button></div><SignaturePad value={signatureDraft} onChange={setSignatureDraft} label="Firma del cliente al recibir el inflable"/><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowSignatureModal(false)}>Cancelar</button><button type="button" className="primary-button" onClick={() => { update('deliverySignature', signatureDraft); setShowSignatureModal(false) }} disabled={!signatureDraft}>Guardar firma</button></div></section></div>}
      {showPaymentsModal && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShowPaymentsModal(false) }}><section className="modal-card payments-modal" role="dialog" aria-modal="true" aria-labelledby="payments-modal-title"><div className="modal-heading"><div><h2 id="payments-modal-title">Administrar pagos</h2><p>Agrega o corrige los abonos que ya recibiste.</p></div><button className="modal-close" onClick={() => setShowPaymentsModal(false)} aria-label="Cerrar">×</button></div><div className="payment-list">{contract.payments.map((payment, index) => <div className="payment-card" key={payment.id}><div className="payment-heading"><strong>Abono {index + 1}</strong><button className="delete-button" onClick={() => update('payments', contract.payments.filter(item => item.id !== payment.id))} aria-label="Eliminar pago"><Trash2 size={16}/></button></div><div className="form-grid"><label>Importe (MXN)<input type="number" min="0" step="0.01" value={payment.amount} onChange={e => updatePayment(payment.id, 'amount', e.target.value)} placeholder="0.00"/></label><label>Fecha<input type="date" value={payment.date} onChange={e => updatePayment(payment.id, 'date', e.target.value)}/></label><label>Forma de pago<select value={payment.method} onChange={e => updatePayment(payment.id, 'method', e.target.value)}><option>Efectivo</option><option>Transferencia</option><option>Depósito</option><option>Tarjeta</option><option>Otro</option></select></label><label>Referencia (opcional)<input value={payment.reference} onChange={e => updatePayment(payment.id, 'reference', e.target.value)} placeholder="Folio o nota"/></label></div></div>)}<button className="secondary-button" onClick={addPayment}><Plus size={16}/> Agregar abono</button></div><div className="balance-card"><div><span>Total</span><strong>{currency(total)}</strong></div><div><span>Pagado</span><strong>{currency(paid)}</strong></div><div><span>Saldo pendiente</span><strong className={balance > 0 ? 'balance-due' : 'balance-clear'}>{currency(balance)}</strong></div></div><div className="modal-actions"><button className="primary-button" onClick={() => setShowPaymentsModal(false)}>Listo</button></div></section></div>}
      <footer className="app-footer"><span>{business.name.trim() || 'Datos guardados localmente'} · by Ángel Tepetitla</span><button type="button" className="footer-donation-button" onClick={() => { setCopiedDonationField(''); setShowDonationModal(true) }}><Heart size={15}/> Aplicación gratuita · Apoyar con una donación</button></footer>
    </main>
  </div>
}
