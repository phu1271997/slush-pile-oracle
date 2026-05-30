# Deploying Slush on GenLayer Studio

Deploy `storage_test.py` before deploying the main Slush contract. It is intentionally small and verifies that Studio is using the expected GenVM runtime and storage behavior.

## 1. Reset Studio

1. Open [GenLayer Studio](https://studio.genlayer.com/run-debug).
2. Open Settings.
3. Choose Reset Storage.
4. Confirm the reset.
5. Hard refresh the browser with `Cmd+Shift+R`.

## 2. Deploy the Sanity Contract

1. Open `contracts/storage_test.py`.
2. Copy the complete file into Studio.
3. Confirm the first line is exactly:

   ```python
   # v0.2.16
   ```

4. Confirm the second line is the pinned dependency comment.
5. Deploy the contract.
6. Verify Studio reports `Result: SUCCESS`.
7. Call `increment()`.
8. Confirm the return value is `1`.
9. Call `get_counter()`.
10. Confirm the return value remains `1`.

If this contract does not deploy, do not deploy `slush.py`. Reset storage again and confirm Studio did not strip the magic comments.

## 3. Deploy the Main Contract

1. Open `contracts/slush.py`.
2. Copy the complete file into Studio.
3. Deploy the contract.
4. Save the contract address that Studio returns.

## 4. Smoke Test

Call `create_pool` with:

```text
title = Literary Agent: Voice-Driven Fiction
description = Looking for character-driven literary fiction in the lineage of Robinson and Cusk.
category = manuscript
criteria_text = Character-driven literary fiction; quiet but propulsive; strong interior voice
comparable_urls_newline_separated =
https://www.nytimes.com/2020/09/29/books/review-jack-marilynne-robinson.html
https://www.theguardian.com/books/2018/may/05/kudos-rachel-cusk-review
stake_required = 2000
top_n = 3
deadline_unix_ts = a timestamp at least 3 days in the future
```

The first pool should return id `0`.

Call `submit` with:

```text
pool_id = 0
submission_url = https://docs.google.com/document/d/EXAMPLE
pitch_text = First chapter of a quiet domestic novel exploring a single mother's interior life over one summer
stake = 2000
```

The first submission should return id `0`. Then call `evaluate_submission(0)` and confirm the returned JSON contains `score`, `dimensions`, `strengths`, `weaknesses`, `feedback_text`, and `ai_generated_suspicion`.

## 5. Connect the Frontend

Create `frontend/.env.local`:

```bash
VITE_USE_MOCK=false
VITE_SLUSH_ADDRESS=<contract-address-from-studio>
```

Then run:

```bash
cd /Users/peter/AI/Slush/frontend
npm install
npm run dev
```

Open the local Vite URL and verify the app reads the deployed contract. If contract reads fail, switch `VITE_USE_MOCK=true` to confirm the UI is healthy before debugging Studio connectivity.

## Pre-Deploy Checklist

- `slush.py` line 1 is exactly `# v0.2.16`.
- `slush.py` line 2 is the pinned `py-genlayer` dependency comment.
- The only import line in every contract is `from genlayer import *`.
- `__init__` does not assign `TreeMap()` or `DynArray()`.
- No public method signature uses `float`.
- Storage annotations use `TreeMap` and `DynArray`, not Python mapping annotations.
- The main class is exactly `class Contract(gl.Contract):`.
- All nondeterministic calls are inside `gl.vm.run_nondet_unsafe`.
- `storage_test.py` deploys and `increment()` returns `1`.
- `finalize_pool` handles zero submissions, one submission, and score ties by earlier submission id.
