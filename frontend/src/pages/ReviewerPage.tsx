import { useQuery } from '@tanstack/react-query';
import { connectedAddress, getSlushClient } from '../lib/genlayer';
import { ReviewerDashboard } from '../components/ReviewerDashboard';
import { EmptyState } from '../components/EmptyState';

export function ReviewerPage() {
  const { data = [], isLoading } = useQuery({
    queryKey: ['reviewer-pools'],
    queryFn: async () => (await getSlushClient()).getCreatorPools(connectedAddress()),
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-5xl font-semibold">Reviewer desk</h1>
      <div className="mt-8">
        {isLoading ? <div className="text-sm text-[#6e6a63]">Loading pools.</div> : data.length ? <ReviewerDashboard pools={data} /> : <EmptyState title="No reviewer pools" body="Created pools and finalized shortlists will appear here." />}
      </div>
    </main>
  );
}
