import type { Metadata } from 'next';
import { Explorer } from '@/components/explorer';
export const metadata: Metadata = { title: 'Explore RWA tokens — Exposure Guard' };
export default function Page() {
  return <Explorer />;
}
