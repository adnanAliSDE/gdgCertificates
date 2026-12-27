import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, response } from '../_shared/cors.ts';

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const eventIssueDate = '2026-12-27T00:00:00+05:30';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!emailPattern.test(email) || email.length > 254) return response({ error: 'Invalid request.' }, 400);
    const { data: volunteer, error: volunteerError } = await supabase.from('volunteers').select('id, name').eq('email', email).maybeSingle();
    if (volunteerError || !volunteer) return response({ error: 'Certificate not found.' }, 404);
    const eventName = 'GDG DevFest Jammu 2026'; const certificateType = 'Volunteer';
    let { data: certificate } = await supabase.from('certificates').select('id, event_name, certificate_type, issued_at').eq('volunteer_id', volunteer.id).eq('event_name', eventName).eq('certificate_type', certificateType).maybeSingle();
    if (!certificate) {
      const inserted = await supabase.from('certificates').insert({ volunteer_id: volunteer.id, event_name: eventName, certificate_type: certificateType, issued_at: eventIssueDate }).select('id, event_name, certificate_type, issued_at').maybeSingle();
      if (inserted.error) {
        const retry = await supabase.from('certificates').select('id, event_name, certificate_type, issued_at').eq('volunteer_id', volunteer.id).eq('event_name', eventName).eq('certificate_type', certificateType).maybeSingle();
        if (retry.error || !retry.data) return response({ error: 'Unable to issue certificate.' }, 500);
        certificate = retry.data;
      } else certificate = inserted.data;
    }
    return response({ success: true, certificate: { id: certificate!.id, volunteer_name: volunteer.name, event_name: certificate!.event_name, certificate_type: certificate!.certificate_type, issued_at: certificate!.issued_at } });
  } catch { return response({ error: 'Unable to process request.' }, 500); }
});
