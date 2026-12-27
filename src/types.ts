export type Certificate = {
  id: string;
  volunteer_name: string;
  event_name: string;
  certificate_type: string;
  issued_at: string;
};

export type LookupResponse = { success: true; certificate: Certificate };
export type VerificationResponse =
  | { status: 'valid'; certificate: Certificate }
  | { status: 'revoked' }
  | { status: 'not_found' };
