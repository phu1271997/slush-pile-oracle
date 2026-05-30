export type Category = 'manuscript' | 'pitch_deck' | 'music_demo' | 'code_repo' | 'design_portfolio';
export type PoolStatus = 'OPEN' | 'FINALIZING' | 'FINALIZED';
export type SubmissionStatus = 'PENDING' | 'EVALUATED' | 'FINALIZED';
export type Tier = 'FORWARDED' | 'FLAGGED' | 'DECLINED';

export interface Pool {
  id: number;
  title: string;
  description: string;
  category: Category;
  criteria_text: string;
  comparable_urls: string;
  stake_required: number;
  top_n: number;
  deadline_ts: number;
  creator: string;
  reviewer_name: string;
  status: PoolStatus;
  submission_count: number;
  finalized_at: number;
  reviewer_pot_claimed: boolean;
}

export interface Submission {
  id: number;
  pool_id: number;
  submitter: string;
  submission_url: string;
  pitch_text: string;
  stake_paid: number;
  submitted_at: number;
  status: SubmissionStatus;
  score: number;
  tier: Tier | null;
  dimensions: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  feedback_text: string;
  ai_generated_suspicion: 'low' | 'medium' | 'high';
  ai_suspicion_reasoning: string;
  refund_amount: number;
  refund_claimed: boolean;
  handle?: string;
}

export interface LeaderboardEntry {
  submission_id: number;
  score: number;
  tier: Tier | null;
}

export interface CreatePoolInput {
  title: string;
  description: string;
  category: Category;
  criteria_text: string;
  comparable_urls: string;
  stake_required: number;
  top_n: number;
  deadline_ts: number;
}

export interface SubmitInput {
  pool_id: number;
  submission_url: string;
  pitch_text: string;
  stake: number;
}

export interface SlushClient {
  listPools(): Promise<Pool[]>;
  listOpenPools(): Promise<Pool[]>;
  getPool(id: number): Promise<Pool | undefined>;
  getSubmission(id: number): Promise<Submission | undefined>;
  getSubmissionsForPool(poolId: number): Promise<Submission[]>;
  getUserSubmissions(address: string): Promise<Submission[]>;
  getCreatorPools(address: string): Promise<Pool[]>;
  getLeaderboard(poolId: number): Promise<LeaderboardEntry[]>;
  createPool(input: CreatePoolInput): Promise<number>;
  submit(input: SubmitInput): Promise<number>;
  claimRefund(submissionId: number): Promise<number>;
  claimReviewerPot(poolId: number): Promise<number>;
}
