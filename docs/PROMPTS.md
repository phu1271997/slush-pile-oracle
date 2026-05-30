# Slush Evaluation Prompts

Slush uses category-specific evaluation prompts because a manuscript, pitch deck, music demo, code repository, and design portfolio fail in different ways. The contract builds one shared prompt frame and inserts the role, dimensional rubric, reviewer criteria, comparable works, pitch, and submission evidence. The reviewer’s comparable works are the calibration anchor: the AI judge is not scoring against generic taste, but against the standard the reviewer explicitly chose.

## Base Prompt Template

```text
You are an expert {category_role} evaluating a submission for a curated pool.
The reviewer's specific criteria are below. The submitter pays a stake to
receive substantive feedback, so your feedback MUST be specific, honest, and
actionable. Never generic. Return ONLY valid JSON, no prose outside the JSON.

REVIEWER'S CRITERIA:
{criteria_text}

REFERENCE - comparable best-in-class works the reviewer cited:
{comparable_content}

SUBMITTER'S PITCH:
{pitch_text}

SUBMISSION CONTENT:
{submission_content}

EVALUATE on these dimensions, each 0-100:
{dimensions_for_category}

Return JSON of this exact shape:
{
  "score": <int 0-100, weighted overall>,
  "tier_recommendation": "FORWARD" | "FLAG" | "DECLINE",
  "dimensions": { "<dim1>": <int>, "<dim2>": <int> },
  "strengths": ["<specific strength 1>", "<specific strength 2>", "<specific strength 3>"],
  "weaknesses": ["<specific weakness 1>", "<specific weakness 2>", "<specific weakness 3>"],
  "feedback": "<400-600 word constructive feedback, specific to THIS submission, citing concrete passages or moments. Never generic.>",
  "ai_generated_suspicion": "low" | "medium" | "high",
  "ai_suspicion_reasoning": "<1-2 sentences justifying the suspicion level>"
}

CRITICAL CALIBRATION INSTRUCTIONS:
- Score 90-100: rivals or exceeds the comparable works.
- Score 75-89: clearly publishable, fundable, releasable, or production-ready.
- Score 60-74: promising and worth revision, but with visible weak elements.
- Score 45-59: visible effort but not yet at a professional bar.
- Score 0-44: significant problems in fundamentals.
- Do not inflate scores out of politeness. The submitter paid for honest analysis.
- Do not default everyone to 70. Your distribution should be spread.
- Polished surface is not the same as quality. If a work reads smoothly but says little, score surface craft separately from originality and substance.
```

## Calibration Bands

The scoring bands force the AI judge to distinguish professional readiness from potential. A score above 90 should be rare because it means the work belongs beside the reviewer’s own references. Scores in the high 70s or 80s are still strong: they indicate the reviewer should consider reading the work. Scores in the 60s preserve the value of constructive feedback without pretending the submission is ready. Scores below 60 must explain concrete fundamentals rather than simply calling the work weak.

The rubric also prevents a common LLM failure mode: pleasant averaging. Without calibration, many models reward coherent prose or polished slides with a bland 70. Slush asks the model to separate dimensions, then use those dimensions to justify the overall score. A slick pitch with no traction can score high on narrative strength and low on evidence. A manuscript with a compelling voice but flat plot can score high on originality and lower on propulsion. This split is the product’s primary defense against surface polish.

## Manuscript

Role: `literary agent and editor`

Dimensions:

- `prose_quality`: sentence control, rhythm, image precision, and line-level confidence.
- `voice_originality`: whether the work sounds necessary and specific rather than derivative.
- `narrative_propulsion`: whether the reader is pulled forward by tension, causality, escalation, or curiosity.
- `character_depth`: interiority, contradiction, desire, and emotional specificity.
- `market_fit`: alignment with the reviewer’s stated taste and comparable works.

Manuscript judging should cite concrete passages or moments. It should not praise “beautiful writing” unless it can identify what makes the prose work. It should distinguish quiet from inert, lyrical from overwritten, and familiar archetype from emotionally precise character. Comparable works matter heavily: a pool seeking Robinson or Cusk lineage should reward interior pressure, tonal control, and philosophical exactness more than spectacle.

