import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, response } from '../_shared/cors.ts';

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const body = await request.json(); const uuid = typeof body?.uuid === 'string' ? body.uuid.trim() : '';
    if (!uuidPattern.test(uuid)) return response({ status: 'not_found' });
    const { data, error } = await supabase.from('certificates').select('id, event_name, certificate_type, issued_at, revoked_at, volunteers(name)').eq('id', uuid).maybeSingle();
    if (error || !data) return response({ status: 'not_found' });
    if (data.revoked_at) return response({ status: 'revoked' });
    const volunteer = Array.isArray(data.volunteers) ? data.volunteers[0] : data.volunteers;
    return response({ status: 'valid', certificate: { id: data.id, volunteer_name: volunteer?.name, event_name: data.event_name, certificate_type: data.certificate_type, issued_at: data.issued_at } });
  } catch { return response({ status: 'not_found' }); }
});
