import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Users, CheckCircle, Clock, CloudOff } from 'lucide-react';
import { fetchMembers, toggleMemberPaid } from '../services/membersService';
import type { Member } from '../types';

export function DashboardView() {
    const [searchTerm, setSearchTerm] = useState('');
    const queryClient = useQueryClient();

    const { data: members = [], isLoading, isError } = useQuery<Member[]>({
        queryKey: ['members'],
        queryFn: fetchMembers,
        staleTime: 1000 * 60,
    });

    const toggleMutation = useMutation({
        mutationFn: ({ id, paid }: { id: number; paid: boolean }) => toggleMemberPaid(id, paid),
        onMutate: async ({ id, paid }) => {
            await queryClient.cancelQueries({ queryKey: ['members'] });
            const prev = queryClient.getQueryData<Member[]>(['members']);
            queryClient.setQueryData<Member[]>(['members'], old =>
                old?.map(m => m.id === id ? { ...m, paid, sync_status: 'local' } : m) ?? []
            );
            return { prev };
        },
        onError: (_err, _vars, ctx) => {
            if (ctx?.prev) queryClient.setQueryData(['members'], ctx.prev);
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
    });

    const filtered = members.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.address.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const paidCount = members.filter(m => m.paid).length;
    const pendingCount = members.length - paidCount;

    if (isLoading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '16rem' }}>
            <div style={{ width: '2.5rem', height: '2.5rem', border: '4px solid #d32f2f', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (isError) return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '16rem', color: '#64748b', gap: '1rem' }}>
            <CloudOff style={{ width: '4rem', height: '4rem' }} />
            <p style={{ fontWeight: 700, fontSize: '1.125rem' }}>Error al cargar los datos.</p>
        </div>
    );

    return (
        <div>
            {/* Title + Search */}
            <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
                    Gestión de Socios
                </h2>
                <div style={{ position: 'relative', maxWidth: '100%' }}>
                    <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', width: '1.25rem', height: '1.25rem' }} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o dirección..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%', paddingLeft: '3rem', paddingRight: '1rem', paddingTop: '0.875rem', paddingBottom: '0.875rem',
                            borderRadius: '0.75rem', border: '2px solid #e2e8f0', outline: 'none',
                            fontFamily: 'inherit', fontSize: '0.9375rem', fontWeight: 500, boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                            transition: 'border-color 0.2s',
                        }}
                        onFocus={e => (e.target.style.borderColor = '#d32f2f')}
                        onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                    />
                </div>
            </div>

            {/* Stats — 1 col on mobile, 3 on md+ */}
            <div className="stats-grid" style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                    { icon: Users, label: 'Total Socios', value: members.length, bg: '#dbeafe', color: '#2563eb' },
                    { icon: CheckCircle, label: 'Pagados', value: paidCount, bg: '#dcfce7', color: '#16a34a' },
                    { icon: Clock, label: 'Pendientes', value: pendingCount, bg: '#fee2e2', color: '#d32f2f' },
                ].map(({ icon: Icon, label, value, bg, color }) => (
                    <div key={label} style={{ backgroundColor: 'white', padding: '1.25rem', borderRadius: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '3rem', height: '3rem', backgroundColor: bg, borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', shrink: 0 } as React.CSSProperties}>
                            <Icon style={{ width: '1.4rem', height: '1.4rem', color }} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.7rem', fontWeight: 900, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</p>
                            <p style={{ fontSize: '1.75rem', fontWeight: 900, lineHeight: 1 }}>{value.toLocaleString('es-AR')}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Members — cards on mobile, table on md+ */}
            {members.length === 0 ? (
                <div className="glass-card" style={{ borderRadius: '1rem', padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                    <Users style={{ width: '3rem', height: '3rem', margin: '0 auto 1rem', opacity: 0.4 }} />
                    <p style={{ fontWeight: 700 }}>No hay socios registrados.</p>
                    <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Importe un archivo Excel para comenzar.</p>
                </div>
            ) : (
                <>
                    {/* Mobile cards */}
                    <div className="md:hidden" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {filtered.map(member => (
                            <div key={member.id} style={{ backgroundColor: 'white', borderRadius: '0.875rem', padding: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', border: '1px solid #f1f5f9' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{member.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.125rem' }}>{member.address}</div>
                                    </div>
                                    <span style={{ fontWeight: 900, fontFamily: 'JetBrains Mono, monospace', fontSize: '1rem', color: '#334155', marginLeft: '0.5rem' }}>
                                        ${Number(member.amount).toLocaleString('es-AR')}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                                    {member.paid ? (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#16a34a', fontWeight: 700, fontSize: '0.75rem', backgroundColor: '#f0fdf4', padding: '0.25rem 0.625rem', borderRadius: '9999px' }}>
                                            <CheckCircle style={{ width: '0.875rem', height: '0.875rem' }} /> PAGADO
                                        </span>
                                    ) : (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#f97316', fontWeight: 700, fontSize: '0.75rem', backgroundColor: '#fff7ed', padding: '0.25rem 0.625rem', borderRadius: '9999px' }}>
                                            <Clock style={{ width: '0.875rem', height: '0.875rem' }} /> PENDIENTE
                                        </span>
                                    )}
                                    <button
                                        onClick={() => toggleMutation.mutate({ id: member.id, paid: !member.paid })}
                                        style={{
                                            padding: '0.5rem 1rem', borderRadius: '0.625rem', fontWeight: 700, fontSize: '0.8rem',
                                            cursor: 'pointer', transition: 'all 0.2s',
                                            border: member.paid ? '2px solid #16a34a' : '2px solid #d32f2f',
                                            backgroundColor: member.paid ? '#16a34a' : '#d32f2f',
                                            color: 'white',
                                        }}
                                    >
                                        {member.paid ? '✓ Pagado' : 'Marcar Pagado'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop table */}
                    <div className="glass-card hidden md:block" style={{ borderRadius: '1rem', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                            <thead style={{ backgroundColor: '#0a192f', color: 'white' }}>
                                <tr>
                                    {['Estado', 'Socio', 'Monto', 'Acciones'].map((h, i) => (
                                        <th key={h} style={{ padding: '1.25rem 2rem', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: i === 3 ? 'right' : 'left' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(member => (
                                    <tr
                                        key={member.id}
                                        style={{ borderTop: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                    >
                                        <td style={{ padding: '1.5rem 2rem' }}>
                                            {member.paid ? (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#16a34a', fontWeight: 700, fontSize: '0.75rem', backgroundColor: '#f0fdf4', padding: '0.25rem 0.75rem', borderRadius: '9999px' }}>
                                                    <CheckCircle style={{ width: '1rem', height: '1rem' }} /> PAGADO
                                                </span>
                                            ) : (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#f97316', fontWeight: 700, fontSize: '0.75rem', backgroundColor: '#fff7ed', padding: '0.25rem 0.75rem', borderRadius: '9999px' }}>
                                                    <Clock style={{ width: '1rem', height: '1rem' }} /> PENDIENTE
                                                </span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1.5rem 2rem' }}>
                                            <div style={{ fontWeight: 800, fontSize: '1.125rem', color: '#0f172a', lineHeight: 1.25 }}>{member.name}</div>
                                            <div style={{ fontSize: '0.875rem', color: '#94a3b8', fontWeight: 500, marginTop: '0.125rem' }}>{member.address}</div>
                                        </td>
                                        <td style={{ padding: '1.5rem 2rem', fontWeight: 900, fontSize: '1.25rem', fontFamily: 'JetBrains Mono, monospace', color: '#334155' }}>
                                            ${Number(member.amount).toLocaleString('es-AR')}
                                        </td>
                                        <td style={{ padding: '1.5rem 2rem', textAlign: 'right' }}>
                                            <button
                                                onClick={() => toggleMutation.mutate({ id: member.id, paid: !member.paid })}
                                                style={{
                                                    padding: '0.75rem 1.5rem', borderRadius: '0.75rem', fontWeight: 900, fontSize: '0.875rem',
                                                    letterSpacing: '-0.02em', cursor: 'pointer', transition: 'all 0.2s',
                                                    border: member.paid ? '2px solid #16a34a' : '2px solid #d32f2f',
                                                    backgroundColor: 'white',
                                                    color: member.paid ? '#16a34a' : '#d32f2f',
                                                }}
                                                onMouseEnter={e => {
                                                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = member.paid ? '#16a34a' : '#d32f2f';
                                                    (e.currentTarget as HTMLButtonElement).style.color = 'white';
                                                }}
                                                onMouseLeave={e => {
                                                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'white';
                                                    (e.currentTarget as HTMLButtonElement).style.color = member.paid ? '#16a34a' : '#d32f2f';
                                                }}
                                            >
                                                {member.paid ? '✓ PAGADO' : 'MARCAR COMO PAGADO'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .stats-grid { grid-template-columns: 1fr; }
        @media (min-width: 640px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
        .md\\:hidden { display: flex !important; }
        .md\\:block { display: none !important; }
        .hidden { display: none !important; }
        @media (min-width: 768px) {
          .md\\:hidden { display: none !important; }
          .md\\:block { display: block !important; }
          .hidden.md\\:block { display: block !important; }
        }
      `}</style>
        </div>
    );
}
