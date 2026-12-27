import { supabase } from './supabase';
import type { LookupResponse, VerificationResponse } from '../types';

const unavailable = () => new Error('Certificate services are not configured yet.');

export async function lookupCertificate(email: string): Promise<LookupResponse> {
  if (!supabase) throw unavailable();
  const { data, error } = await supabase.functions.invoke<LookupResponse>('lookup-volunteer', { body: { email } });
  if (error || !data?.success) throw new Error('We could not find a certificate for that email.');
  return data;
}

export async function verifyCertificate(uuid: string): Promise<VerificationResponse> {
  if (!supabase) throw unavailable();
  const { data, error } = await supabase.functions.invoke<VerificationResponse>('verify-certificate', { body: { uuid } });
  if (error || !data) throw new Error('Verification is temporarily unavailable.');
  return data;
}