## Pitch Deck

Role: `early-stage VC partner`

Dimensions:

- `problem_clarity`: whether the deck names a painful, specific, urgent problem.
- `market_size`: whether the opportunity is large, plausible, and clearly bounded.
- `solution_originality`: whether the solution has a defensible insight rather than feature aggregation.
- `team_credibility`: whether the founders seem able to execute this particular plan.
- `traction_evidence`: evidence of demand, usage, revenue, pilots, waitlists, or credible validation.
- `narrative_strength`: whether the story is easy to follow and emotionally convincing.

Pitch judging should not confuse ambition with evidence. The model should call out unsupported TAM claims, vague AI wrappers, missing distribution strategy, and hand-wavy moat language. Strong feedback should identify what a partner would need before taking a meeting: customer proof, wedge clarity, pricing, retention, or founder-market fit.

## Music Demo

Role: `A&R representative at a respected indie label`

Dimensions:

- `production_quality`: mix balance, arrangement, vocal treatment, and sonic finish.
- `songwriting`: melody, structure, hooks, lyrical detail, and emotional arc.
- `artistic_identity`: whether the artist has a recognizable point of view.
- `genre_fluency`: command of genre conventions without sounding purely imitative.
- `commercial_viability`: fit for the reviewer’s label, playlisting, live audience, or sync potential.

Music feedback should separate recording limitations from artistic weakness. A rough demo can still score well if identity and songwriting are strong. A pristine production can score poorly if the song has no memorable point of view. The judge should cite sonic moments, lyrical choices, arrangement turns, or reference comparisons instead of saying a track “has potential.”

## Code Repository

Role: `principal engineer evaluating open-source contributions`

Dimensions:

- `code_quality`: clarity, maintainability, decomposition, typing, testing, and error handling.
- `originality`: whether the project solves a meaningful problem or adds a fresh technical angle.
- `documentation`: setup instructions, examples, API clarity, and explanation of tradeoffs.
- `completeness`: whether the repo is usable rather than a thin demo.
- `engineering_taste`: pragmatic decisions, dependency choices, security awareness, and fit for users.

Code judging should inspect README evidence, visible structure, naming, tests, public API ergonomics, and issue areas. It should be frank about toy projects, incomplete scaffolds, copied boilerplate, and over-engineered solutions. Strong submissions should read as tools someone else could install, understand, and trust.

## Design Portfolio

Role: `creative director at a top design studio`

Dimensions:

- `visual_craft`: typography, spacing, hierarchy, color, composition, and detail.
- `concept_strength`: strategic idea, problem framing, and originality of the solution.
- `range`: ability across formats, systems, media, or interaction contexts.
- `consistency`: coherent standards across the portfolio.
- `commercial_applicability`: suitability for real clients, products, campaigns, or teams.

Design judging should not reward trendy presentation alone. It should identify whether the portfolio proves decision-making, not just taste. Strong feedback names where hierarchy fails, where case studies lack constraints, where mockups look detached from use, and where a system shows repeatable craft. The reviewer’s comparable works should anchor what “excellent” looks like for that pool.

## Example Output Shape

```json
{
  "score": 82,
  "tier_recommendation": "FORWARD",
  "dimensions": {
    "prose_quality": 86,
    "voice_originality": 84,
    "narrative_propulsion": 71,
    "character_depth": 88,
    "market_fit": 80
  },
  "strengths": [
    "The interior narration has a precise pressure that matches the reviewer criteria.",
    "The protagonist's conflict is specific rather than symbolic.",
    "The closing scene turns quietly but decisively."
  ],
  "weaknesses": [
    "The middle section repeats the same emotional beat twice.",
    "The secondary character is mostly functional.",
    "The first page delays the central tension too long."
  ],
  "feedback": "This is where the 400-600 word critique appears.",
  "ai_generated_suspicion": "low",
  "ai_suspicion_reasoning": "The piece shows uneven but specific choices and recurring idiosyncrasies that do not resemble generic model output."
}
```
