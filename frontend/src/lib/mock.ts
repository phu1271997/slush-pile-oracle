import type { LeaderboardEntry, Pool, SlushClient, Submission, SubmitInput, CreatePoolInput } from './types';
import { categories } from './categories';

const now = Math.floor(Date.now() / 1000);
const reviewer = '0x71b2d6e2c0f48118a412b61a5d94f817ed7d5531';
const submitter = '0xb21f6c9386d132e07c7ad76d31ef4a91df3410b2';

const longFeedback = (rank: number, tier: string) => `This submission has enough specificity to make the ranking feel earned rather than arbitrary. The strongest pages are the ones that stay close to a concrete scene: the apartment kitchen, the stalled phone call, and the paragraph where the narrator notices the neighbor's taped window. Those details give the work an inhabited quality, and they are much more persuasive than the abstract statements about loneliness in the pitch. Compared with the pool's reference works, the piece is closest when it trusts compression and interior pressure. It is weaker when it explains its own emotional stakes before the scene has created them.

The line-level control is strongest in the first third. Sentences are clean, observant, and generally free of ornamental strain. The risk is that the quietness sometimes becomes static. Several paragraphs repeat the same emotional beat: the narrator feels trapped, looks at a domestic object, and turns the observation inward. That pattern can work once or twice, but by the middle section it begins to feel like a mannerism. The submission would improve if each scene changed the narrator's available choices, even slightly. Quiet fiction still needs pressure, and the current draft sometimes substitutes mood for consequence.

The character work is promising because the protagonist is not simply sad; she is self-protective, observant, and occasionally unfair. That contradiction gives the piece life. The secondary figures are thinner. The sister exists mostly to ask useful questions, and the former partner is more premise than person. Give each of them one surprising desire that cuts against the protagonist's account. That would deepen the central voice by making it less sovereign.

For a reviewer seeking character-driven literary fiction, this is ${tier === 'FORWARDED' ? 'clearly worth a human read' : tier === 'FLAGGED' ? 'worth watching after revision' : 'not yet at the top of the pool'}. Ranked number ${rank}, it demonstrates craft and seriousness, but the next draft should reduce explanatory passages, sharpen scene turns, and let the emotional argument emerge through action rather than commentary.`;

const finalizedPool: Pool = {
  id: 4,
  title: 'Literary Agent: Quiet Fiction With Teeth',
  description: 'A focused call for voice-driven literary fiction with interior pressure, moral tension, and commercial discipline.',
  category: 'manuscript',
  criteria_text: 'Character-driven literary fiction; quiet but propulsive; precise interiority; no ornamental prose that does not move the story.',
  comparable_urls: 'https://www.nytimes.com/2020/09/29/books/review-jack-marilynne-robinson.html\nhttps://www.theguardian.com/books/2018/may/05/kudos-rachel-cusk-review',
  stake_required: 2500,
  top_n: 3,
  deadline_ts: now - 86400,
  creator: reviewer,
  reviewer_name: 'Mara Ellison, literary agent',
  status: 'FINALIZED',
  submission_count: 12,
  finalized_at: now - 3600,
  reviewer_pot_claimed: false,
};

export const mockPools: Pool[] = [
  {
    id: 0,
    title: 'Voice-Driven Fiction, First Chapters',
    description: 'Seeking literary fiction with a live wire interior voice and enough narrative pressure to hold a full novel.',
    category: 'manuscript',
    criteria_text: 'Character-driven literary fiction with attention to interior life, in the lineage of Marilynne Robinson or Rachel Cusk.',
    comparable_urls: 'https://www.nytimes.com/2020/09/29/books/review-jack-marilynne-robinson.html\nhttps://www.theguardian.com/books/2018/may/05/kudos-rachel-cusk-review',
    stake_required: 2000,
    top_n: 3,
    deadline_ts: now + 86400 * 8,
    creator: reviewer,
    reviewer_name: 'Anonymous senior agent',
    status: 'OPEN',
    submission_count: 18,
    finalized_at: 0,
    reviewer_pot_claimed: false,
  },
  {
    id: 1,
    title: 'Pre-Seed B2B SaaS With Pull',
    description: 'A partner wants sharp, non-obvious infrastructure or workflow companies with evidence of buyer urgency.',
    category: 'pitch_deck',
    criteria_text: 'Clear wedge, credible founder-market fit, early proof of demand, and a market that can support venture outcomes.',
    comparable_urls: 'https://www.ycombinator.com/library/4T-how-to-design-a-better-pitch-deck\nhttps://a16z.com/marketplace-100/',
    stake_required: 5000,
    top_n: 5,
    deadline_ts: now + 86400 * 5,
    creator: reviewer,
    reviewer_name: 'Pre-seed fund partner',
    status: 'OPEN',
    submission_count: 42,
    finalized_at: 0,
    reviewer_pot_claimed: false,
  },
  {
    id: 2,
    title: 'Indie Pop Demos For Fall Roster',
    description: 'An A&R team is looking for artists with melodic identity, strong demos, and a liveable world around the songs.',
    category: 'music_demo',
    criteria_text: 'Distinct voice, memorable topline, production with restraint, and evidence the artist knows their lane.',
    comparable_urls: 'https://bandcamp.com\nhttps://soundcloud.com',
    stake_required: 3000,
    top_n: 4,
    deadline_ts: now + 86400 * 11,
    creator: reviewer,
    reviewer_name: 'Indie label A&R',
    status: 'OPEN',
    submission_count: 27,
    finalized_at: 0,
    reviewer_pot_claimed: false,
  },
  {
    id: 3,
    title: 'Full-Stack Hackathon Finalist Review',
    description: 'A technical committee wants production-minded projects that could survive outside the demo weekend.',
    category: 'code_repo',
    criteria_text: 'Working product, readable code, clear README, thoughtful tradeoffs, and a fresh technical angle.',
    comparable_urls: 'https://github.com/vercel/ai\nhttps://github.com/tremorlabs/tremor',
    stake_required: 1500,
    top_n: 6,
    deadline_ts: now + 86400 * 3,
    creator: reviewer,
    reviewer_name: 'Hackathon committee',
    status: 'OPEN',
    submission_count: 64,
    finalized_at: 0,
    reviewer_pot_claimed: false,
  },
  finalizedPool,
];

