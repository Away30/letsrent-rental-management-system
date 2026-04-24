import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LetsRent Rental Management System',
  description: 'Take-home rental management system with a Next.js admin UI.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
