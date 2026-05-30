import { useQuery } from '@tanstack/react-query';
import { connectedAddress, getSlushClient } from '../lib/genlayer';
import { SubmissionRow } from '../components/SubmissionRow';
import { EmptyState } from '../components/EmptyState';

export function MySubmissionsPage() {
  const { data = [], isLoading } = useQuery({
    queryKey: ['my-submissions'],
    queryFn: async () => (await getSlushClient()).getUserSubmissions(connectedAddress()),
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-5xl font-semibold">My submissions</h1>
      <div className="mt-8">
        {isLoading ? <div className="text-sm text-[#6e6a63]">Loading submissions.</div> : data.length ? data.map((submission) => <SubmissionRow key={submission.id} submission={submission} />) : <EmptyState title="No submissions" body="Submitted work will appear here after it is staked into a pool." />}
      </div>
    </main>
  );
}
