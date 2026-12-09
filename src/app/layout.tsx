import type { Metadata, Viewport } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import './globals.css';
import { MarketProvider } from '@/components/market-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
export const viewport: Viewport = { interactiveWidget: 'resizes-content' };
export const metadata: Metadata = {
  title: 'Exposure Guard — RWA Portfolio Intelligence',
  description:
    'Understand the assets and issuers behind your token portfolio. Compare a hypothetical investment before you buy.',
  openGraph: {
    title: 'Exposure Guard — RWA Portfolio Intelligence',
    description: 'Understand your portfolio exposure before you invest in another RWA token.',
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
        <TooltipProvider>
          <MarketProvider>{children}</MarketProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
