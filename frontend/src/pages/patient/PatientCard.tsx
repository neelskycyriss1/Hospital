import { useState, useRef, useEffect, type ChangeEvent, type CSSProperties, type MouseEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Upload, X, BookOpen, Receipt, PlusCircle, MinusCircle, CheckCircle, Clock, AlertCircle, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { patientMedicalRecordService } from '../../services/patientMedicalRecordService';
import type { PatientFullProfile } from '../../types';

type PatientFormData = {
  name: string;
  address: string;
  age: string;
  sex: string;
  phone: string;
  height: string;
  weight: string;
  bp: string;
  bloodGroup: string;
  allergies: string;
  xrayImage: string | null;
  billAmount: string;
  billDate: string;
  billNotes: string;
};

type PatientFieldKey = keyof Pick<
  PatientFormData,
  'name' | 'address' | 'age' | 'sex' | 'phone' | 'height' | 'weight' | 'bp' | 'bloodGroup' | 'allergies'
>;

type InvoiceItem = {
  id: number;
  description: string;
  quantity: number;
  unitPrice: string;
};

type InvoiceItemField = keyof Pick<InvoiceItem, 'description' | 'quantity' | 'unitPrice'>;

type InputMode = 'draw' | 'type';

type PrescriptionPage = {
  id: number;
  canvasData: string | null;
  text: string;
  inputMode: InputMode;
  penSize: number;
};

type PaymentStatus = 'paid' | 'pending' | 'partial';

interface DrawingCanvasProps {
  page: PrescriptionPage;
  onTextChange: (id: number, t: string) => void;
  onCanvasDataChange: (id: number, d: string | null) => void;
  onModeChange: (id: number, m: InputMode) => void;
  onPenSizeChange: (id: number, s: number) => void;
  onSave: (flush?: { pageId: number; text: string }) => void;
  showSave: boolean;
}

const initialPatientData = (): PatientFormData => ({
  name: '',
  address: '',
  age: '',
  sex: '',
  phone: '',
  height: '',
  weight: '',
  bp: '',
  bloodGroup: '',
  allergies: '',
  xrayImage: null,
  billAmount: '',
  billDate: new Date().toISOString().split('T')[0],
  billNotes: '',
});

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700);
  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 700);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);
  return isMobile;
}

interface PatientCardBookProps {
  patientId?: string;
  profile?: PatientFullProfile | null;
}

