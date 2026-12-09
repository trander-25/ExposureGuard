'use client';
import { useMemo, useState } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
import { money } from '@/lib/formatting';
export function IdentityMap({
  positions,
  catalog,
}: {
  positions: PortfolioPosition[];
  catalog: Catalog;
}) {
  const [selected, setSelected] = useState<{
    type: 'token' | 'asset' | 'issuer';
    id: string;
  } | null>(null);
  const rows = useMemo(
    () =>
      positions.map((p) => {
        const token = catalog.tokens.find((t) => t.cryptoId === p.cryptoId && t.rwaId === p.rwaId);
        const asset = token ? catalog.assets.find((a) => a.rwaId === token.rwaId) : null;
        return { position: p, token, asset };
      }),
    [positions, catalog],
  );
  const related = rows.filter(
    (r) =>
      !selected ||
      (selected.type === 'token'
        ? String(r.position.cryptoId) === selected.id
        : selected.type === 'asset'
          ? String(r.asset?.rwaId || 'unknown') === selected.id
          : (r.token?.issuerId || 'unknown') === selected.id),
  );
  return (
    <section className="identity-section" aria-labelledby="identity-title">
      <div className="section-heading">
        <div>
          <h2 id="identity-title">
            <Network size={22} /> Exposure map
          </h2>
          <p>
            Verified relationships, not ticker similarity. Select a node to inspect linked
            positions.
          </p>
        </div>
      </div>
      <div className="panel">
        <div className="identity-head">
          <span>Token representation</span>
          <span>Underlying reference</span>
          <span>Token issuer</span>
        </div>
        {rows.length ? (
          rows.map((r) => (
            <div className="identity-row" key={r.position.positionId}>
              <button
                onClick={() => setSelected({ type: 'token', id: String(r.position.cryptoId) })}
              >
                <strong>{r.token?.symbol || 'Unknown token'}</strong>
                <small>crypto_id {r.position.cryptoId}</small>
              </button>
              <ArrowRight size={14} />
              <button
                onClick={() =>
                  setSelected({ type: 'asset', id: String(r.asset?.rwaId || 'unknown') })
                }
              >
                <strong>{r.asset?.symbol || 'Unresolved mapping'}</strong>
                <small>{r.asset ? `rwa_id ${r.asset.rwaId}` : 'Identity unavailable'}</small>
              </button>
              <ArrowRight size={14} />
              <button
                onClick={() => setSelected({ type: 'issuer', id: r.token?.issuerId || 'unknown' })}
              >
                <strong>{r.token?.issuerName || 'Unknown issuer'}</strong>
                <small>{r.token?.issuerId || 'Issuer identity unavailable'}</small>
              </button>
            </div>
          ))
        ) : (
          <p className="empty-copy">
            Add a position to reveal its underlying and issuer connections.
          </p>
        )}
        {selected && (
          <div className="identity-detail">
            <div className="form-heading">
              <h3>Linked portfolio positions</h3>
              <button className="button quiet" onClick={() => setSelected(null)}>
                Clear selection
              </button>
            </div>
            {related.map((r) => (
              <p key={r.position.positionId}>
                <strong>{r.token?.symbol || r.position.cryptoId}</strong> ·{' '}
                {money(r.position.valueUsd)} · {r.asset?.name || 'Unknown asset'} ·{' '}
                {r.token?.issuerName || 'Unknown issuer'}
              </p>
            ))}
            <p className="field-help">
              Source: {catalog.endpoint} · {catalog.state}. Blockchain/platform is unknown because
              the used response does not verify these links.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
