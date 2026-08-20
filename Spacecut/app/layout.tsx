import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SpaceCut - Elite Grooming & AI CRM',
  description: 'Sistema completo de gestão de salão com inteligência artificial para marketing, retenção de clientes e agendamentos via WhatsApp.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-gray-900 antialiased selection:bg-black selection:text-white">
        {children}
      </body>
    </html>
  );
}
