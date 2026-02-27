import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RetentionOS Pro',
  description: 'Content intelligence for Web3 creators',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors">
        {children}
      </body>
    </html>
  );
}