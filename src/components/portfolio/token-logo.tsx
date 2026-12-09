'use client';
import { useState } from 'react';
import Image from 'next/image';
// These token-specific CMC CDN assets were checked with actual HTTP 200 image responses.
const available = new Set([4705, 5176, 36992, 37005, 38093, 40213, 40215]);
export function TokenLogo({ cryptoId, name }: { cryptoId: number; name: string }) {
  const [failed, setFailed] = useState(false);
  return available.has(cryptoId) && !failed ? (
    <Image
      className="token-logo"
      src={`https://s2.coinmarketcap.com/static/img/coins/64x64/${cryptoId}.png`}
      width={30}
      height={30}
      alt=""
      unoptimized
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="token-logo-fallback" aria-hidden="true">
      {name.slice(0, 1)}
    </span>
  );
}
