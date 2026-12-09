import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import './globals.css';
import { TooltipProvider } from '@/components/ui/tooltip';
export const metadata: Metadata = {
  title: 'ExposureGuard — Investment impact',
  description:
    'Understand the assets and issuers behind your token portfolio. Compare a hypothetical investment before you buy.',
  openGraph: {
    title: 'ExposureGuard — Investment impact',
    description: 'See the exposure behind every token.',
    type: 'website',
  },
  robots: { index: false, follow: false },
  other: { 'page-type': 'software', 'site-kind': 'software' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-type="software">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to workspace
        </a>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
