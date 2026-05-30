import type { Tier } from '../lib/types';

const styles: Record<Tier, string> = {
  FORWARDED: 'border-red bg-red text-white',
  FLAGGED: 'border-ochre bg-[#f4ead8] text-[#694612]',
  DECLINED: 'border-line bg-mist text-[#6e6a63]',
};

export function TierBadge({ tier }: { tier: Tier | null }) {
  if (!tier) return <span className="font-mono text-xs uppercase tracking-normal text-[#7a746b]">Pending</span>;
  return (
    <span className={`inline-flex items-center gap-2 rounded border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-normal ${styles[tier]}`}>
      <span className="font-serif text-sm leading-none">{tier.slice(0, 1)}</span>
      {tier.toLowerCase()}
    </span>
  );
}
