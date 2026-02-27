import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { UploadCloud, Users, Printer, ShieldAlert, Menu, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

const navItems = [
    { path: '/', icon: UploadCloud, label: '1. IMPORTAR EXCEL' },
    { path: '/socios', icon: Users, label: '2. VER SOCIOS' },
    { path: '/imprimir', icon: Printer, label: '3. IMPRIMIR RECIBOS' },
];

export function Sidebar() {
    const [open, setOpen] = useState(false);

    const navContent = (
        <>
            {/* Brand */}
            <div className="p-6 md:p-8" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 md:w-12 md:h-12 rounded flex items-center justify-center enamel-gloss shadow-lg shrink-0"
                        style={{ backgroundColor: '#d32f2f' }}
                    >
                        <ShieldAlert className="w-5 h-5 md:w-6 md:h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-base md:text-xl font-extrabold tracking-tighter leading-tight" style={{ color: '#ef4444' }}>
                            BOMBEROS VOLUNTARIOS
                        </h1>
                        <p className="text-xs uppercase tracking-widest font-bold" style={{ color: '#ffffffff' }}>
                            Marcos Juárez
                        </p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 py-6 md:py-10">
                {navItems.map(({ path, icon: Icon, label }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === '/'}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                            `w-full flex items-center gap-4 px-6 md:px-8 py-4 md:py-5 text-sm font-bold tracking-wide transition-all ${isActive ? 'step-active' : ''}`
                        }
                        style={({ isActive }) => !isActive ? { color: '#94a3b8' } : {}}
                        onMouseEnter={(e) => {
                            if (!(e.currentTarget as HTMLElement).classList.contains('step-active')) {
                                (e.currentTarget as HTMLElement).style.color = 'white';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!(e.currentTarget as HTMLElement).classList.contains('step-active')) {
                                (e.currentTarget as HTMLElement).style.color = '#94a3b8';
                            }
                        }}
                    >
                        <Icon className="w-5 h-5 md:w-6 md:h-6 shrink-0" />
                        {label}
                    </NavLink>
                ))}
            </nav>

            {/* Status */}
            <div className="p-6 md:p-8" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
                <div className="flex items-center gap-2 text-xs" style={{ color: '#94a3b8' }}>
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    SISTEMA EN LÍNEA
                </div>
                {!isSupabaseConfigured && (
                    <div className="flex items-center gap-2 text-xs mt-2" style={{ color: '#facc15' }}>
                        <div className="w-2 h-2 rounded-full bg-yellow-400" />
                        MODO DEMO (sin Supabase)
                    </div>
                )}
            </div>
        </>
    );

    return (
        <>
            {/* ── MOBILE TOPBAR ── */}
            <div
                className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3"
                style={{ backgroundColor: '#0a192f', color: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded flex items-center justify-center enamel-gloss" style={{ backgroundColor: '#d32f2f' }}>
                        <ShieldAlert className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-extrabold text-sm tracking-tighter" style={{ color: '#ef4444' }}>BOMBEROS VLT.</span>
                </div>
                <button
                    onClick={() => setOpen(!open)}
                    style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '0.25rem' }}
                >
                    {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* ── MOBILE OVERLAY ── */}
            {open && (
                <div
                    className="md:hidden fixed inset-0 z-20"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                    onClick={() => setOpen(false)}
                />
            )}

            {/* ── MOBILE DRAWER ── */}
            <aside
                className="md:hidden fixed top-0 left-0 h-full z-30 flex flex-col transition-transform duration-300"
                style={{
                    backgroundColor: '#0a192f',
                    color: 'white',
                    width: '280px',
                    transform: open ? 'translateX(0)' : 'translateX(-100%)',
                    boxShadow: '4px 0 20px rgba(0,0,0,0.4)',
                }}
            >
                {navContent}
            </aside>

            {/* ── DESKTOP SIDEBAR ── */}
            <aside
                className="hidden md:flex no-print w-72 h-screen fixed left-0 top-0 flex-col z-20 shadow-2xl"
                style={{ backgroundColor: '#0a192f', color: 'white' }}
            >
                {navContent}
            </aside>
        </>
    );
}
