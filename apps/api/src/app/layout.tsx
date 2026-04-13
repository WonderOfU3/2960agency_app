import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '2960 Agency API',
  description: 'API for 2960 Agency platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
