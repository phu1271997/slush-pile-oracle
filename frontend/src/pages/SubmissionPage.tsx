import { Navigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getSlushClient } from '../lib/genlayer';
import { FeedbackPanel } from '../components/FeedbackPanel';

export function SubmissionPage() {
  const { id } = useParams();
  const submissionId = Number(id);
  const queryClient = useQueryClient();
  const { data: submission, isLoading } = useQuery({
    queryKey: ['submission', submissionId],
    queryFn: async () => (await getSlushClient()).getSubmission(submissionId),
  });
  const mutation = useMutation({
    mutationFn: async () => (await getSlushClient()).claimRefund(submissionId),
    onSuccess: (amount) => {
      toast.success(`Refund claimed: $${amount / 100}`);
      queryClient.invalidateQueries({ queryKey: ['submission', submissionId] });
    },
  });

  if (Number.isNaN(submissionId)) return <Navigate to="/" replace />;
  if (isLoading) return <main className="mx-auto max-w-4xl px-4 py-10 text-sm text-[#6e6a63]">Loading submission.</main>;
  if (!submission) return <Navigate to="/" replace />;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="mb-10 border-b border-line pb-6">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-red">Submission {submission.id}</div>
        <h1 className="mt-3 font-serif text-5xl font-semibold">Submission brief</h1>
        <a href={submission.submission_url} target="_blank" rel="noreferrer" className="mt-4 block break-all text-sm text-red underline-offset-4 hover:underline">{submission.submission_url}</a>
        <p className="mt-4 text-lg leading-8 text-[#4a463f]">{submission.pitch_text}</p>
        <div className="mt-5 flex flex-wrap gap-4 text-sm text-[#6e6a63]">
          <span>Stake: <span className="font-mono font-bold text-ink">${submission.stake_paid / 100}</span></span>
          <span>Status: <span className="font-semibold text-ink">{submission.status.toLowerCase()}</span></span>
        </div>
        {submission.status === 'FINALIZED' && submission.refund_amount > 0 && !submission.refund_claimed && (
          <button onClick={() => mutation.mutate()} className="focus-ring mt-5 rounded border border-red bg-red px-5 py-3 text-sm font-bold text-white">
            Claim refund
          </button>
        )}
      </section>
      <FeedbackPanel submission={submission} />
    </main>
  );
}
