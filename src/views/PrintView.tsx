import { useQuery } from '@tanstack/react-query';
import { Printer, AlertTriangle, CheckSquare } from 'lucide-react';
import { fetchMembers } from '../services/membersService';
import type { Member } from '../types';

export function PrintView() {
    const { data: members = [] } = useQuery<Member[]>({
        queryKey: ['members'],
        queryFn: fetchMembers,
        staleTime: 1000 * 60,
    });

    const totalPages = Math.ceil(members.length / 10) || 1;
    const currentMonth = new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).toUpperCase();
    const previewMembers = members.length > 0 ? members.slice(0, 10) : Array.from({ length: 10 }, (_, i) => ({
        id: i + 1, name: `SOCIO EJEMPLO ${i + 1}`, address: 'CALLE FALSA 123', amount: 1500, paid: false, sync_status: 'synced' as const,
    }));

    return (
        <>
            {/* ── SCREEN UI ── */}
            <div className="no-print">
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>Impresión de Recibos</h2>
                        <p style={{ color: '#64748b' }}>Generación de lotes para cobradores — {currentMonth}</p>
                    </div>
                    <button
                        onClick={() => window.print()}
                        className="enamel-gloss btn-hover-effect"
                        style={{ backgroundColor: '#0a192f', color: 'white', padding: '1rem 2.5rem', borderRadius: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem', border: 'none', cursor: 'pointer', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)', fontSize: '1rem' }}
                    >
                        <Printer style={{ width: '1.5rem', height: '1.5rem' }} />
                        IMPRIMIR LOTE ACTUAL ({members.length})
                    </button>
                </header>

                {/* Config Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    {/* Config */}
                    <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '1rem', border: '2px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <h4 style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', marginBottom: '1rem' }}>Configuración de Página</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {[
                                { label: 'Formato', value: 'A4 Vertical (10 × pág)' },
                                { label: 'Copias', value: 'Original y Duplicado' },
                                { label: 'Total de Páginas', value: String(totalPages) },
                                { label: 'Total de Socios', value: members.length.toLocaleString('es-AR') },
                            ].map(({ label, value }) => (
                                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem' }}>
                                    <span style={{ fontWeight: 700, color: '#334155' }}>{label}</span>
                                    <span style={{ color: '#64748b', fontWeight: 500 }}>{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Warning */}
                    <div className="enamel-gloss" style={{ padding: '2rem', backgroundColor: '#d32f2f', borderRadius: '1rem', color: 'white', position: 'relative', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(211,47,47,0.3)' }}>
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <h4 style={{ fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.8, marginBottom: '1rem' }}>Aviso de Impresión</h4>
                            <p style={{ fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.4 }}>
                                Asegúrese de cargar papel oficial con membrete en la bandeja principal.
                            </p>
                            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                                {['Márgenes: mínimo o ninguno', 'Escala: 100%', 'Orientación: Vertical'].map(text => (
                                    <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <CheckSquare style={{ width: '1rem', height: '1rem', opacity: 0.8 }} /> {text}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <AlertTriangle style={{ position: 'absolute', right: '-1.25rem', bottom: '-1.25rem', width: '10rem', height: '10rem', opacity: 0.15 }} />
                    </div>
                </div>

                {/* Print Preview */}
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: '1.5rem' }}>Vista Previa de Impresión</h3>
                <div style={{ backgroundColor: '#e2e8f0', padding: '2.5rem', borderRadius: '1rem', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
                    <div
                        style={{
                            backgroundColor: 'white',
                            width: '595px',
                            height: '842px',
                            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                            padding: '1rem',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gridTemplateRows: 'repeat(5, 1fr)',
                            gap: '0.5rem',
                            transform: 'scale(0.72)',
                            transformOrigin: 'top center',
                        }}
                    >
                        {previewMembers.map((m, i) => (
                            <div key={i} style={{ border: '1px solid #e2e8f0', padding: '0.5rem', fontSize: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.25rem' }}>
                                    <span style={{ fontWeight: 900 }}>BOMBEROS VOLUNTARIOS</span>
                                    <span style={{ fontFamily: 'monospace' }}>#{String(m.id).padStart(4, '0')}</span>
                                </div>
                                <div style={{ flex: 1, lineHeight: 1.6 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#94a3b8' }}>SOCIO:</span><span style={{ fontWeight: 700 }}>{m.name}</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#94a3b8' }}>DIREC:</span><span style={{ fontWeight: 700 }}>{m.address}</span></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#94a3b8' }}>MES:</span><span style={{ fontWeight: 700 }}>{currentMonth}</span></div>
                                </div>
                                <div style={{ textAlign: 'center', marginTop: '0.25rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.25rem', fontWeight: 900, fontSize: '10px' }}>
                                    ${Number(m.amount).toLocaleString('es-AR')}
                                </div>
                                <div style={{ fontSize: '6px', textAlign: 'center', color: '#cbd5e1', textTransform: 'uppercase', marginTop: '0.125rem' }}>
                                    {i % 2 === 0 ? 'Original - Comprobante de Pago' : 'Duplicado - Archivo Institución'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── PRINT ONLY ── */}
            <div id="print-area">
                {Array.from({ length: totalPages }).map((_, pageIdx) => (
                    <div key={pageIdx} style={{ pageBreakAfter: 'always', width: '210mm', height: '297mm', overflow: 'hidden', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'repeat(5, 1fr)' }}>
                        {previewMembers.slice(pageIdx * 10, (pageIdx + 1) * 10).map((m, i) => (
                            <div key={i} className="receipt-card" style={{ fontFamily: 'Arial, sans-serif', color: 'black', background: 'white' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid black', paddingBottom: '4px', marginBottom: '6px' }}>
                                    <strong style={{ fontSize: '10px' }}>BOMBEROS VOLUNTARIOS MJZ</strong>
                                    <span style={{ fontFamily: 'monospace', fontSize: '9px' }}>#{String(m.id).padStart(4, '0')}</span>
                                </div>
                                <div style={{ fontSize: '9px', lineHeight: 1.6 }}>
                                    <div><strong>SOCIO:</strong> {m.name}</div>
                                    <div><strong>DOMICILIO:</strong> {m.address}</div>
                                    <div><strong>CUOTA:</strong> {currentMonth}</div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #ccc' }}>
                                    <span style={{ fontSize: '11px', fontWeight: 900 }}>${Number(m.amount).toLocaleString('es-AR')}</span>
                                    <div style={{ border: '1px solid black', width: '70px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7px' }}>FIRMA COBRADOR</div>
                                </div>
                                <div style={{ textAlign: 'center', fontSize: '7px', marginTop: '4px', color: '#666', borderTop: '1px dashed #ccc', paddingTop: '3px' }}>
                                    {i % 2 === 0 ? 'ORIGINAL PARA EL SOCIO' : 'DUPLICADO PARA LA INSTITUCIÓN'}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </>
    );
}
