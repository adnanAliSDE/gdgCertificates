import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const file = process.argv[2] || 'volunteers.csv';
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean);
const rows = lines.slice(1).map((line, index) => { const [name, email] = line.split(',').map(value => value.trim()); return { row: index + 2, name, email: email?.toLowerCase() }; });
const valid = rows.filter(row => row.name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email || ''));
const invalid = rows.filter(row => !valid.includes(row));
const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data, error } = valid.length ? await client.from('volunteers').upsert(valid.map(({ name, email }) => ({ name, email })), { onConflict: 'email', ignoreDuplicates: true }).select('email') : { data: [], error: null };
if (error) throw new Error(error.message);
console.log(`Imported ${data?.length || 0} new volunteer(s); skipped ${valid.length - (data?.length || 0)} existing; rejected ${invalid.length}.`);
if (invalid.length) console.log('Rejected rows:', invalid.map(row => row.row).join(', '));
