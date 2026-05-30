import { Link } from 'react-router-dom';
import type { Pool } from '../lib/types';
import { categories } from '../lib/categories';

function timeRemaining(deadline: number) {
  const seconds = Math.max(0, deadline - Math.floor(Date.now() / 1000));
  const days = Math.floor(seconds / 86400);
  if (days > 0) return `${days}d remaining`;
  const hours = Math.floor(seconds / 3600);
  return `${hours}h remaining`;
}

export function PoolCard({ pool }: { pool: Pool }) {
  const meta = categories[pool.category];
  const Icon = meta.Icon;

  return (
    <Link to={`/pool/${pool.id}`} className="group block rounded border border-line bg-[#fffdf8] p-5 transition hover:border-red">
      <div className="flex items-start justify-between gap-4">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-line bg-paper text-red">
          <Icon size={19} aria-hidden />
        </div>
        <span className="font-mono text-xs uppercase tracking-normal text-[#7a746b]">{timeRemaining(pool.deadline_ts)}</span>
      </div>
      <h2 className="mt-5 font-serif text-2xl font-semibold leading-7 group-hover:text-red">{pool.title}</h2>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#5f5a52]">{pool.description}</p>
      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-xs">
        <div>
          <div className="font-mono font-bold text-ink">${pool.stake_required / 100}</div>
          <div className="text-[#7a746b]">stake</div>
        </div>
        <div>
          <div className="font-mono font-bold text-ink">{pool.submission_count}</div>
          <div className="text-[#7a746b]">entries</div>
        </div>
        <div>
          <div className="font-mono font-bold text-ink">{pool.top_n}</div>
          <div className="text-[#7a746b]">shortlist</div>
        </div>
      </div>
      <div className="mt-4 text-xs font-medium text-[#6e6a63]">{pool.reviewer_name}</div>
    </Link>
  );
}
