import type { CreatePoolInput, LeaderboardEntry, Pool, SlushClient, Submission, SubmitInput } from './types';
import { mockClient } from './mock';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';
const contractAddress = import.meta.env.VITE_SLUSH_ADDRESS as string | undefined;
const walletStorageKey = 'slush_wallet_address';

function parseJsonResult<T>(value: unknown): T {
  if (typeof value === 'string') return JSON.parse(value) as T;
  return value as T;
}

function withId<T extends object>(id: number, value: T): T & { id: number } {
  return { id, ...value };
}

async function createRealClient(): Promise<SlushClient> {
  if (!contractAddress) {
    throw new Error('VITE_SLUSH_ADDRESS is required when VITE_USE_MOCK=false');
  }

  const [{ createClient }, chains, types] = await Promise.all([
    import('genlayer-js'),
    import('genlayer-js/chains'),
    import('genlayer-js/types'),
  ]);

  const chainBag = chains as any;
  const chain = chainBag.studionet;
  const readClient: any = createClient({ chain });
  const address = contractAddress as `0x${string}`;

  const read = async <T>(functionName: string, args: unknown[] = []) => {
    const result = await readClient.readContract({
      address,
      functionName,
      args: args as any,
      stateStatus: 'accepted',
    });
    return parseJsonResult<T>(result);
  };

  const getWriteClient = async () => {
    const provider = window.ethereum;
    if (!provider) {
      throw new Error('A browser wallet is required for GenLayer write transactions.');
    }
    const ethereum = provider as { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> };
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' }) as string[];
    const walletAddress = accounts[0] as `0x${string}` | undefined;
    if (!walletAddress) {
      throw new Error('No wallet account selected.');
    }
    localStorage.setItem(walletStorageKey, walletAddress);
    const writeClient: any = createClient({
      chain,
      account: walletAddress,
      provider,
    });
    if (typeof writeClient.connect === 'function') {
      await writeClient.connect('studionet');
    }
    return writeClient;
  };

  const write = async <T>(functionName: string, args: unknown[] = []) => {
    const writeClient = await getWriteClient();
    const hash = await writeClient.writeContract({
      address,
      functionName,
      args: args as any,
      value: BigInt(0),
    });
    const receipt = await readClient.waitForTransactionReceipt({
      hash,
      status: types.TransactionStatus?.FINALIZED ?? 'finalized',
    });
    return parseJsonResult<T>(receipt?.txExecutionResult ?? receipt?.executionResult ?? receipt?.result ?? receipt);
  };

  const getPoolById = async (id: number) => {
    const raw = await read<Omit<Pool, 'id' | 'reviewer_name'>>('get_pool', [id]);
    return withId(id, { ...raw, reviewer_name: raw.creator });
  };

  const getSubmissionById = async (id: number) => {
    const raw = await read<Omit<Submission, 'id'>>('get_submission', [id]);
    return withId(id, raw);
  };

  return {
    async listPools() {
      const ids = await read<number[]>('list_pool_ids');
      return Promise.all(ids.map(getPoolById));
    },
    async listOpenPools() {
      const ids = await read<number[]>('list_open_pool_ids');
      return Promise.all(ids.map(getPoolById));
    },
    async getPool(id) {
      return getPoolById(id);
    },
    async getSubmission(id) {
      return getSubmissionById(id);
    },
    async getSubmissionsForPool(poolId) {
      const ids = await read<number[]>('get_submissions_for_pool', [poolId]);
      return Promise.all(ids.map(getSubmissionById));
    },
    async getUserSubmissions(address) {
      const ids = await read<number[]>('get_user_submissions', [address]);
      return Promise.all(ids.map(getSubmissionById));
    },
    async getCreatorPools(address) {
      const ids = await read<number[]>('get_creator_pools', [address]);
      return Promise.all(ids.map(getPoolById));
    },
    async getLeaderboard(poolId) {
      return read<LeaderboardEntry[]>('get_leaderboard', [poolId]);
    },
    async createPool(input: CreatePoolInput) {
      return write<number>('create_pool', [
        input.title,
        input.description,
        input.category,
        input.criteria_text,
        input.comparable_urls,
        input.stake_required,
        input.top_n,
        input.deadline_ts,
      ]);
    },
    async submit(input: SubmitInput) {
      return write<number>('submit', [input.pool_id, input.submission_url, input.pitch_text, input.stake]);
    },
    async claimRefund(submissionId) {
      return write<number>('claim_refund', [submissionId]);
    },
    async claimReviewerPot(poolId) {
      return write<number>('claim_reviewer_pot', [poolId]);
    },
  };
}

export const slushClientPromise: Promise<SlushClient> = useMock
  ? Promise.resolve(mockClient)
  : createRealClient();

export async function getSlushClient() {
  return slushClientPromise;
}

export function connectedAddress() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(walletStorageKey) ?? '0xb21f6c9386d132e07c7ad76d31ef4a91df3410b2';
  }
  return '0xb21f6c9386d132e07c7ad76d31ef4a91df3410b2';
}
