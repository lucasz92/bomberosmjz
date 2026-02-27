import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { UploadCloud, Info, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { importMembers } from '../services/membersService';
import type { ImportRow } from '../types';

function parseRows(raw: unknown[]): ImportRow[] {
    return raw
        .filter((r: unknown) => {
            const row = r as Record<string, unknown>;
            return row['nombre'] || row['name'] || row['NOMBRE'] || row['Name'];
        })
        .map((r: unknown) => {
            const row = r as Record<string, unknown>;
            const name = String(row['NOMBRE'] ?? row['nombre'] ?? row['Name'] ?? row['name'] ?? '');
            const address = String(row['DIRECCION'] ?? row['Direccion'] ?? row['address'] ?? row['Address'] ?? row['DOMICILIO'] ?? '');
            const amountRaw = row['MONTO'] ?? row['monto'] ?? row['Amount'] ?? row['amount'] ?? 1500;
            const amount = Number(String(amountRaw).replace(/[^0-9.]/g, '')) || 1500;
            return { name, address, amount };
        });
}

export function ImportView() {
    const [isDragging, setIsDragging] = useState(false);
    const [preview, setPreview] = useState<ImportRow[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const processFile = useCallback((file: File) => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (ext === 'csv') {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (result) => setPreview(parseRows(result.data)),
            });
        } else {
            const reader = new FileReader();
            reader.onload = (e) => {
                const wb = XLSX.read(e.target?.result, { type: 'binary' });
                const ws = wb.Sheets[wb.SheetNames[0]];
                const data = XLSX.utils.sheet_to_json(ws) as unknown[];
                setPreview(parseRows(data));
            };
            reader.readAsBinaryString(file);
        }
    }, []);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const handleConfirm = async () => {
        if (!preview || preview.length === 0) return;
        setIsLoading(true);
        try {
            await importMembers(preview);
            await queryClient.invalidateQueries({ queryKey: ['members'] });
            navigate('/socios');
        } catch (err) {
            alert('Error al importar: ' + (err instanceof Error ? err.message : 'Error desconocido'));
        } finally {
            setIsLoading(false);
        }
    };

    /* ─── PREVIEW SCREEN ─── */
    if (preview) {
        return (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.875rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
                            Confirmar Importación
                        </h2>
                        <p style={{ color: '#64748b' }}>{preview.length} registros detectados. Revise antes de guardar.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button onClick={() => setPreview(null)} style={{ border: '2px solid #cbd5e1', color: '#475569', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontWeight: 700, cursor: 'pointer', background: 'white' }}>
                            CANCELAR
                        </button>
                        <button onClick={handleConfirm} disabled={isLoading} className="enamel-gloss btn-hover-effect"
                            style={{ backgroundColor: '#16a34a', color: 'white', padding: '0.75rem 2rem', borderRadius: '0.75rem', fontWeight: 700, cursor: 'pointer', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                            {isLoading ? 'GUARDANDO...' : 'CONFIRMAR Y GUARDAR'}
                        </button>
                    </div>
                </header>

                <div className="glass-card" style={{ borderRadius: '1rem', overflow: 'hidden', maxHeight: '60vh', overflowY: 'auto' }}>
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0 }}>
                            <tr>
                                {['Nombre del Socio', 'Domicilio', 'Monto'].map(h => (
                                    <th key={h} style={{ padding: '1rem 2rem', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {preview.map((row, i) => (
                                <tr key={i} style={{ borderTop: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '1.25rem 2rem', fontWeight: 700, fontSize: '1.125rem' }}>{row.name}</td>
                                    <td style={{ padding: '1.25rem 2rem', color: '#475569', fontWeight: 500 }}>{row.address}</td>
                                    <td style={{ padding: '1.25rem 2rem', fontFamily: 'JetBrains Mono, monospace', color: '#d32f2f', fontWeight: 700, fontSize: '1.25rem' }}>${row.amount.toLocaleString('es-AR')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    /* ─── UPLOAD SCREEN ─── */
    return (
        <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: 'clamp(1.75rem, 6vw, 3rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.5rem', color: '#0f172a' }}>
                    Bienvenido, Oficial.
                </h2>
                <p style={{ fontSize: 'clamp(1rem, 3vw, 1.25rem)', color: '#64748b' }}>Inicie la gestión mensual cargando el padrón de socios.</p>
            </header>

            <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                style={{
                    position: 'relative',
                    height: 'clamp(280px, 50vw, 400px)',
                    borderRadius: '1rem',
                    border: `4px dashed ${isDragging ? '#d32f2f' : '#e2e8f0'}`,
                    backgroundColor: isDragging ? '#fef2f2' : 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                    transition: 'all 0.2s ease',
                    overflow: 'hidden',
                }}
            >
                {/* Chevron stripe top */}
                <div className="chevron-stripe" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '8px', borderRadius: '0.75rem 0.75rem 0 0' }} />

                <div style={{ width: '6rem', height: '6rem', backgroundColor: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <UploadCloud style={{ width: '3rem', height: '3rem', color: '#94a3b8' }} />
                </div>

                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Arrastre su archivo Excel aquí</h3>
                <p style={{ color: '#94a3b8', marginBottom: '2rem', fontWeight: 500 }}>O haga clic para buscar en su computadora</p>

                <label
                    className="enamel-gloss btn-hover-effect"
                    style={{
                        backgroundColor: '#d32f2f',
                        color: 'white',
                        padding: '1rem 2.5rem',
                        borderRadius: '0.75rem',
                        fontWeight: 700,
                        fontSize: '1.125rem',
                        cursor: 'pointer',
                        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                    }}
                >
                    <FileSpreadsheet style={{ width: '1.25rem', height: '1.25rem' }} />
                    SELECCIONAR ARCHIVO
                    <input type="file" style={{ display: 'none' }} onChange={handleFileInput} accept=".xlsx,.xls,.csv" />
                </label>

                <p style={{ marginTop: '2rem', fontSize: '0.875rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info style={{ width: '1rem', height: '1rem' }} />
                    El archivo debe contener columnas: Nombre, Dirección y Monto.
                </p>
            </div>
        </div>
    );
}
