'use client';
import { useEffect, useState } from 'react';
import type { PortfolioPosition } from '@/lib/exposure/types';
import { portfolioSchema } from '@/lib/exposure/validation';
const storageKey = 'exposure-guard:portfolio:v1';
export function usePortfolio() {
  const [positions, setPositions] = useState<PortfolioPosition[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = portfolioSchema.safeParse(JSON.parse(raw));
        // Restore browser-owned external state after hydration.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (parsed.success) setPositions(parsed.data);
        else
          setNotice(
            'Saved portfolio was invalid and was not loaded. Start a new portfolio or load the example.',
          );
      }
    } catch {
      setNotice('Local storage could not be read. You can continue in this session.');
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(positions));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotice(
        'Changes could not be saved in local storage. This session still works, but refreshing may lose edits.',
      );
    }
  }, [positions, ready]);
  return { positions, setPositions, ready, notice };
}
