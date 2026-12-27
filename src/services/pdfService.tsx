import { Document, Image, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer';
import QRCode from 'qrcode';
import type { Certificate } from '../types';
import { config } from '../config';

const styles = StyleSheet.create({
  page: { padding: 34, backgroundColor: '#f8f7f2', color: '#121212', fontFamily: 'Helvetica' },
  frame: { flex: 1, border: '1.5px solid #171717', padding: 22, position: 'relative' },
  accentBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, flexDirection: 'row' },
  accentBlue: { flex: 1, backgroundColor: '#4285f4' },
  accentRed: { flex: 1, backgroundColor: '#ea4335' },
  accentYellow: { flex: 1, backgroundColor: '#fbbc04' },
  accentGreen: { flex: 1, backgroundColor: '#34a853' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  logo: { width: 150, height: 30, objectFit: 'contain' },
  devfestLogo: { width: 132, height: 30, objectFit: 'contain' },
  tiny: { fontSize: 8, letterSpacing: 1.5, color: '#555', textTransform: 'uppercase' },
  kicker: { marginTop: 48, fontSize: 10, letterSpacing: 3, color: '#e94235', textTransform: 'uppercase', textAlign: 'center' },
  title: { marginTop: 9, fontSize: 33, fontFamily: 'Times-Roman', textAlign: 'center' },
  nameLabel: { marginTop: 28, fontSize: 10, color: '#555', textAlign: 'center' },
  name: { marginTop: 8, fontSize: 30, fontFamily: 'Times-Bold', textAlign: 'center', color: '#202124' },
  rule: { width: 130, borderBottom: '1px solid #e94235', margin: '12px auto 0' },
  copy: { margin: '22px auto 0', maxWidth: 480, fontSize: 11, lineHeight: 1.55, textAlign: 'center', color: '#393939' },
  bottom: { position: 'absolute', left: 22, right: 22, bottom: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  signature: { width: 90, height: 34, objectFit: 'contain' },
  signText: { fontSize: 8, color: '#555', borderTop: '1px solid #aaa', paddingTop: 4, width: 115 },
  qr: { width: 70, height: 70, backgroundColor: '#f8f7f2' },
  id: { fontSize: 7, color: '#555', marginTop: 4, textAlign: 'center' },
});

function CertificateDocument({ certificate, qrData, signatureData, logoData, devfestData }: { certificate: Certificate; qrData: string; signatureData: string; logoData: string; devfestData: string }) {
  const issueDate = new Date(certificate.issued_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  return <Document title={`GDG DevFest 2026 · ${certificate.volunteer_name}`} author="GDG Jammu">
    <Page size="A4" orientation="landscape" style={styles.page}>
      <View style={styles.frame}>
        <View style={styles.accentBar}><View style={styles.accentBlue} /><View style={styles.accentRed} /><View style={styles.accentYellow} /><View style={styles.accentGreen} /></View>
        <View style={styles.top}>
          <Image src={logoData} style={styles.logo} />
          <View style={{ alignItems: 'flex-end' }}><Image src={devfestData} style={styles.devfestLogo} /><Text style={{ ...styles.tiny, marginTop: 4 }}>Build what matters.</Text><Text style={{ ...styles.tiny, marginTop: 5, color: '#e94235' }}>Issued {issueDate}</Text></View>
        </View>
        <Text style={styles.kicker}>Certificate of appreciation</Text>
        <Text style={styles.title}>Volunteer Certificate</Text>
        <Text style={styles.nameLabel}>This certificate is proudly presented to</Text>
        <Text style={styles.name}>{certificate.volunteer_name}</Text>
        <View style={styles.rule} />
        <Text style={styles.copy}>In recognition of their valuable contribution, dedication, and support as a volunteer at GDG DevFest Jammu 2026. Thank you for helping us build a stronger developer community.</Text>
        <View style={styles.bottom}>
          <View><Image src={signatureData} style={styles.signature} /><Text style={styles.signText}>GDG Jammu · Organising team</Text></View>
          <View><Image src={qrData} style={styles.qr} /><Text style={styles.id}>ID · {certificate.id}</Text></View>
        </View>
      </View>
    </Page>
  </Document>;
}

export async function downloadCertificate(certificate: Certificate) {
  const url = `${config.appBaseUrl.replace(/\/$/, '')}/verify/${certificate.id}`;
  const qrData = await QRCode.toDataURL(url, { errorCorrectionLevel: 'H', margin: 2, width: 320, color: { dark: '#121212', light: '#f8f7f2' } });
  const [signatureData, logoData, devfestData] = await Promise.all([
    fetchAsDataUrl('/assets/signature.png'),
    convertImageToPng('/assets/gdg-jammu-logo.webp'),
    convertImageToPng('/assets/devfest-wordmark.webp'),
  ]);
  const blob = await pdf(<CertificateDocument certificate={certificate} qrData={qrData} signatureData={signatureData} logoData={logoData} devfestData={devfestData} />).toBlob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `GDG-DevFest-2026-Volunteer-${certificate.volunteer_name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}.pdf`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function fetchAsDataUrl(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Certificate artwork could not be loaded.');
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function convertImageToPng(path: string) {
  const source = await fetchAsDataUrl(path);
  const image = new window.Image();
  image.src = source;
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Certificate artwork could not be decoded.')); });
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth * scale;
  canvas.height = image.naturalHeight * scale;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Certificate artwork could not be prepared.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}
