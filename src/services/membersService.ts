import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Member, ImportRow } from '../types';

// ─── MOCK DATA (used when Supabase is not configured) ───────────────────────
let mockMembers: Member[] = [
    { id: 1, name: 'JUAN PÉREZ', address: 'AV. SAN MARTÍN 450', amount: 1500, paid: false, sync_status: 'synced' },
    { id: 2, name: 'MARIA GARCIA', address: 'RIVADAVIA 12', amount: 1500, paid: true, sync_status: 'synced' },
    { id: 3, name: 'ROBERTO SÁNCHEZ', address: 'CALLE 9 DE JULIO 88', amount: 2000, paid: false, sync_status: 'local' },
    { id: 4, name: 'CARLA GÓMEZ', address: 'BELGRANO 1022', amount: 1500, paid: true, sync_status: 'synced' },
    { id: 5, name: 'DIEGO RAMÍREZ', address: 'MITRE 340', amount: 1500, paid: false, sync_status: 'synced' },
    { id: 6, name: 'ANA FERNÁNDEZ', address: 'SARMIENTO 789', amount: 1500, paid: true, sync_status: 'synced' },
    { id: 7, name: 'CARLOS LÓPEZ', address: 'CORRIENTES 2200', amount: 2000, paid: false, sync_status: 'local' },
    { id: 8, name: 'LUCÍA MARTÍNEZ', address: 'FLORIDA 55', amount: 1500, paid: true, sync_status: 'synced' },
];

// ─── FETCH ALL MEMBERS ───────────────────────────────────────────────────────
export async function fetchMembers(): Promise<Member[]> {
    if (!isSupabaseConfigured || !supabase) {
        return mockMembers;
    }
    const { data, error } = await supabase.from('members').select('*').order('name');
    if (error) throw new Error(error.message);
    return data as Member[];
}

// ─── TOGGLE PAID STATUS ──────────────────────────────────────────────────────
export async function toggleMemberPaid(id: number, paid: boolean): Promise<Member> {
    if (!isSupabaseConfigured || !supabase) {
        // Update in-memory mock
        mockMembers = mockMembers.map(m =>
            m.id === id ? { ...m, paid, sync_status: 'local' } : m
        );
        return mockMembers.find(m => m.id === id)!;
    }
    const { data, error } = await supabase
        .from('members')
        .update({ paid, sync_status: 'local' })
        .eq('id', id)
        .select()
        .single();
    if (error) throw new Error(error.message);
    return data as Member;
}

// ─── BULK IMPORT MEMBERS ─────────────────────────────────────────────────────
export async function importMembers(rows: ImportRow[]): Promise<Member[]> {
    const insertRows = rows.map(r => ({
        name: r.name.toUpperCase().trim(),
        address: r.address.toUpperCase().trim(),
        amount: r.amount,
        paid: false,
        sync_status: 'local' as const,
    }));

    if (!isSupabaseConfigured || !supabase) {
        const newMembers: Member[] = insertRows.map((r, i) => ({
            ...r,
            id: mockMembers.length + i + 1,
        }));
        mockMembers = [...newMembers]; // Replace mock data with imported rows
        return newMembers;
    }

    const { data, error } = await supabase.from('members').insert(insertRows).select();
    if (error) throw new Error(error.message);
    return data as Member[];
}
