import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import './ai.css';
import './usability.css';
export const metadata: Metadata = {
  title: 'ExposureGuard AI — See the exposure behind every token.',
  description:
    'See how your next RWA trade changes your underlying asset exposure and issuer concentration. Built with the CoinMarketCap RWA API.',
  openGraph: {
    title: 'ExposureGuard AI',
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
        {children}
      </body>
    </html>
  );
}
