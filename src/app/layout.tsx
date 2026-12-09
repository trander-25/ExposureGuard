import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
export const metadata: Metadata = {
  title: 'Exposure Guard — Different tokens. Same hidden risk.',
  description:
    'See how your next RWA trade changes your underlying asset exposure and issuer concentration. Built with the CoinMarketCap RWA API.',
  openGraph: {
    title: 'Exposure Guard',
    description: 'Different tokens. Same hidden risk.',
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
