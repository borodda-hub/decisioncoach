import type { ReactNode } from 'react';
import { ClerkProvider } from '@clerk/nextjs';
import { Nav } from '@/components/Nav';
import { ConsentModal } from '@/components/ConsentModal';
import './globals.css';

export const metadata = {
  title: 'DecisionCoach.io',
  description:
    'AI-powered Decision Quality coaching practice, debriefs, and cohort analytics.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider>
    <html lang="en">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Nav />
        <ConsentModal />
        {children}
      </body>
    </html>
    </ClerkProvider>
  );
}
