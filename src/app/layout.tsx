import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import './ai.css';
import './usability.css';
import './workspace.css';
import './design-system.css';
export const metadata: Metadata = {
  title: 'ExposureGuard — Portfolio exposure',
  description:
    'Understand the assets and issuers behind your token portfolio. Compare a hypothetical investment before you buy.',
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
