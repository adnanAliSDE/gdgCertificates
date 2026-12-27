import { AlertCircle, ArrowLeft, CheckCircle2, ClipboardCheck, LoaderCircle, Search, ShieldCheck, XCircle } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { verifyCertificate } from '../services/certificateService';
import type { VerificationResponse } from '../types';

export function VerifyPage() {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const [certificateId, setCertificateId] = useState('');
  const [result, setResult] = useState<VerificationResponse>();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(Boolean(uuid));

  async function verify(id = uuid) {
    const normalized = id?.trim() || '';
    if (!normalized) return;
    setLoading(true); setError(false); setResult(undefined);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {
      setResult({ status: 'not_found' }); setLoading(false); return;
    }
    try { setResult(await verifyCertificate(normalized)); } catch { setError(true); } finally { setLoading(false); }
  }

  useEffect(() => { if (uuid) void verify(uuid); }, [uuid]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const normalized = certificateId.trim();
    if (normalized) navigate(`/verify/${normalized}`);
  }

  const status = result?.status;
  const certificate = result?.status === 'valid' ? result.certificate : undefined;
  const showLookup = !uuid && !loading && !result && !error;

  return <main className="verify-page">
    <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to certificate portal</Link>
    {showLookup ? <section className="verification-card verification-lookup">
      <div className="lookup-mark"><ClipboardCheck size={30} /></div>
      <p className="eyebrow">Public certificate verification</p>
      <h1>Verify a certificate.</h1>
      <p className="lead">Enter the certificate ID printed beside the QR code to confirm its authenticity.</p>
      <form className="verify-form" onSubmit={submit}>
        <label htmlFor="certificate-id">Certificate ID</label>
        <div className="verify-input"><Search size={17} /><input id="certificate-id" value={certificateId} onChange={event => setCertificateId(event.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoComplete="off" /></div>
        <button className="button button-dark" type="submit">Verify certificate <ShieldCheck size={17} /></button>
      </form>
    </section> : <section className={`verification-card ${status || ''}`}>
      {loading ? <div className="state"><LoaderCircle className="spin" size={40} /><p>Checking certificate authenticity…</p></div> : error ? <div className="state"><AlertCircle size={40} /><p>Verification is temporarily unavailable.</p><button className="button button-secondary" onClick={() => verify()}>Try again</button></div> : status === 'valid' && certificate ? <>
        <div className="status-mark"><CheckCircle2 size={36} /></div><p className="eyebrow">Verification status · Valid</p><h1>Certificate verified.</h1><p className="lead">This certificate is authentic and was issued by GDG Jammu.</p>
        <div className="certificate-details"><div><span>Presented to</span><strong>{certificate.volunteer_name}</strong></div><div><span>Event</span><strong>{certificate.event_name}</strong></div><div><span>Certificate type</span><strong>{certificate.certificate_type}</strong></div><div><span>Issued</span><strong>{new Date(certificate.issued_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</strong></div></div>
        <p className="certificate-id"><ShieldCheck size={15} /> Certificate ID · {certificate.id}</p>
      </> : status === 'revoked' ? <div className="state revoked"><XCircle size={40} /><p className="eyebrow">Verification status · Revoked</p><h1>Certificate revoked.</h1><p>This certificate is no longer considered valid.</p></div> : <div className="state"><AlertCircle size={40} /><p className="eyebrow">Verification status</p><h1>Certificate not found.</h1><p>The certificate ID could not be verified against the GDG Jammu records.</p><Link className="button button-secondary" to="/verify">Try another certificate</Link></div>}
    </section>}
    <p className="verify-footnote">GDG Jammu · DevFest Jammu 2026 · Build good things, together.</p>
  </main>;
}
