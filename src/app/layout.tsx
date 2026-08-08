import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Nikhil's Daily Application Pipeline | Zero-Cost AI Job Automation",
  description: 'AI-assisted job discovery, scoring, tailoring, and CRM for M.Sc. Mechanical & Electromobility Engineer Nikhil.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