export default function PatientCardBook({ patientId, profile }: PatientCardBookProps = {}) {
  const isMobile = useIsMobile();
  const [cardLoaded, setCardLoaded] = useState(false);

  const [isOpen, setIsOpen]               = useState(false);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [isAnimating, setIsAnimating]     = useState(false);
  const [pageDirection, setPageDirection] = useState('next');
  const [bookOpening, setBookOpening]     = useState(false);
  const [justAdded, setJustAdded]         = useState(false);
  const [leftTab, setLeftTab]             = useState('patient');
  const [mobilePanel, setMobilePanel]     = useState('info');

  const [patientData, setPatientData] = useState<PatientFormData>(initialPatientData);

  const [invoiceData, setInvoiceData] = useState({
    invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
    invoiceDate: new Date().toISOString().split('T')[0],
    paymentStatus: 'pending' as PaymentStatus,
    paymentMode: 'cash',
    amountPaid: '',
    notes: '',
  });

  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { id: 1, description: '', quantity: 1, unitPrice: '' },
  ]);

  const addInvoiceItem = () =>
    setInvoiceItems(p => [...p, { id: Date.now(), description: '', quantity: 1, unitPrice: '' }]);
  const removeInvoiceItem = (id: number) => {
    if (invoiceItems.length > 1) setInvoiceItems(p => p.filter(i => i.id !== id));
  };
  const updateInvoiceItem = (id: number, field: InvoiceItemField, value: string | number) =>
    setInvoiceItems(p => p.map(i => (i.id === id ? { ...i, [field]: value } : i)));

  const subtotal = invoiceItems.reduce(
    (s, i) => s + (Number(i.quantity) || 0) * (parseFloat(i.unitPrice) || 0),
    0
  );
  const amountPaidNum = parseFloat(invoiceData.amountPaid) || 0;
  const balanceDue    = subtotal - amountPaidNum;

  const [prescriptionPages, setPrescriptionPages] = useState<PrescriptionPage[]>([
    { id: 1, canvasData: null, text: '', inputMode: 'draw', penSize: 2 },
  ]);
  const totalSpreads = prescriptionPages.length;

  // Populate patient details from 360 profile when opened from doctor/admin
  useEffect(() => {
    if (!profile) return;
    setPatientData(prev => ({
      ...prev,
      name: profile.fullName ?? '',
      phone: profile.phone ?? '',
      age: profile.age != null ? String(profile.age) : '',
      sex: profile.gender === 'MALE' ? 'M' : profile.gender === 'FEMALE' ? 'F' : profile.gender ?? '',
      address: [profile.address, profile.city, profile.state, profile.postalCode].filter(Boolean).join(', ') || '',
      bloodGroup: profile.bloodGroup ?? '',
      allergies: profile.allergies ?? '',
    }));
  }, [profile]);

  useEffect(() => { setCardLoaded(false); }, [patientId]);

  // Load saved card content when opened for a patient from 360 profile
  useEffect(() => {
    if (!patientId || cardLoaded) return;
    let cancelled = false;
    patientMedicalRecordService.getPatientCard(patientId)
      .then(content => {
        if (cancelled || !content) return;
        try {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const pages: PrescriptionPage[] = parsed.map((p: Record<string, unknown>, i: number) => ({
              id: typeof p.id === 'number' ? p.id : Date.now() + i,
              canvasData: typeof p.canvasData === 'string' ? p.canvasData : null,
              text: typeof p.text === 'string' ? p.text : '',
              inputMode: p.inputMode === 'type' ? 'type' : 'draw',
              penSize: typeof p.penSize === 'number' ? p.penSize : 2,
            }));
            setPrescriptionPages(pages);
          }
        } catch (_) { /* ignore invalid saved data */ }
      })
      .finally(() => { if (!cancelled) setCardLoaded(true); });
    return () => { cancelled = true; };
  }, [patientId]);

  const handleSaveCard = (flush?: { pageId: number; text: string }) => {
    if (!patientId) return;
    const merged = !flush ? prescriptionPages : prescriptionPages.map(p => p.id === flush.pageId ? { ...p, text: flush.text } : p);
    const content = JSON.stringify(merged);
    patientMedicalRecordService.savePatientCard(patientId, content)
      .then(() => toast.success('Patient card saved'))
      .catch(() => toast.error('Failed to save patient card'));
  };

  const addPrescriptionPage = () => {
    const np: PrescriptionPage = { id: Date.now(), canvasData: null, text: '', inputMode: 'draw', penSize: 2 };
    setPrescriptionPages(p => [...p, np]);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      const ni = prescriptionPages.length;
      if (!isAnimating) {
        setIsAnimating(true); setPageDirection('next');
        setTimeout(() => { setCurrentSpread(ni); setIsAnimating(false); }, 500);
      }
    }, 300);
  };

  const saveCanvasData = (id: number, d: string | null) =>
    setPrescriptionPages(p => p.map(x => (x.id === id ? { ...x, canvasData: d } : x)));
  const updatePageText = (id: number, t: string) =>
    setPrescriptionPages(p => p.map(x => (x.id === id ? { ...x, text: t } : x)));
  const updatePageMode = (id: number, m: InputMode) =>
    setPrescriptionPages(p => p.map(x => (x.id === id ? { ...x, inputMode: m } : x)));
  const updatePagePenSize = (id: number, s: number) =>
    setPrescriptionPages(p => p.map(x => (x.id === id ? { ...x, penSize: s } : x)));
  const handlePC = (f: keyof PatientFormData, v: string) => setPatientData(p => ({ ...p, [f]: v }));

  const handleXrayUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const r = new FileReader();
      r.onload = ev => {
        const result = ev.target?.result;
        if (typeof result === 'string') {
          setPatientData(p => ({ ...p, xrayImage: result }));
        }
      };
      r.readAsDataURL(file);
    }
  };
  const removeXray = () => setPatientData(p => ({ ...p, xrayImage: null }));

  const openBook = () => {
    if (!isAnimating && !isOpen) {
      setBookOpening(true); setIsAnimating(true);
      setTimeout(() => { setIsOpen(true); setCurrentSpread(0); setBookOpening(false); setIsAnimating(false); }, 900);
    }
  };
  const closeBook = () => {
    if (!isAnimating) {
      setIsAnimating(true);
      setTimeout(() => { setIsOpen(false); setCurrentSpread(0); setIsAnimating(false); }, 600);
    }
  };
  const nextSpread = () => {
    if (currentSpread < totalSpreads - 1 && !isAnimating) {
      setIsAnimating(true); setPageDirection('next');
      setTimeout(() => { setCurrentSpread(p => p + 1); setIsAnimating(false); }, 500);
    }
  };
  const previousSpread = () => {
    if (!isAnimating) {
      if (currentSpread > 0) {
        setIsAnimating(true); setPageDirection('prev');
        setTimeout(() => { setCurrentSpread(p => p - 1); setIsAnimating(false); }, 500);
      } else closeBook();
    }
  };

  // ── Drawing Canvas ───────────────────────────────────────────────────────
  const DrawingCanvas = ({
    page,
    onTextChange,
    onCanvasDataChange,
    onModeChange,
    onPenSizeChange,
    onSave,
    showSave,
  }: DrawingCanvasProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = canvas.getContext('2d');
      if (!context) return;
      setCtx(context);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * 2;
      canvas.height = rect.height * 2;
      context.scale(2, 2);
      if (page.canvasData) {
        const img = new Image();
        img.onload = () => context.drawImage(img, 0, 0, rect.width, rect.height);
        img.src = page.canvasData;
      } else {
        context.fillStyle = 'white';
        context.fillRect(0, 0, rect.width, rect.height);
      }
    }, [page.canvasData]);

    const getPos = (e: MouseEvent | TouchEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const touch = 'touches' in e ? e.touches[0] ?? e.changedTouches[0] : undefined;
      const clientX = touch?.clientX ?? ('clientX' in e ? e.clientX : 0);
      const clientY = touch?.clientY ?? ('clientY' in e ? e.clientY : 0);
      return { x: clientX - rect.left, y: clientY - rect.top };
    };
    const startDrawing = (e: MouseEvent | TouchEvent) => {
      if (!ctx || page.inputMode !== 'draw') return;
      e.preventDefault();
      const { x, y } = getPos(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = '#1a1a2e';
      ctx.lineWidth = page.penSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      setIsDrawing(true);
    };
    const draw = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing || !ctx || page.inputMode !== 'draw') return;
      e.preventDefault();
      const { x, y } = getPos(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    };
    const stopDrawing = () => {
      if (isDrawing && ctx && canvasRef.current) {
        ctx.closePath();
        setIsDrawing(false);
        onCanvasDataChange(page.id, canvasRef.current.toDataURL());
      }
    };
    const clearCanvas = () => {
      if (!ctx || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, rect.width, rect.height);
      onCanvasDataChange(page.id, null);
      if (textareaRef.current) {
        textareaRef.current.value = '';
        onTextChange(page.id, '');
      }
    };
    const toggleMode = () => {
      const nm: InputMode = page.inputMode === 'draw' ? 'type' : 'draw';
      if (page.inputMode === 'type' && textareaRef.current) {
        onTextChange(page.id, textareaRef.current.value);
      }
      onModeChange(page.id, nm);
      if (nm === 'type') setTimeout(() => textareaRef.current?.focus(), 100);
    };

    return (
      <>
        <canvas ref={canvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none',
            cursor: page.inputMode === 'draw' ? 'crosshair' : 'default',
            zIndex: page.inputMode === 'draw' ? 3 : 1,
            pointerEvents: page.inputMode === 'draw' ? 'auto' : 'none' }}
          onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
          onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
        <textarea ref={textareaRef} key={`ta-${page.id}`} defaultValue={page.text}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', resize: 'none', border: 0, outline: 'none',
            zIndex: page.inputMode === 'type' ? 3 : 1, pointerEvents: page.inputMode === 'type' ? 'auto' : 'none',
            padding: '12px', fontSize: '0.88rem', fontFamily: 'Georgia,serif', lineHeight: 1.8, color: '#1a1a2e',
            background: page.inputMode === 'type' ? 'white' : 'transparent', boxSizing: 'border-box' }}
          onBlur={() => textareaRef.current && onTextChange(page.id, textareaRef.current.value)}
          placeholder="Type prescription here..." />
        <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center',
          padding: '6px 10px', borderRadius: 12, zIndex: 20,
          background: 'rgba(255,255,255,0.97)', boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          border: '1px solid rgba(0,0,0,0.08)', maxWidth: 'calc(100% - 16px)' }}>
          <button onClick={toggleMode}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '5px 11px', border: 'none', borderRadius: 6, cursor: 'pointer',
              fontSize: '0.72rem', fontWeight: 700, color: 'white', fontFamily: 'Georgia,serif', whiteSpace: 'nowrap',
              background: page.inputMode === 'type' ? '#1a1a2e' : '#3b82f6' }}>
            {page.inputMode === 'draw' ? '⌨ Type' : '✏ Draw'}
          </button>
          {showSave && onSave && (
            <button onClick={() => {
              if (page.inputMode === 'type' && textareaRef.current) onSave({ pageId: page.id, text: textareaRef.current.value });
              else onSave();
            }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '5px 11px', border: 'none', borderRadius: 6, cursor: 'pointer',
                fontSize: '0.72rem', fontWeight: 700, color: 'white', fontFamily: 'Georgia,serif', whiteSpace: 'nowrap', background: '#059669' }}>
              <Save size={12} /> Save
            </button>
          )}
          {page.inputMode === 'draw' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: '0.62rem', fontWeight: 600, color: '#374151' }}>Pen</span>
              <input type="range" min="1" max="10" value={page.penSize}
                onChange={e => onPenSizeChange(page.id, Number(e.target.value))}
                style={{ width: 46, cursor: 'pointer' }} />
              <span style={{ fontSize: '0.62rem', fontWeight: 600, color: '#374151', minWidth: 12 }}>{page.penSize}</span>
            </div>
          )}
          <button onClick={clearCanvas}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '5px 10px', border: 'none', borderRadius: 6, cursor: 'pointer',
              fontSize: '0.72rem', fontWeight: 700, color: 'white', background: '#ef4444', fontFamily: 'Georgia,serif' }}>
            <Trash2 size={11} /> Clear
          </button>
        </div>
      </>
    );
  };

  // ── Status config ────────────────────────────────────────────────────────
  const SC: Record<
    PaymentStatus,
    { color: string; bg: string; border: string; icon: JSX.Element; label: string }
  > = {
    paid: { color: '#059669', bg: '#d1fae5', border: '#a7f3d0', icon: <CheckCircle size={10} />, label: 'PAID' },
    pending: { color: '#d97706', bg: '#fef3c7', border: '#fcd34d', icon: <Clock size={10} />, label: 'PENDING' },
    partial: { color: '#7c3aed', bg: '#ede9fe', border: '#c4b5fd', icon: <AlertCircle size={10} />, label: 'PARTIAL' },
  };

  // ── Shared style helpers ─────────────────────────────────────────────────
  const sectionTitle = { fontSize: '0.66rem', fontWeight: 700, color: '#374151', margin: '0 0 7px', textTransform: 'uppercase', letterSpacing: '0.05em' };
  const fieldLabel   = { fontSize: '0.62rem', fontWeight: 600, width: 44, flexShrink: 0, color: '#6b7280' };
  const rowWrap      = { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 };
  const lineInput = (bc: string): CSSProperties => ({
    flex: 1,
    fontSize: '0.65rem',
    borderBottom: `1px solid ${bc}`,
    background: 'transparent',
    outline: 'none',
    padding: '3px 0',
    color: '#1f2937',
    minWidth: 0,
  });

  // ── Patient Info Tab ─────────────────────────────────────────────────────
  const PatientTab = () => (
    <div style={{ padding: '13px 13px 20px', display: 'flex', flexDirection: 'column', gap: 11 }}>

      {/* Basic Details */}
      <div style={{ background: 'white', borderRadius: 9, padding: '12px', border: '1px solid #e8d5a3', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, paddingBottom: 7, borderBottom: '1px solid #f3e8c8' }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,#fef3d0,#fce7a8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>👤</div>
          <h3 style={sectionTitle}>Basic Details</h3>
        </div>
        {(
          [
            { l: 'Name', f: 'name' as PatientFieldKey, ph: 'Patient full name' },
            { l: 'Phone', f: 'phone' as PatientFieldKey, ph: 'Phone number' },
          ] as const
        ).map(({ l, f, ph }) => (
          <div key={f} style={rowWrap}>
            <label style={fieldLabel}>{l}:</label>
            <input type="text" value={patientData[f]} onChange={e => handlePC(f, e.target.value)} placeholder={ph} style={lineInput('#d1c5a0')} />
          </div>
        ))}
        <div style={rowWrap}>
          <label style={fieldLabel}>Age:</label>
          <input type="text" value={patientData.age} onChange={e => handlePC('age', e.target.value)} placeholder="Age"
            style={{ ...lineInput('#d1c5a0'), flex: 1 }} />
          <label style={{ ...fieldLabel, width: 30 }}>Sex:</label>
          <input type="text" value={patientData.sex} onChange={e => handlePC('sex', e.target.value)} placeholder="M/F"
            style={{ ...lineInput('#d1c5a0'), width: 46, flex: 'none' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
          <label style={{ ...fieldLabel, paddingTop: 4 }}>Address:</label>
          <textarea value={patientData.address} onChange={e => handlePC('address', e.target.value)} placeholder="Full address"
            style={{ flex: 1, fontSize: '0.62rem', border: '1px solid #d1c5a0', borderRadius: 5, padding: '5px 6px', minHeight: 52, resize: 'none', outline: 'none', background: '#fefefe', boxSizing: 'border-box', lineHeight: 1.5 }} />
        </div>
      </div>

      {/* Vital Signs */}
      <div style={{ background: '#eff6ff', borderRadius: 9, padding: '12px', border: '1px solid #bfdbfe', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, paddingBottom: 7, borderBottom: '1px solid #dbeafe' }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,#dbeafe,#bfdbfe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>🩺</div>
          <h3 style={{ ...sectionTitle, color: '#1e40af' }}>Vital Signs</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          {(
            [
              { l: 'Height', f: 'height' as PatientFieldKey, ph: 'cm' },
              { l: 'Weight', f: 'weight' as PatientFieldKey, ph: 'kg' },
              { l: 'BP', f: 'bp' as PatientFieldKey, ph: '120/80' },
              { l: 'Blood Grp', f: 'bloodGroup' as PatientFieldKey, ph: 'A+' },
            ] as const
          ).map(({ l, f, ph }) => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'white', borderRadius: 6, padding: '6px 8px', border: '1px solid #dbeafe' }}>
              <label style={{ fontSize: '0.58rem', fontWeight: 600, color: '#3b82f6', flexShrink: 0, minWidth: 40 }}>{l}</label>
              <input type="text" value={patientData[f]} onChange={e => handlePC(f, e.target.value)} placeholder={ph}
                style={{ flex: 1, fontSize: '0.65rem', outline: 'none', background: 'transparent', border: 'none', borderBottom: '1px solid #93c5fd', padding: '1px 0', minWidth: 0, color: '#1f2937' }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
          <label style={{ ...fieldLabel, width: 52, paddingTop: 4, color: '#3b82f6' }}>Allergies:</label>
          <textarea value={patientData.allergies} onChange={e => handlePC('allergies', e.target.value)} placeholder="Known allergies, drug reactions..."
            style={{ flex: 1, fontSize: '0.62rem', border: '1px solid #93c5fd', borderRadius: 5, padding: '5px 6px', minHeight: 46, resize: 'none', outline: 'none', background: 'white', boxSizing: 'border-box', lineHeight: 1.5 }} />
        </div>
      </div>

      {/* X-Ray / Scan */}
      <div style={{ background: '#f0fdf4', borderRadius: 9, padding: '12px', border: '1px solid #bbf7d0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, paddingBottom: 7, borderBottom: '1px solid #d1fae5' }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,#d1fae5,#a7f3d0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>🩻</div>
          <h3 style={{ ...sectionTitle, color: '#065f46' }}>X-Ray / Scan</h3>
        </div>
        {!patientData.xrayImage ? (
          <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed #86efac', borderRadius: 8, padding: '16px 12px', cursor: 'pointer', background: 'white', gap: 5 }}>
            <Upload size={20} style={{ color: '#34d399' }} />
            <span style={{ fontSize: '0.68rem', color: '#6b7280', fontWeight: 600 }}>Tap to upload X-ray or Scan</span>
            <span style={{ fontSize: '0.55rem', color: '#9ca3af' }}>JPG, PNG supported</span>
            <input type="file" accept="image/*" onChange={handleXrayUpload} style={{ display: 'none' }} />
          </label>
        ) : (
          <div style={{ position: 'relative' }}>
            <img src={patientData.xrayImage} alt="X-ray" style={{ width: '100%', height: 'auto', borderRadius: 8, border: '2px solid #d1d5db' }} />
            <button onClick={removeXray}
              style={{ position: 'absolute', top: 6, right: 6, background: '#ef4444', color: 'white', border: 'none', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }}>
              <X size={12} />
            </button>
          </div>
        )}
      </div>

    </div>
  );

  // ── Invoice Tab ──────────────────────────────────────────────────────────
  const InvoiceTab = () => {
    const sc = SC[invoiceData.paymentStatus];
    return (
      <div style={{ padding: '13px 13px 20px', display: 'flex', flexDirection: 'column', gap: 11 }}>

        {/* Invoice Header card */}
        <div style={{ background: 'linear-gradient(135deg,#1a1a2e,#16213e)', borderRadius: 10, padding: '13px', position: 'relative', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
          <div style={{ position: 'absolute', top: -24, right: -24, width: 90, height: 90, border: '2px solid rgba(184,134,11,0.25)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: -8, right: -8, width: 55, height: 55, border: '1px solid rgba(184,134,11,0.15)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <div style={{ background: 'rgba(184,134,11,0.2)', borderRadius: 7, padding: '5px', display: 'flex' }}>
                <Receipt size={13} style={{ color: '#f3d78b' }} />
              </div>
              <span style={{ color: '#f3d78b', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.07em', fontFamily: 'Georgia,serif' }}>BILLING INVOICE</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: 20, padding: '3px 9px', color: sc.color, fontSize: '0.6rem', fontWeight: 800, flexShrink: 0 }}>
              {sc.icon}&nbsp;{sc.label}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Invoice No.</div>
              <input value={invoiceData.invoiceNo} onChange={e => setInvoiceData(p => ({ ...p, invoiceNo: e.target.value }))}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 5, color: 'white', fontSize: '0.62rem', fontWeight: 700, padding: '4px 7px', width: '100%', outline: 'none', fontFamily: 'Georgia,serif', boxSizing: 'border-box' }} />
            </div>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Date</div>
              <input type="date" value={invoiceData.invoiceDate} onChange={e => setInvoiceData(p => ({ ...p, invoiceDate: e.target.value }))}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 5, color: 'white', fontSize: '0.57rem', padding: '4px 5px', width: '100%', outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>
        </div>

        {/* Billed To */}
        <div style={{ background: 'white', borderRadius: 9, padding: '12px', border: '1px solid #e8d5a3', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, paddingBottom: 7, borderBottom: '1px solid #f3e8c8' }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,#fef3d0,#fce7a8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>📋</div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Billed To</div>
          </div>
          {patientData.name ? (
            <>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1f2937', marginBottom: 3 }}>{patientData.name}</div>
              {patientData.phone   && <div style={{ fontSize: '0.62rem', color: '#6b7280', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>📞 {patientData.phone}</div>}
              {patientData.address && <div style={{ fontSize: '0.62rem', color: '#6b7280', marginTop: 3, display: 'flex', alignItems: 'flex-start', gap: 4 }}>📍 <span>{patientData.address}</span></div>}
            </>
          ) : (
            <div style={{ fontSize: '0.62rem', color: '#9ca3af', fontStyle: 'italic', padding: '6px 0' }}>Patient name auto-fills from 👤 Patient Info tab</div>
          )}
        </div>

        {/* Services Table */}
        <div style={{ background: 'white', borderRadius: 9, border: '1px solid #e8d5a3', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          {/* Table header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 12px', background: 'linear-gradient(135deg,#fef3d0,#fde8a0)', borderBottom: '1px solid #e8d5a3' }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>🦷</div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Services &amp; Charges</div>
          </div>
          {/* Column headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 38px 72px 22px', gap: 4, padding: '6px 12px', background: '#fdf7e8', borderBottom: '1px solid #f0e0b0' }}>
            {['Description', 'Qty', '₹ Rate', ''].map((h, i) => (
              <div key={i} style={{ fontSize: '0.5rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</div>
            ))}
          </div>
          {/* Line items */}
          <div style={{ padding: '6px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {invoiceItems.map((item, idx) => (
              <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '1fr 38px 72px 22px', gap: 4, alignItems: 'center', padding: '5px 0', borderBottom: idx < invoiceItems.length - 1 ? '1px dashed #f0e0b0' : 'none' }}>
                <input value={item.description} onChange={e => updateInvoiceItem(item.id, 'description', e.target.value)}
                  placeholder="Service description"
                  style={{ fontSize: '0.62rem', borderBottom: '1px solid #e8d5a3', outline: 'none', background: 'transparent', padding: '3px 0', color: '#1f2937', minWidth: 0 }} />
                <input type="number" value={item.quantity} min="1" onChange={e => updateInvoiceItem(item.id, 'quantity', e.target.value)}
                  style={{ fontSize: '0.62rem', borderBottom: '1px solid #e8d5a3', outline: 'none', background: 'transparent', padding: '3px 0', textAlign: 'center', width: '100%' }} />
                <input type="number" value={item.unitPrice} placeholder="0.00" onChange={e => updateInvoiceItem(item.id, 'unitPrice', e.target.value)}
                  style={{ fontSize: '0.62rem', borderBottom: '1px solid #e8d5a3', outline: 'none', background: 'transparent', padding: '3px 0', textAlign: 'right', width: '100%' }} />
                <button onClick={() => removeInvoiceItem(item.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                  <MinusCircle size={14} />
                </button>
              </div>
            ))}
          </div>
          {/* Subtotal row */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '5px 12px', borderTop: '1px solid #f0e0b0', background: '#fdf7e8' }}>
            <span style={{ fontSize: '0.6rem', color: '#6b7280', marginRight: 8 }}>Subtotal:</span>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#1f2937' }}>₹ {subtotal.toFixed(2)}</span>
          </div>
          {/* Add service button */}
          <button onClick={addInvoiceItem}
            style={{ width: '100%', padding: '8px', background: '#f9f5eb', border: 'none', borderTop: '1px solid #e8d5a3', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, color: '#92400e', fontSize: '0.64rem', fontWeight: 700, fontFamily: 'Georgia,serif' }}
            onMouseEnter={e => e.currentTarget.style.background = '#fef3d0'}
            onMouseLeave={e => e.currentTarget.style.background = '#f9f5eb'}>
            <PlusCircle size={13} /> Add Service
          </button>
        </div>

        {/* Payment Summary */}
        <div style={{ background: 'white', borderRadius: 9, border: '1px solid #e8d5a3', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 12px', background: 'linear-gradient(135deg,#fef3d0,#fde8a0)', borderBottom: '1px solid #e8d5a3' }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>💳</div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Payment Summary</div>
          </div>
          <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px', background: '#f9f5eb', borderRadius: 6 }}>
              <span style={{ fontSize: '0.62rem', color: '#6b7280', fontWeight: 500 }}>Total Amount</span>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#1f2937' }}>₹ {subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px', background: '#f0fdf4', borderRadius: 6 }}>
              <span style={{ fontSize: '0.62rem', color: '#6b7280', fontWeight: 500 }}>Amount Paid</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <span style={{ fontSize: '0.62rem', color: '#059669' }}>₹</span>
                <input type="number" value={invoiceData.amountPaid} placeholder="0.00"
                  onChange={e => setInvoiceData(p => ({ ...p, amountPaid: e.target.value }))}
                  style={{ width: 72, fontSize: '0.68rem', borderBottom: '1.5px solid #34d399', outline: 'none', background: 'transparent', padding: '1px 0', textAlign: 'right', color: '#059669', fontWeight: 700 }} />
              </div>
            </div>
            <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#8b6914,transparent)', margin: '2px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: balanceDue > 0 ? '#fff1f2' : '#f0fdf4', borderRadius: 8, border: `1.5px solid ${balanceDue > 0 ? '#fca5a5' : '#a7f3d0'}` }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#1f2937' }}>Balance Due</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: balanceDue > 0 ? '#dc2626' : '#059669' }}>₹ {balanceDue.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Status + Mode */}
          <div style={{ background: '#fef9ee', borderTop: '1px solid #e8d5a3', padding: '10px 12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <div style={{ fontSize: '0.52rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Payment Status</div>
              <select value={invoiceData.paymentStatus} onChange={e => setInvoiceData(p => ({ ...p, paymentStatus: e.target.value as PaymentStatus }))}
                style={{ width: '100%', fontSize: '0.62rem', border: '1px solid #d1c5a0', borderRadius: 6, padding: '5px 6px', background: 'white', outline: 'none', color: '#1f2937', cursor: 'pointer', boxSizing: 'border-box' }}>
                <option value="pending">⏳ Pending</option>
                <option value="paid">✅ Paid</option>
                <option value="partial">⚠️ Partial</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize: '0.52rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Payment Mode</div>
              <select value={invoiceData.paymentMode} onChange={e => setInvoiceData(p => ({ ...p, paymentMode: e.target.value }))}
                style={{ width: '100%', fontSize: '0.62rem', border: '1px solid #d1c5a0', borderRadius: 6, padding: '5px 6px', background: 'white', outline: 'none', color: '#1f2937', cursor: 'pointer', boxSizing: 'border-box' }}>
                <option value="cash">💵 Cash</option>
                <option value="card">💳 Card</option>
                <option value="upi">📱 UPI</option>
                <option value="netbanking">🏦 Net Banking</option>
                <option value="insurance">🛡️ Insurance</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div style={{ background: '#fdf4e3', borderRadius: 9, padding: '12px', border: '1px solid #f9d77e', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, paddingBottom: 7, borderBottom: '1px solid #fde68a' }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'rgba(253,231,138,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>📝</div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Notes / Remarks</div>
          </div>
          <textarea value={invoiceData.notes} onChange={e => setInvoiceData(p => ({ ...p, notes: e.target.value }))}
            placeholder="e.g. Next appointment on DD/MM/YYYY, Follow-up after 2 weeks..."
            style={{ width: '100%', fontSize: '0.63rem', border: '1px solid #f0c96e', borderRadius: 6, padding: '7px 8px', minHeight: 52, resize: 'none', outline: 'none', background: 'white', fontFamily: 'Georgia,serif', color: '#1f2937', boxSizing: 'border-box', lineHeight: 1.55 }} />
        </div>

        {/* Clinic Footer */}
        <div style={{ background: 'linear-gradient(135deg,#1a1a2e,#16213e)', borderRadius: 9, padding: '12px 14px', border: '1px solid #d4a853', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
          <div>
            <div style={{ fontSize: '0.55rem', color: '#f3d78b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>SRI RAAMA Dental Center</div>
            <div style={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Thank you for trusting us with your care 🙏</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.45)' }}>via <strong style={{ color: 'rgba(255,255,255,0.7)' }}>{invoiceData.paymentMode.toUpperCase()}</strong></div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f3d78b', marginTop: 2 }}>₹ {subtotal.toFixed(2)}</div>
          </div>
        </div>

      </div>
    );
  };

  // ── Left Page (tabbed) ───────────────────────────────────────────────────
  const LeftPage = () => (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fdfaf4' }}>
      <div style={{ display: 'flex', borderBottom: '2px solid #8b6914', flexShrink: 0 }}>
        {[{ k: 'patient', l: '👤 Patient Info' }, { k: 'invoice', l: '🧾 Invoice' }].map(t => (
          <button key={t.k} onClick={() => setLeftTab(t.k)}
            style={{ flex: 1, padding: '9px 4px', fontSize: '0.63rem', fontWeight: 700, fontFamily: 'Georgia,serif', border: 'none', cursor: 'pointer',
              borderBottom: leftTab === t.k ? '3px solid #8b6914' : '3px solid transparent',
              background: leftTab === t.k ? 'white' : '#fdf3d0',
              color: leftTab === t.k ? '#7f1d1d' : '#92400e', transition: 'all 0.2s ease', letterSpacing: '0.03em' }}>
            {t.l}
          </button>
        ))}
      </div>
      {/* KEY FIX: overflowY scroll so content is never clipped */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', WebkitOverflowScrolling: 'touch' }}>
        {leftTab === 'patient' ? <PatientTab /> : <InvoiceTab />}
      </div>
    </div>
  );

  // ── Right Page (prescription) ────────────────────────────────────────────
  const RightPage = ({ page }: { page: PrescriptionPage }) => (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'white', padding: '11px' }}>
      <div style={{ borderBottom: '2px solid #8b6914', paddingBottom: 8, marginBottom: 8, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 32, height: 32, background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #991b1b', flexShrink: 0 }}>
            <span style={{ color: '#991b1b', fontWeight: 800, fontSize: '0.65rem' }}>SR</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.67rem', fontWeight: 700, color: '#991b1b', lineHeight: 1.2 }}>SRI RAAMA దంత విజ్ఞాన కేంద్రం</div>
            <div style={{ fontSize: '0.46rem', color: '#374151', lineHeight: 1.3 }}>DENTAL ORAL IMPLANTOLOGY & PROSTHODONTIC CENTER</div>
          </div>
        </div>
        <div style={{ textAlign: 'center', fontSize: '0.45rem', color: '#4b5563', lineHeight: 1.4 }}>
          T.No.T-30, Near IDFC Bank, Opp. Panchayat Hall, Kapra X Rd, ECIL Post, Hyderabad
        </div>
        <div style={{ textAlign: 'center', marginTop: 3 }}>
          <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#1f2937' }}>Dr. P. GEETA B.D.S</div>
          <div style={{ fontSize: '0.46rem', color: '#6b7280' }}>M.D.S. (Prosthodontist & Implantologist)</div>
        </div>
      </div>
      <div style={{ flex: 1, position: 'relative', background: 'white', borderRadius: 6, overflow: 'hidden', border: '1px solid #e5e7eb' }}>
        <DrawingCanvas page={page}
          onTextChange={updatePageText} onCanvasDataChange={saveCanvasData}
          onModeChange={updatePageMode} onPenSizeChange={updatePagePenSize}
          onSave={handleSaveCard} showSave={!!patientId} />
      </div>
    </div>
  );

  // ── Spread animation ─────────────────────────────────────────────────────
  const spreadStyle = (sn: number): CSSProperties => {
    const base: CSSProperties = {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      transition: 'all 0.5s cubic-bezier(0.77,0,0.175,1)',
    };
    if (!isAnimating) {
      return sn === currentSpread
        ? { ...base, opacity: 1, visibility: 'visible', pointerEvents: 'auto' }
        : { ...base, opacity: 0, visibility: 'hidden', pointerEvents: 'none' };
    }
    if (pageDirection === 'next') {
      if (sn === currentSpread) return { ...base, animation: 'flipOut 0.5s cubic-bezier(0.77,0,0.175,1) forwards' };
      if (sn === currentSpread + 1) return { ...base, animation: 'flipIn 0.5s cubic-bezier(0.77,0,0.175,1) forwards' };
    } else {
      if (sn === currentSpread) return { ...base, animation: 'flipOutBack 0.5s cubic-bezier(0.77,0,0.175,1) forwards' };
      if (sn === currentSpread - 1) return { ...base, animation: 'flipInBack 0.5s cubic-bezier(0.77,0,0.175,1) forwards' };
    }
    return { ...base, opacity: 0, visibility: 'hidden', pointerEvents: 'none' };
  };

  // ── Mobile Spread: single-column, natural height, scrollable ────────────
  const MobileSpread = ({ page }: { page: PrescriptionPage }) => (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>

      {/* Panel switcher */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: '10px 10px 0 0', overflow: 'hidden', border: '1px solid #d4a853', borderBottom: 'none' }}>
        {[{ k: 'info', l: '📋 Info / Invoice' }, { k: 'rx', l: '✏️ Prescription' }].map(t => (
          <button key={t.k} onClick={() => setMobilePanel(t.k)}
            style={{ padding: '11px 4px', fontSize: '0.7rem', fontWeight: 700, fontFamily: 'Georgia,serif', border: 'none', cursor: 'pointer',
              background: mobilePanel === t.k ? 'white' : '#fdf3d0',
              color: mobilePanel === t.k ? '#7f1d1d' : '#92400e',
              borderBottom: mobilePanel === t.k ? '3px solid #8b6914' : '3px solid transparent',
              transition: 'all 0.2s ease', letterSpacing: '0.02em' }}>
            {t.l}
          </button>
        ))}
      </div>

      {/* Info/Invoice panel — natural height, internally scrollable */}
      {mobilePanel === 'info' && (
        <div style={{
          background: '#fdfaf4', borderRadius: '0 0 12px 12px',
          border: '1px solid #d4a853', borderLeft: '5px solid #8b6914',
          // KEY: fixed height with internal scroll so all content reachable
          height: '68vh', display: 'flex', flexDirection: 'column', overflow: 'hidden'
        }}>
          <LeftPage />
        </div>
      )}

      {/* Prescription panel — fixed height for drawing canvas */}
      {mobilePanel === 'rx' && (
        <div style={{
          background: 'white', borderRadius: '0 0 12px 12px',
          border: '1px solid #d4a853', borderRight: '5px solid #8b6914',
          height: '68vh', display: 'flex', flexDirection: 'column', overflow: 'hidden'
        }}>
          <RightPage page={page} />
        </div>
      )}

    </div>
  );

  // ── Desktop Spread: side-by-side ─────────────────────────────────────────
  const DesktopSpread = ({ page }: { page: PrescriptionPage }) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 4, maxWidth: 1300, margin: '0 auto' }}>
      <div style={{ background: 'white', borderRadius: '4px 12px 12px 4px', height: 590, overflow: 'hidden', boxShadow: '-4px 0 0 #8b6914,0 20px 60px rgba(0,0,0,0.3)', border: '1px solid #d4a853', borderLeft: '6px solid #8b6914' }}>
        <LeftPage />
      </div>
      <div style={{ background: 'white', borderRadius: '12px 4px 4px 12px', height: 590, overflow: 'hidden', boxShadow: '4px 0 0 #8b6914,0 20px 60px rgba(0,0,0,0.3)', border: '1px solid #d4a853', borderRight: '6px solid #8b6914' }}>
        <RightPage page={page} />
      </div>
    </div>
  );

  // ── RENDER ───────────────────────────────────────────────────────────────
  const btnBase = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontFamily: 'Georgia,serif', transition: 'all 0.2s ease' };

  return (
    <div style={{ minHeight: '100vh', width: '100%', background: 'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: isMobile ? '12px 10px 24px' : '20px', boxSizing: 'border-box', fontFamily: 'Georgia,serif' }}>
      <div style={{ width: '100%', maxWidth: 1400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isMobile ? 10 : 16 }}>

        {/* ── FRONT COVER ──────────────────────────────────── */}
        {!isOpen && (
          <div style={{ width: '100%', maxWidth: isMobile ? '100%' : 480, animation: bookOpening ? 'bookOpen 0.9s cubic-bezier(0.77,0,0.175,1) forwards' : 'fadeInUp 0.6s ease forwards', transformOrigin: 'center left' }}>
            <div style={{ background: 'linear-gradient(160deg,#fef9ee 0%,#fdf3d0 40%,#fce7a8 100%)', borderRadius: isMobile ? 12 : '4px 16px 16px 4px', boxShadow: isMobile ? '0 12px 40px rgba(0,0,0,0.45)' : '-8px 0 0 #8b6914,-10px 4px 20px rgba(0,0,0,0.5),0 20px 60px rgba(0,0,0,0.4)', border: '1px solid #c5a55a', overflow: 'hidden', position: 'relative' }}>
              {!isMobile && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, background: 'linear-gradient(180deg,#8b6914,#b8860b,#8b6914)', zIndex: 2 }} />}
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 28px,rgba(180,140,60,0.08) 28px,rgba(180,140,60,0.08) 29px)', pointerEvents: 'none', zIndex: 1 }} />

              <div style={{ padding: isMobile ? '20px 18px' : '24px 24px 24px 32px', position: 'relative', zIndex: 3 }}>
                {/* Logo row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14, gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 48, height: 48, background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2.5px solid #991b1b', boxShadow: '0 4px 12px rgba(153,27,27,0.2)', flexShrink: 0 }}>
                      <span style={{ color: '#991b1b', fontWeight: 800, fontSize: '1rem' }}>SR</span>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.53rem', color: '#92400e', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Est. Clinical Excellence</div>
                      <div style={{ fontSize: '0.58rem', color: '#78350f', marginTop: 1 }}>Regd. No: 345566787/3</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.5rem', color: '#92400e', fontWeight: 600, background: 'rgba(255,255,255,0.6)', padding: '3px 7px', borderRadius: 4, border: '1px solid rgba(180,140,60,0.3)', whiteSpace: 'nowrap' }}>ISO 9001:2015</div>
                </div>

                <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#8b6914,#b8860b,#8b6914,transparent)', marginBottom: 14, borderRadius: 1 }} />

                {/* Clinic name */}
                <div style={{ textAlign: 'center', marginBottom: 13 }}>
                  <h1 style={{ fontSize: isMobile ? '1.45rem' : '1.15rem', fontWeight: 800, color: '#991b1b', margin: 0, lineHeight: 1.2, textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>SRI RAAMA</h1>
                  <h1 style={{ fontSize: isMobile ? '1.1rem' : '0.95rem', fontWeight: 700, color: '#b45309', margin: '2px 0 0', lineHeight: 1.2 }}>దంత విజ్ఞాన కేంద్రం</h1>
                  <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#d97706,transparent)', margin: '8px auto', width: '80%' }} />
                  <p style={{ fontSize: '0.62rem', color: '#78350f', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>DENTAL ORAL IMPLANTOLOGY & PROSTHODONTIC REHABILITATION CENTER</p>
                </div>

                {/* Address / Doctor */}
                <div style={{ textAlign: 'center', fontSize: '0.58rem', color: '#6b7280', lineHeight: 1.65, marginBottom: 14, background: 'rgba(255,255,255,0.55)', padding: '9px 10px', borderRadius: 9, border: '1px solid rgba(180,140,60,0.2)' }}>
                  T.No.T-30, Near IDFC Bank, Opp. Panchayat Hall,<br />Kapra X Rd, ECIL Post, Hyderabad
                  <div style={{ marginTop: 6, borderTop: '1px solid rgba(180,140,60,0.3)', paddingTop: 6 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.7rem', color: '#1f2937' }}>Dr. P. GEETA B.D.S</div>
                    <div style={{ fontSize: '0.55rem', color: '#6b7280' }}>M.D.S. (Prosthodontist & Implantologist)</div>
                  </div>
                </div>

                {/* Patient record fields */}
                <div style={{ background: 'rgba(255,255,255,0.72)', borderRadius: 10, padding: '13px', border: '1px solid rgba(180,140,60,0.25)', marginBottom: 13 }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 9 }}>📋 Patient Record</div>
                  {(
                    [
                      { label: 'Name', field: 'name' as PatientFieldKey },
                      { label: 'Address', field: 'address' as PatientFieldKey },
                      { label: 'Phone', field: 'phone' as PatientFieldKey },
                    ] as const
                  ).map(({ label, field }) => (
                    <div key={field} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: '0.67rem', fontWeight: 700, color: '#374151', width: 52, flexShrink: 0 }}>{label}:</span>
                      <input type="text" value={patientData[field]} onChange={e => handlePC(field, e.target.value)}
                        style={{ flex: 1, borderBottom: '1.5px dotted #b8860b', background: 'transparent', outline: 'none', fontSize: '0.67rem', padding: '3px 0', color: '#1f2937', fontFamily: 'Georgia,serif', minWidth: 0 }} />
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.67rem', fontWeight: 700, color: '#374151', width: 52, flexShrink: 0 }}>Age:</span>
                    <input type="text" value={patientData.age} onChange={e => handlePC('age', e.target.value)}
                      style={{ flex: 1, borderBottom: '1.5px dotted #b8860b', background: 'transparent', outline: 'none', fontSize: '0.67rem', padding: '3px 0', fontFamily: 'Georgia,serif', minWidth: 0 }} />
                    <span style={{ fontSize: '0.67rem', fontWeight: 700, color: '#374151', width: 32, flexShrink: 0 }}>Sex:</span>
                    <input type="text" value={patientData.sex} onChange={e => handlePC('sex', e.target.value)}
                      style={{ width: 42, borderBottom: '1.5px dotted #b8860b', background: 'transparent', outline: 'none', fontSize: '0.67rem', padding: '3px 0', fontFamily: 'Georgia,serif' }} />
                  </div>
                </div>

                {/* Notice */}
                <div style={{ background: 'linear-gradient(135deg,#fff1f2,#fce7f3)', border: '1.5px solid #fca5a5', borderRadius: 9, padding: '10px 11px', textAlign: 'center', marginBottom: 18 }}>
                  <div style={{ fontWeight: 700, color: '#991b1b', fontSize: '0.6rem', marginBottom: 4, letterSpacing: '0.03em' }}>REIMBURSEMENT FACILITY IS AVAILABLE</div>
                  <div style={{ color: '#b91c1c', fontSize: '0.54rem', lineHeight: 1.55 }}>AT OUR HOSPITAL FOR NSCI, BSNL, CGHS,<br />APEPDCL AND APSCO EMPLOYEES.<br />PENSIONERS AND DEPENDENTS ARE COVERED</div>
                  <div style={{ color: '#dc2626', fontSize: '0.58rem', marginTop: 5, fontWeight: 600 }}>(OPEN ON SUNDAYS)</div>
                </div>

                {/* Open button */}
                <div style={{ textAlign: 'center' }}>
                  <button onClick={openBook} disabled={isAnimating}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg,#1a1a2e,#16213e)', color: '#f3d78b', border: '2px solid #b8860b', borderRadius: 50, padding: isMobile ? '14px 38px' : '10px 28px', fontSize: isMobile ? '0.92rem' : '0.8rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '0.05em', boxShadow: '0 6px 20px rgba(0,0,0,0.3)', fontFamily: 'Georgia,serif' }}>
                    <BookOpen size={isMobile ? 18 : 16} /> Open Patient Book →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── OPEN BOOK ─────────────────────────────────────── */}
        {isOpen && (
          <>
            {/* Page badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: 50, padding: '5px 14px', border: '1px solid rgba(255,255,255,0.15)' }}>
              <span style={{ color: '#f3d78b', fontSize: '0.72rem', fontWeight: 600 }}>Page {currentSpread + 1} of {totalSpreads}</span>
              {justAdded && <span style={{ background: '#10b981', color: 'white', fontSize: '0.62rem', padding: '2px 8px', borderRadius: 20, fontWeight: 600, animation: 'fadeInUp 0.3s ease' }}>✓ Added!</span>}
            </div>

            {/* Spreads */}
            <div style={{ position: 'relative', width: '100%', minHeight: isMobile ? 'auto' : 610 }}>
              {prescriptionPages.map((page, sn) => {
                const sv = !isAnimating
                  ? sn === currentSpread
                  : (pageDirection === 'next' ? (sn === currentSpread || sn === currentSpread + 1) : (sn === currentSpread || sn === currentSpread - 1));
                if (!sv) return null;
                const ss = spreadStyle(sn);
                return (
                  <div key={page.id} style={{ ...ss, transformStyle: 'preserve-3d', position: isMobile ? 'relative' : 'absolute' }}>
                    {isMobile ? <MobileSpread page={page} /> : <DesktopSpread page={page} />}
                  </div>
                );
              })}
            </div>

            {/* Nav bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 1300, background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)', borderRadius: 14, padding: isMobile ? '10px 10px' : '12px 16px', border: '1px solid rgba(255,255,255,0.12)', gap: isMobile ? 6 : 12 }}>

              <button onClick={previousSpread} disabled={isAnimating}
                style={{ ...btnBase, background: 'linear-gradient(135deg,#1e3a5f,#2563eb)', color: 'white', padding: isMobile ? '11px 0' : '10px 20px', fontSize: isMobile ? '0.74rem' : '0.82rem', boxShadow: '0 4px 14px rgba(37,99,235,0.35)', opacity: isAnimating ? 0.5 : 1, cursor: isAnimating ? 'not-allowed' : 'pointer', flex: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 110 }}>
                <ChevronLeft size={14} />{currentSpread === 0 ? 'Close' : 'Prev'}
              </button>

              <button onClick={addPrescriptionPage} disabled={isAnimating}
                style={{ ...btnBase, background: 'linear-gradient(135deg,#065f46,#10b981)', color: 'white', padding: isMobile ? '11px 0' : '10px 22px', fontSize: isMobile ? '0.74rem' : '0.82rem', boxShadow: '0 4px 14px rgba(16,185,129,0.35)', opacity: isAnimating ? 0.5 : 1, cursor: isAnimating ? 'not-allowed' : 'pointer', flex: isMobile ? 1 : 0 }}>
                <Plus size={14} /> Add
                <span style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 10, padding: '0 5px', fontSize: '0.68rem', fontWeight: 800, marginLeft: 2 }}>{totalSpreads}</span>
              </button>

              <button onClick={nextSpread} disabled={isAnimating || currentSpread >= totalSpreads - 1}
                style={{ ...btnBase, background: currentSpread >= totalSpreads - 1 ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg,#1e3a5f,#2563eb)', color: currentSpread >= totalSpreads - 1 ? 'rgba(255,255,255,0.35)' : 'white', border: currentSpread >= totalSpreads - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none', padding: isMobile ? '11px 0' : '10px 20px', fontSize: isMobile ? '0.74rem' : '0.82rem', boxShadow: currentSpread >= totalSpreads - 1 ? 'none' : '0 4px 14px rgba(37,99,235,0.35)', opacity: isAnimating ? 0.5 : 1, cursor: (isAnimating || currentSpread >= totalSpreads - 1) ? 'not-allowed' : 'pointer', flex: isMobile ? 1 : 0, minWidth: isMobile ? 0 : 110 }}>
                Next <ChevronRight size={14} />
              </button>

            </div>
          </>
        )}

      </div>

      <style>{`
        @keyframes fadeInUp    { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bookOpen    { 0%{transform:perspective(2500px) rotateY(0);opacity:1} 50%{transform:perspective(2500px) rotateY(-60deg) translateZ(80px);opacity:.6} 100%{transform:perspective(2500px) rotateY(-90deg);opacity:0} }
        @keyframes flipOut     { 0%{transform:perspective(2500px) rotateY(0);opacity:1;visibility:visible} 40%{transform:perspective(2500px) rotateY(-50deg);opacity:.7} 100%{transform:perspective(2500px) rotateY(-90deg);opacity:0;visibility:hidden} }
        @keyframes flipIn      { 0%{transform:perspective(2500px) rotateY(90deg);opacity:0} 60%{transform:perspective(2500px) rotateY(20deg);opacity:.7} 100%{transform:perspective(2500px) rotateY(0);opacity:1;visibility:visible} }
        @keyframes flipOutBack { 0%{transform:perspective(2500px) rotateY(0);opacity:1;visibility:visible} 40%{transform:perspective(2500px) rotateY(50deg);opacity:.7} 100%{transform:perspective(2500px) rotateY(90deg);opacity:0;visibility:hidden} }
        @keyframes flipInBack  { 0%{transform:perspective(2500px) rotateY(-90deg);opacity:0} 60%{transform:perspective(2500px) rotateY(-20deg);opacity:.7} 100%{transform:perspective(2500px) rotateY(0);opacity:1;visibility:visible} }
        input[type="range"]{appearance:none;height:4px;background:linear-gradient(90deg,#3b82f6,#1d4ed8);border-radius:2px;outline:none}
        input[type="range"]::-webkit-slider-thumb{appearance:none;width:14px;height:14px;background:#1d4ed8;border-radius:50%;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.3)}
        input[type="number"]::-webkit-inner-spin-button,input[type="number"]::-webkit-outer-spin-button{opacity:.4}
        *{box-sizing:border-box}
        @media(max-width:699px){
          input,select,textarea{font-size:16px !important}
        }
      `}</style>
    </div>
  );
}