import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

export const metadata: Metadata = {
  title: '2960 Agency Admin',
  description: 'Admin dashboard for 2960 Agency',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="bg-paper-100 text-neutral-900">{children}</body>
      </html>
    </ClerkProvider>
  );
}
