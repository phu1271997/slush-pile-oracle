import { formatDimensionName } from '../lib/categories';

export function DimensionBars({ dimensions }: { dimensions: Record<string, number> }) {
  const entries = Object.entries(dimensions);

  if (entries.length === 0) {
    return <div className="border border-line bg-mist px-4 py-3 text-sm text-[#6e6a63]">No dimensional scores yet.</div>;
  }

  return (
    <div className="space-y-4">
      {entries.map(([name, score]) => (
        <div key={name} className="grid gap-2 sm:grid-cols-[180px_1fr_44px] sm:items-center">
          <div className="text-sm font-medium capitalize text-[#3b3833]">{formatDimensionName(name)}</div>
          <div className="h-2 overflow-hidden rounded-sm bg-[#e4ded3]">
            <div className="h-full rounded-sm bg-red" style={{ width: `${Math.max(0, Math.min(score, 100))}%` }} />
          </div>
          <div className="font-mono text-sm font-bold text-ink">{score}</div>
        </div>
      ))}
    </div>
  );
}
