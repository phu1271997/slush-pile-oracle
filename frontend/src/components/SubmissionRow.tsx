import { Link } from 'react-router-dom';
import type { Submission } from '../lib/types';
import { ScoreBadge } from './ScoreBadge';
import { TierBadge } from './TierBadge';

export function SubmissionRow({ submission }: { submission: Submission }) {
  return (
    <Link to={`/submission/${submission.id}`} className="grid gap-4 border-b border-line py-4 hover:bg-[#fffdf8] md:grid-cols-[1fr_110px_120px] md:items-center">
      <div>
        <div className="font-medium text-ink">{submission.pitch_text}</div>
        <div className="mt-1 break-all text-sm text-[#6e6a63]">{submission.submission_url}</div>
      </div>
      <ScoreBadge score={submission.score} muted={submission.status === 'PENDING'} />
      <TierBadge tier={submission.tier} />
    </Link>
  );
}
