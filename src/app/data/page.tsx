import type { Metadata } from 'next';
import { DataDocumentation } from '@/components/data-documentation';
export const metadata: Metadata = { title: 'Data & API — Exposure Guard' };
export default function Page() {
  return <DataDocumentation />;
}
