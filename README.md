# Slush Pile Oracle

Slush Pile Oracle, codename Slush, is a decentralized submission gatekeeping marketplace built on GenLayer. Reviewers create curated submission pools, specify the work they want to see, add comparable works that define their taste, and set a stake that every submitter must post. Submitters get more than a yes or no: every entry is read by an on-chain AI judge, scored against the reviewer’s rubric, and returned with substantive written feedback.

The marketplace is designed for literary agents, venture investors, A&R teams, editorial boards, hackathon committees, and design reviewers who receive more material than they can fairly read. Slush turns that volume into a ranked shortlist. The top tier is forwarded to the reviewer with an AI brief, the middle tier remains optional, and the lower tier still receives a useful critique. Stake refunds reward strong submissions while the non-refunded portion compensates the reviewer.

The core product value comes from GenLayer. A conventional Ethereum contract cannot read a Google Doc, inspect a GitHub repository, compare a submission to reference works, run LLM inference, and write a calibrated critique. GenLayer Intelligent Contracts can do that through AI-validator consensus, letting the contract itself become the backend, evaluator, ledger, and payout engine.

## Architecture

```mermaid
flowchart TD
  R["Reviewer"] --> F["React + Vite frontend"]
  S["Submitter"] --> F
  F --> G["genlayer-js client"]
  G --> C["Slush Intelligent Contract"]
  C --> W["gl.nondet.web.render"]
  C --> L["gl.nondet.exec_prompt"]
  W --> U["Submission URLs and comparable works"]
  L --> E["JSON score, dimensions, feedback"]
  C --> P["Refunds, reviewer pot, treasury"]
```

## Quickstart

```bash
cd /Users/peter/AI/Slush/frontend
npm install
npm run dev
```

The frontend runs in mock mode by default through `VITE_USE_MOCK=true`, so it can be reviewed before a contract is deployed. After deployment, create `frontend/.env.local`:

```bash
VITE_USE_MOCK=false
VITE_SLUSH_ADDRESS=<deployed-contract-address>
```

Then restart the dev server.

## Contract Deployment

Deploy `contracts/storage_test.py` first in [GenLayer Studio](https://studio.genlayer.com/run-debug). Reset Studio storage, hard refresh, deploy the sanity contract, and verify `increment()` returns `1`. Only after that deploy `contracts/slush.py`. Full steps are in [contracts/DEPLOY.md](/Users/peter/AI/Slush/contracts/DEPLOY.md).

## Why GenLayer?

Slush needs live web access and LLM judgment inside the contract. The contract reads public submission URLs, reads the reviewer’s comparable works, evaluates the material against category-specific dimensions, stores a JSON critique, ranks the pool, and calculates refunds. That workflow is impossible on Ethereum without moving trust to an off-chain backend. GenLayer keeps the evaluator and accounting in the contract while validators reach consensus on nondeterministic web and LLM outputs.

## Project Layout

```text
contracts/   GenLayer Intelligent Contracts and deployment guide
frontend/    React, Vite, TypeScript, Tailwind application
docs/        Architecture, prompts, user guides, and anti-gaming notes
```
