import './globals.css';

export const metadata = { title: 'Zgadnij, gdzie jest miasto' };

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
