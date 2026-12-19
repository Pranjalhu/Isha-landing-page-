import localFont from 'next/font/local';
import './globals.css';

const outfit = localFont({ variable: '--f-sans', display: 'swap', src: [
  { path: '../fonts/outfit-latin-400-normal.woff2', weight: '400' },
  { path: '../fonts/outfit-latin-600-normal.woff2', weight: '600' },
  { path: '../fonts/outfit-latin-800-normal.woff2', weight: '800' },
] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>{children}</body>
    </html>
  );
}
