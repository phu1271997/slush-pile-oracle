import type { Pool } from '../lib/types';
import { PoolCard } from './PoolCard';
import { EmptyState } from './EmptyState';

export function PoolList({ pools }: { pools: Pool[] }) {
  if (pools.length === 0) {
    return <EmptyState title="No pools found" body="Try another category filter or create the first pool for this lane." />;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {pools.map((pool) => <PoolCard key={pool.id} pool={pool} />)}
    </div>
  );
}
