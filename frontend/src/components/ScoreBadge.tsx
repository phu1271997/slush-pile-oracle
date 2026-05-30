export function ScoreBadge({ score, muted = false }: { score: number; muted?: boolean }) {
  return (
    <div className={`font-mono font-bold leading-none ${muted ? 'text-2xl text-[#6e6a63]' : 'text-5xl text-ink'}`}>
      {String(score).padStart(2, '0')}
    </div>
  );
}
