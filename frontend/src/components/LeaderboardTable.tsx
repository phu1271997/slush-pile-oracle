import { Link } from 'react-router-dom';
import type { LeaderboardEntry, Submission } from '../lib/types';
import { ScoreBadge } from './ScoreBadge';
import { TierBadge } from './TierBadge';

export function LeaderboardTable({ entries, submissions }: { entries: LeaderboardEntry[]; submissions: Submission[] }) {
  const byId = new Map(submissions.map((submission) => [submission.id, submission]));

  return (
    <div className="overflow-x-auto border-y border-line">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="text-xs uppercase tracking-[0.12em] text-[#6e6a63]">
            <th className="py-3 pr-4">Rank</th>
            <th className="py-3 pr-4">Submission</th>
            <th className="py-3 pr-4">Score</th>
            <th className="py-3 pr-4">Tier</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const submission = byId.get(entry.submission_id);
            return (
              <tr key={entry.submission_id} className="border-t border-line">
                <td className="py-4 pr-4 font-mono text-sm">{index + 1}</td>
                <td className="py-4 pr-4">
                  <Link to={`/submission/${entry.submission_id}`} className="font-medium hover:text-red">
                    {submission?.handle ?? `Submission ${entry.submission_id}`}
                  </Link>
                  <div className="mt-1 max-w-xl truncate text-sm text-[#6e6a63]">{submission?.pitch_text}</div>
                </td>
                <td className="py-4 pr-4"><ScoreBadge score={entry.score} muted /></td>
                <td className="py-4 pr-4"><TierBadge tier={entry.tier} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
