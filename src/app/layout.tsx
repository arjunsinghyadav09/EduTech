import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Syne } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const syne = Syne({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'EduFlow — Learn. Build. Grow.',
  description:
    'An AI-powered learning platform connecting educators and students. Create courses, track progress, and accelerate your career.',
  keywords: ['education', 'online learning', 'courses', 'AI', 'edtech'],
  openGraph: {
    title: 'EduFlow',
    description: 'AI-powered online learning platform',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
