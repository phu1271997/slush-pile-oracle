import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSlushClient } from '../lib/genlayer';
import { PoolHeader } from '../components/PoolHeader';
import { SubmissionForm } from '../components/SubmissionForm';
import { LeaderboardTable } from '../components/LeaderboardTable';

export function PoolPage() {
  const { id } = useParams();
  const poolId = Number(id);
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const { data: pool, isLoading } = useQuery({
    queryKey: ['pool', poolId],
    queryFn: async () => (await getSlushClient()).getPool(poolId),
  });
  const { data: submissions = [] } = useQuery({
    queryKey: ['pool-submissions', poolId],
    queryFn: async () => (await getSlushClient()).getSubmissionsForPool(poolId),
  });
  const { data: leaderboard = [] } = useQuery({
    queryKey: ['leaderboard', poolId],
    queryFn: async () => (await getSlushClient()).getLeaderboard(poolId),
    enabled: pool?.status === 'FINALIZED',
  });

  if (Number.isNaN(poolId)) return <Navigate to="/" replace />;
  if (isLoading) return <main className="mx-auto max-w-7xl px-4 py-10 text-sm text-[#6e6a63]">Loading pool.</main>;
  if (!pool) return <Navigate to="/" replace />;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PoolHeader pool={pool} />
      <section className="grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="font-serif text-3xl font-semibold">{pool.status === 'FINALIZED' ? 'Leaderboard' : 'Pool status'}</h2>
          {pool.status === 'FINALIZED' ? (
            <div className="mt-5"><LeaderboardTable entries={leaderboard} submissions={submissions} /></div>
          ) : (
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#4a463f]">{pool.submission_count} submissions are currently staked. The shortlist will unlock after the deadline.</p>
          )}
        </div>
        <aside className="border border-line bg-[#fffdf8] p-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div><div className="font-mono text-xl font-bold">${pool.stake_required / 100}</div><div className="text-xs text-[#6e6a63]">stake</div></div>
            <div><div className="font-mono text-xl font-bold">{pool.submission_count}</div><div className="text-xs text-[#6e6a63]">entries</div></div>
            <div><div className="font-mono text-xl font-bold">{pool.top_n}</div><div className="text-xs text-[#6e6a63]">top N</div></div>
          </div>
          <button disabled={pool.status !== 'OPEN'} onClick={() => setShowForm(true)} className="focus-ring mt-5 w-full rounded border border-red bg-red px-4 py-3 text-sm font-bold text-white disabled:border-line disabled:bg-mist disabled:text-[#7a746b]">
            Submit your work
          </button>
        </aside>
      </section>
      {showForm && <SubmissionForm pool={pool} onClose={() => setShowForm(false)} onSubmitted={(submissionId) => navigate(`/submission/${submissionId}`)} />}
    </main>
  );
}