export const mockSubmissions: Submission[] = Array.from({ length: 12 }, (_, index) => {
  const rank = index + 1;
  const score = [92, 88, 84, 78, 74, 69, 63, 58, 54, 49, 43, 37][index];
  const tier = index === 0 ? 'FORWARDED' : index < 3 ? 'FLAGGED' : 'DECLINED';
  return {
    id: index,
    pool_id: 4,
    submitter: index % 3 === 0 ? submitter : `0x${String(index + 1).repeat(40).slice(0, 40)}`,
    submission_url: `https://docs.google.com/document/d/mock-${rank}`,
    pitch_text: `A chapter from a domestic novel about withheld speech, family loyalty, and one summer of delayed decisions. Submission rank ${rank}.`,
    stake_paid: 2500,
    submitted_at: now - 86400 * (12 - index),
    status: 'FINALIZED',
    score,
    tier,
    dimensions: {
      prose_quality: Math.max(35, score + 2),
      voice_originality: Math.max(35, score - 1),
      narrative_propulsion: Math.max(30, score - 9),
      character_depth: Math.max(40, score + 1),
      market_fit: Math.max(35, score - 4),
    },
    strengths: [
      'Specific domestic detail creates a credible emotional field.',
      'The protagonist has enough contradiction to feel alive on the page.',
      'Several scene endings turn through implication rather than summary.',
    ],
    weaknesses: [
      'The middle passage repeats one emotional beat without escalation.',
      'Secondary characters need desires that do not simply serve the narrator.',
      'The pitch overexplains themes the pages can carry on their own.',
    ],
    feedback_text: longFeedback(rank, tier),
    ai_generated_suspicion: index > 9 ? 'medium' : 'low',
    ai_suspicion_reasoning: index > 9
      ? 'Some transitions have a polished but generalized cadence, though the concrete scene work argues against a high suspicion level.'
      : 'The draft contains uneven, specific choices and local idiosyncrasies that read as human revision rather than generic model output.',
    refund_amount: tier === 'FORWARDED' ? 2500 : tier === 'FLAGGED' ? 1250 : 0,
    refund_claimed: false,
    handle: tier === 'FORWARDED' ? 'revealed-writer' : undefined,
  } satisfies Submission;
});

let pools = [...mockPools];
let submissions = [...mockSubmissions];

export const mockClient: SlushClient = {
  async listPools() {
    return pools;
  },
  async listOpenPools() {
    return pools.filter((pool) => pool.status === 'OPEN' && pool.deadline_ts > now);
  },
  async getPool(id) {
    return pools.find((pool) => pool.id === id);
  },
  async getSubmission(id) {
    return submissions.find((submission) => submission.id === id);
  },
  async getSubmissionsForPool(poolId) {
    return submissions.filter((submission) => submission.pool_id === poolId);
  },
  async getUserSubmissions(address) {
    return submissions.filter((submission) => submission.submitter.toLowerCase() === address.toLowerCase());
  },
  async getCreatorPools(address) {
    return pools.filter((pool) => pool.creator.toLowerCase() === address.toLowerCase());
  },
  async getLeaderboard(poolId) {
    return submissions
      .filter((submission) => submission.pool_id === poolId)
      .sort((a, b) => b.score - a.score || a.id - b.id)
      .map((submission): LeaderboardEntry => ({ submission_id: submission.id, score: submission.score, tier: submission.tier }));
  },
  async createPool(input: CreatePoolInput) {
    const id = Math.max(...pools.map((pool) => pool.id)) + 1;
    pools = [...pools, {
      id,
      ...input,
      creator: reviewer,
      reviewer_name: 'Connected reviewer',
      status: 'OPEN',
      submission_count: 0,
      finalized_at: 0,
      reviewer_pot_claimed: false,
    }];
    return id;
  },
  async submit(input: SubmitInput) {
    const id = submissions.length;
    submissions = [...submissions, {
      id,
      pool_id: input.pool_id,
      submitter,
      submission_url: input.submission_url,
      pitch_text: input.pitch_text,
      stake_paid: input.stake,
      submitted_at: Math.floor(Date.now() / 1000),
      status: 'PENDING',
      score: 0,
      tier: null,
      dimensions: Object.fromEntries(categories.manuscript.dimensions.map((dim) => [dim, 0])),
      strengths: [],
      weaknesses: [],
      feedback_text: '',
      ai_generated_suspicion: 'low',
      ai_suspicion_reasoning: '',
      refund_amount: 0,
      refund_claimed: false,
    }];
    pools = pools.map((pool) => pool.id === input.pool_id ? { ...pool, submission_count: pool.submission_count + 1 } : pool);
    return id;
  },
  async claimRefund(submissionId) {
    const submission = submissions.find((item) => item.id === submissionId);
    if (!submission) throw new Error('Submission not found');
    submissions = submissions.map((item) => item.id === submissionId ? { ...item, refund_claimed: true } : item);
    return submission.refund_amount;
  },
  async claimReviewerPot(poolId) {
    pools = pools.map((pool) => pool.id === poolId ? { ...pool, reviewer_pot_claimed: true } : pool);
    return poolId === 4 ? 19125 : 0;
  },
};
