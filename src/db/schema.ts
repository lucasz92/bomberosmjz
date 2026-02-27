import { pgTable, serial, text, numeric, boolean, timestamp } from 'drizzle-orm/pg-core';

export const members = pgTable('members', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull().default('1500'),
    paid: boolean('paid').notNull().default(false),
    sync_status: text('sync_status').notNull().default('local'),
    created_at: timestamp('created_at').defaultNow(),
});

export type MemberInsert = typeof members.$inferInsert;
export type MemberSelect = typeof members.$inferSelect;
