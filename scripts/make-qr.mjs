// Makes a QR code for the presentation: npm run qr -- https://<user>.github.io/<repo>/
// Writes qr.png and qr.svg in the project folder.
import QRCode from 'qrcode';

const url = process.argv[2];
if (!url || !/^https:\/\//.test(url)) {
  console.error('Usage: npm run qr -- https://<user>.github.io/<repo>/');
  process.exit(1);
}
const opts = { margin: 2, width: 1024, color: { dark: '#2a3445', light: '#ffffff' } };
await QRCode.toFile('qr.png', url, opts);
await QRCode.toFile('qr.svg', url, { ...opts, type: 'svg' });
console.log(`qr.png and qr.svg point to ${url}`);
