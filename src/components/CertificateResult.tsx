import { Check, Download, ExternalLink, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Certificate } from '../types';
import { downloadCertificate } from '../services/pdfService';

export function CertificateResult({ certificate }: { certificate: Certificate }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  async function handleDownload() { setError(''); setDownloading(true); try { await downloadCertificate(certificate); } catch { setError('We could not generate the PDF. Please try again.'); } finally { setDownloading(false); } }
  return <section className="result-card" aria-live="polite"><div className="result-icon"><Check size={22} /></div><div><p className="eyebrow">Certificate ready</p><h2>{certificate.volunteer_name}</h2><p className="muted">Your official volunteer certificate for {certificate.event_name} is ready to download.</p></div><div className="result-meta"><span>Certificate type <strong>{certificate.certificate_type}</strong></span><span>Certificate ID <strong>{certificate.id.slice(0, 8)}…</strong></span></div><div className="result-actions"><button className="button button-primary" onClick={handleDownload} disabled={downloading}>{downloading ? <LoaderCircle className="spin" size={18} /> : <Download size={18} />}{downloading ? 'Preparing PDF…' : 'Download certificate PDF'}</button><Link className="button button-secondary" to={`/verify/${certificate.id}`}>Verify certificate <ExternalLink size={16} /></Link></div>{error && <p className="form-error">{error}</p>}</section>;
}
