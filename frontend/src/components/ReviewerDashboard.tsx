import type { Pool } from '../lib/types';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import { getSlushClient } from '../lib/genlayer';

function downloadJson(pool: Pool) {
  const blob = new Blob([JSON.stringify(pool, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `slush-pool-${pool.id}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ReviewerDashboard({ pools }: { pools: Pool[] }) {
  const claim = async (poolId: number) => {
    try {
      const client = await getSlushClient();
      const amount = await client.claimReviewerPot(poolId);
      toast.success(`Reviewer pot claimed: $${amount / 100}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Claim failed.');
    }
  };

  return (
    <div className="divide-y divide-line border-y border-line">
      {pools.map((pool) => (
        <div key={pool.id} className="grid gap-4 py-5 md:grid-cols-[1fr_160px_220px] md:items-center">
          <div>
            <Link to={`/pool/${pool.id}`} className="font-serif text-2xl font-semibold hover:text-red">{pool.title}</Link>
            <div className="mt-1 text-sm text-[#6e6a63]">{pool.submission_count} submissions · {pool.status.toLowerCase()}</div>
          </div>
          <button className="focus-ring inline-flex items-center justify-center gap-2 rounded border border-line px-3 py-2 text-sm font-semibold hover:border-red" onClick={() => downloadJson(pool)}>
            <Download size={16} aria-hidden />
            JSON
          </button>
          <button disabled={pool.status !== 'FINALIZED' || pool.reviewer_pot_claimed} onClick={() => claim(pool.id)} className="focus-ring rounded border border-red bg-red px-4 py-2 text-sm font-bold text-white disabled:border-line disabled:bg-mist disabled:text-[#7a746b]">
            {pool.reviewer_pot_claimed ? 'Pot claimed' : 'Claim reviewer pot'}
          </button>
        </div>
      ))}
    </div>
  );
}
