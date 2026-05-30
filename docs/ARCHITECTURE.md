# Slush Architecture

Slush is deliberately small in system shape: the Intelligent Contract is the backend, the React app is the client, and GenLayer provides web access, LLM inference, consensus, storage, and settlement. There is no database, server process, queue, or private review API in the MVP.

```mermaid
flowchart TD
  Submitter["Submitter wallet"] --> Frontend["React + Vite frontend"]
  Reviewer["Reviewer wallet"] --> Frontend
  Frontend --> SDK["genlayer-js"]
  SDK --> Contract["contracts/slush.py"]
  Contract --> Storage["TreeMap and DynArray storage"]
  Contract --> Web["gl.nondet.web.render"]
  Contract --> LLM["gl.nondet.exec_prompt"]
  Web --> Sources["Submission URL and comparable URLs"]
  LLM --> Eval["Score, dimensions, feedback JSON"]
  Contract --> Accounting["Refunds, reviewer pot, treasury"]
```

## Contract Storage

`next_pool_id` and `next_submission_id` produce stable numeric ids. `pools` stores JSON strings keyed by pool id. Each pool records title, description, category, criteria text, comparable URLs, stake, top-N quota, deadline, creator, status, submission count, finalization time, and whether the reviewer pot was claimed. `submissions` stores JSON strings keyed by submission id. Each submission records pool id, submitter, URL, pitch, stake, timestamp, evaluation status, score, tier, dimensions, strengths, weaknesses, feedback, AI-suspicion fields, refund amount, and refund claim status.

Indexes are maintained with `TreeMap[u256, DynArray[u256]]` and address-keyed maps so the frontend can list pool submissions, user submissions, and creator pools without scanning every object manually. Accounting maps track total stake per pool and reviewer pot per pool. The treasury accumulates the protocol fee in basis points.

## Contract API

`create_pool` creates an open pool and indexes it by creator. `submit` validates deadline and stake, records the submission, increments pool count, and adds the stake to pool accounting. `evaluate_submission` reads the submission URL, reads up to four comparable URLs, builds the category prompt, calls the LLM through `gl.vm.run_nondet_unsafe`, validates the returned structure, and stores the evaluation. `finalize_pool` evaluates pending submissions, sorts by score with submission id as the tie-breaker, assigns tiers, calculates refunds, and records the reviewer pot.

View methods return JSON strings or JSON arrays: `get_pool`, `get_submission`, `list_pool_ids`, `list_open_pool_ids`, `get_submissions_for_pool`, `get_user_submissions`, `get_creator_pools`, and `get_leaderboard`.

## Finalization Example

Assume a pool has 20 submissions at a 2,000 cent stake. Total stakes are 40,000 cents. The top 5 percent means one forwarded submission, refunded 2,000. The next 15 percent means three flagged submissions, each refunded 1,000, for another 3,000. Total refunds are 5,000. Gross pot is 35,000. The protocol fee is 15 percent, or 5,250. Reviewer pot is 29,750. If there is one submission, it is forwarded and fully refunded, leaving no reviewer pot. If there are zero submissions, finalization records no refunds, no reviewer pot, and no fee.

## Frontend

The frontend uses one `SlushClient` interface. `mockClient` provides seeded pools and feedback for demos before deployment. The real adapter uses `genlayer-js` with `readContract`, `writeContract`, and finalized receipts. `VITE_USE_MOCK=false` switches the app to contract mode, and `VITE_SLUSH_ADDRESS` points to the deployed contract.
