# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *

class Contract(gl.Contract):
    next_pool_id: u256
    next_submission_id: u256
    owner: Address
    protocol_fee_bps: u256
    treasury: u256
    pools: TreeMap[u256, str]
    submissions: TreeMap[u256, str]
    submission_ids_by_pool: TreeMap[u256, DynArray[u256]]
    submission_ids_by_user: TreeMap[Address, DynArray[u256]]
    pool_ids_by_creator: TreeMap[Address, DynArray[u256]]
    pool_total_stakes: TreeMap[u256, u256]
    pool_reviewer_pot: TreeMap[u256, u256]

    def __init__(self):
        self.next_pool_id = u256(0)
        self.next_submission_id = u256(0)
        self.owner = gl.message.sender_address
        self.protocol_fee_bps = u256(1500)
        self.treasury = u256(0)

    def _json_escape(self, value: str) -> str:
        out = ""
        i = 0
        while i < len(value):
            ch = value[i]
            if ch == "\\":
                out += "\\\\"
            elif ch == '"':
                out += '\\"'
            elif ch == "\n":
                out += "\\n"
            elif ch == "\r":
                out += "\\r"
            elif ch == "\t":
                out += "\\t"
            else:
                out += ch
            i += 1
        return out

    def _json_unescape(self, value: str) -> str:
        out = ""
        i = 0
        while i < len(value):
            ch = value[i]
            if ch == "\\" and i + 1 < len(value):
                nxt = value[i + 1]
                if nxt == "n":
                    out += "\n"
                elif nxt == "r":
                    out += "\r"
                elif nxt == "t":
                    out += "\t"
                else:
                    out += nxt
                i += 2
            else:
                out += ch
                i += 1
        return out

    def _q(self, value: str) -> str:
        return '"' + self._json_escape(value) + '"'

    def _bool(self, value: bool) -> str:
        if value:
            return "true"
        return "false"

    def _parse_str(self, source: str, key: str) -> str:
        marker = '"' + key + '":"'
        start = source.find(marker)
        if start < 0:
            return ""
        i = start + len(marker)
        out = ""
        escaped = False
        while i < len(source):
            ch = source[i]
            if escaped:
                out += "\\" + ch
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                return self._json_unescape(out)
            else:
                out += ch
            i += 1
        return self._json_unescape(out)

    def _parse_int(self, source: str, key: str) -> int:
        marker = '"' + key + '":'
        start = source.find(marker)
        if start < 0:
            return 0
        i = start + len(marker)
        raw = ""
        while i < len(source):
            ch = source[i]
            if ch == "," or ch == "}":
                break
            if ch != " ":
                raw += ch
            i += 1
        if raw == "" or raw == "null":
            return 0
        return int(raw)

    def _parse_bool(self, source: str, key: str) -> bool:
        marker = '"' + key + '":'
        start = source.find(marker)
        if start < 0:
            return False
        i = start + len(marker)
        return source[i:i + 4] == "true"

    def _now(self) -> u256:
        dt = gl.message_raw["datetime"]
        year = int(dt[0:4])
        month = int(dt[5:7])
        day = int(dt[8:10])
        hour = int(dt[11:13])
        minute = int(dt[14:16])
        second = int(dt[17:19])
        if month <= 2:
            year -= 1
            month += 12
        era = year // 400
        yoe = year - era * 400
        doy = ((153 * (month - 3) + 2) // 5) + day - 1
        doe = yoe * 365 + yoe // 4 - yoe // 100 + doy
        days = era * 146097 + doe - 719468
        return u256(days * 86400 + hour * 3600 + minute * 60 + second)

    def _ids_to_json(self, ids: DynArray[u256]) -> str:
        out = "["
        i = 0
        while i < len(ids):
            if i > 0:
                out += ","
            out += str(ids[i])
            i += 1
        return out + "]"

    def _string_array_json(self, value) -> str:
        out = "["
        i = 0
        while i < len(value) and i < 6:
            if i > 0:
                out += ","
            out += self._q(str(value[i]))
            i += 1
        return out + "]"

    def _dimensions_json(self, category: str, dimensions) -> str:
        names = self._dimension_names(category)
        out = "{"
        i = 0
        while i < len(names):
            if i > 0:
                out += ","
            name = names[i]
            score = 0
            if isinstance(dimensions, dict) and name in dimensions:
                score = int(dimensions[name])
            out += self._q(name) + ":" + str(score)
            i += 1
        return out + "}"

    def _pool_json(self, title: str, description: str, category: str, criteria_text: str, comparable_urls: str, stake_required: u256, top_n: u256, deadline_ts: u256, creator: Address, status: str, submission_count: u256, finalized_at: u256, reviewer_pot_claimed: bool) -> str:
        return "{" + \
            '"title":' + self._q(title) + "," + \
            '"description":' + self._q(description) + "," + \
            '"category":' + self._q(category) + "," + \
            '"criteria_text":' + self._q(criteria_text) + "," + \
            '"comparable_urls":' + self._q(comparable_urls) + "," + \
            '"stake_required":' + str(stake_required) + "," + \
            '"top_n":' + str(top_n) + "," + \
            '"deadline_ts":' + str(deadline_ts) + "," + \
            '"creator":' + self._q(str(creator)) + "," + \
            '"status":' + self._q(status) + "," + \
            '"submission_count":' + str(submission_count) + "," + \
            '"finalized_at":' + str(finalized_at) + "," + \
            '"reviewer_pot_claimed":' + self._bool(reviewer_pot_claimed) + \
            "}"

    def _submission_json(self, pool_id: u256, submitter: Address, submission_url: str, pitch_text: str, stake_paid: u256, submitted_at: u256, status: str, score: int, tier: str, dimensions_json: str, strengths_json: str, weaknesses_json: str, feedback_text: str, ai_generated_suspicion: str, ai_suspicion_reasoning: str, refund_amount: u256, refund_claimed: bool) -> str:
        tier_value = "null"
        if tier != "":
            tier_value = self._q(tier)
        return "{" + \
            '"pool_id":' + str(pool_id) + "," + \
            '"submitter":' + self._q(str(submitter)) + "," + \
            '"submission_url":' + self._q(submission_url) + "," + \
            '"pitch_text":' + self._q(pitch_text) + "," + \
            '"stake_paid":' + str(stake_paid) + "," + \
            '"submitted_at":' + str(submitted_at) + "," + \
            '"status":' + self._q(status) + "," + \
            '"score":' + str(score) + "," + \
            '"tier":' + tier_value + "," + \
            '"dimensions":' + dimensions_json + "," + \
            '"strengths":' + strengths_json + "," + \
            '"weaknesses":' + weaknesses_json + "," + \
            '"feedback_text":' + self._q(feedback_text) + "," + \
            '"ai_generated_suspicion":' + self._q(ai_generated_suspicion) + "," + \
            '"ai_suspicion_reasoning":' + self._q(ai_suspicion_reasoning) + "," + \
            '"refund_amount":' + str(refund_amount) + "," + \
            '"refund_claimed":' + self._bool(refund_claimed) + \
            "}"

    def _dimension_names(self, category: str):
        if category == "manuscript":
            return ["prose_quality", "voice_originality", "narrative_propulsion", "character_depth", "market_fit"]
        if category == "pitch_deck":
            return ["problem_clarity", "market_size", "solution_originality", "team_credibility", "traction_evidence", "narrative_strength"]
        if category == "music_demo":
            return ["production_quality", "songwriting", "artistic_identity", "genre_fluency", "commercial_viability"]
        if category == "code_repo":
            return ["code_quality", "originality", "documentation", "completeness", "engineering_taste"]
        return ["visual_craft", "concept_strength", "range", "consistency", "commercial_applicability"]

    def _category_role(self, category: str) -> str:
        if category == "manuscript":
            return "literary agent and editor"
        if category == "pitch_deck":
            return "early-stage VC partner"
        if category == "music_demo":
            return "A&R representative at a respected indie label"
        if category == "code_repo":
            return "principal engineer evaluating open-source contributions"
        return "creative director at a top design studio"

    def _dimension_block(self, category: str) -> str:
        names = self._dimension_names(category)
        out = ""
        i = 0
        while i < len(names):
            out += "- " + names[i] + "\n"
            i += 1
        return out

    def _build_prompt(self, category: str, criteria: str, pitch: str, submission_content: str, comparable_content: str) -> str:
        return f"""You are an expert {self._category_role(category)} evaluating a submission for a curated pool.
The reviewer's specific criteria are below. The submitter pays a stake to receive substantive feedback, so your feedback MUST be specific, honest, and actionable. Never generic. Return ONLY valid JSON, no prose outside the JSON.

REVIEWER'S CRITERIA:
{criteria}

REFERENCE - comparable best-in-class works the reviewer cited:
{comparable_content}

SUBMITTER'S PITCH:
{pitch}

SUBMISSION CONTENT:
{submission_content}

EVALUATE on these dimensions, each 0-100:
{self._dimension_block(category)}

Return JSON of this exact shape:
{{
  "score": <int 0-100, weighted overall>,
  "tier_recommendation": "FORWARD" | "FLAG" | "DECLINE",
  "dimensions": {{ "<dim1>": <int>, "<dim2>": <int> }},
  "strengths": ["<specific strength 1>", "<specific strength 2>", "<specific strength 3>"],
  "weaknesses": ["<specific weakness 1>", "<specific weakness 2>", "<specific weakness 3>"],
  "feedback": "<400-600 word constructive feedback, specific to THIS submission, citing concrete passages or moments. Never generic.>",
  "ai_generated_suspicion": "low" | "medium" | "high",
  "ai_suspicion_reasoning": "<1-2 sentences justifying the suspicion level>"
}}

CRITICAL CALIBRATION INSTRUCTIONS:
- Score 90-100: rivals or exceeds the comparable works.
- Score 75-89: clearly publishable/fundable/releasable, comparable in craft to references.
- Score 60-74: promising, needs revision, some weak elements.
- Score 45-59: visible effort but not yet at professional bar.
- Score 0-44: significant problems in fundamentals.
- DO NOT inflate scores out of politeness. The submitter PAID for honest analysis.
- DO NOT default everyone to 70. Your distribution should be spread.
- Polished surface is not quality. If a work reads smoothly but says nothing, score surface craft separately from originality and substance."""

    @gl.public.write
    def create_pool(self, title: str, description: str, category: str, criteria_text: str, comparable_urls_newline_separated: str, stake_required: u256, top_n: u256, deadline_unix_ts: u256) -> u256:
        if deadline_unix_ts <= self._now():
            raise Exception("deadline must be in the future")
        if stake_required == u256(0):
            raise Exception("stake required must be greater than zero")
        pid = self.next_pool_id
        self.next_pool_id = self.next_pool_id + u256(1)
        self.pools[pid] = self._pool_json(title, description, category, criteria_text, comparable_urls_newline_separated, stake_required, top_n, deadline_unix_ts, gl.message.sender_address, "OPEN", u256(0), u256(0), False)
        self.pool_total_stakes[pid] = u256(0)
        self.pool_reviewer_pot[pid] = u256(0)
        creator_ids = self.pool_ids_by_creator.get_or_default(gl.message.sender_address, DynArray[u256]())
        creator_ids.append(pid)
        self.pool_ids_by_creator[gl.message.sender_address] = creator_ids
        return pid

    @gl.public.write
    def submit(self, pool_id: u256, submission_url: str, pitch_text: str, stake: u256) -> u256:
        pool = self.pools.get_or_default(pool_id, "")
        if pool == "":
            raise Exception("pool not found")
        if self._parse_str(pool, "status") != "OPEN":
            raise Exception("pool is not open")
        deadline = u256(self._parse_int(pool, "deadline_ts"))
        if self._now() >= deadline:
            raise Exception("deadline has passed")
        required = u256(self._parse_int(pool, "stake_required"))
        if stake < required:
            raise Exception("insufficient stake")
        sid = self.next_submission_id
        self.next_submission_id = self.next_submission_id + u256(1)
        self.submissions[sid] = self._submission_json(pool_id, gl.message.sender_address, submission_url, pitch_text, stake, self._now(), "PENDING", 0, "", "{}", "[]", "[]", "", "low", "", u256(0), False)
        pool_ids = self.submission_ids_by_pool.get_or_default(pool_id, DynArray[u256]())
        pool_ids.append(sid)
        self.submission_ids_by_pool[pool_id] = pool_ids
        user_ids = self.submission_ids_by_user.get_or_default(gl.message.sender_address, DynArray[u256]())
        user_ids.append(sid)
        self.submission_ids_by_user[gl.message.sender_address] = user_ids
        current_count = u256(self._parse_int(pool, "submission_count") + 1)
        self.pool_total_stakes[pool_id] = self.pool_total_stakes.get_or_default(pool_id, u256(0)) + stake
        self.pools[pool_id] = self._pool_json(self._parse_str(pool, "title"), self._parse_str(pool, "description"), self._parse_str(pool, "category"), self._parse_str(pool, "criteria_text"), self._parse_str(pool, "comparable_urls"), required, u256(self._parse_int(pool, "top_n")), deadline, Address(self._parse_str(pool, "creator")), "OPEN", current_count, u256(0), False)
        return sid

    @gl.public.write
    def evaluate_submission(self, submission_id: u256) -> str:
        sub = self.submissions.get_or_default(submission_id, "")
        if sub == "":
            raise Exception("submission not found")
        pool_id = u256(self._parse_int(sub, "pool_id"))
        pool = self.pools.get_or_default(pool_id, "")
        if pool == "":
            raise Exception("pool not found")
        category = self._parse_str(pool, "category")
        criteria = self._parse_str(pool, "criteria_text")
        comparable_urls = self._parse_str(pool, "comparable_urls")
        submission_url = self._parse_str(sub, "submission_url")
        pitch = self._parse_str(sub, "pitch_text")

        def leader_fn():
            try:
                submission_content = gl.nondet.web.render(submission_url, mode="text")[:6000]
            except Exception:
                submission_content = "(submission URL unreachable)"
            comparable_content = ""
            url_parts = comparable_urls.split("\n")
            i = 0
            while i < len(url_parts) and i < 4:
                url = url_parts[i].strip()
                if url != "":
                    try:
                        page = gl.nondet.web.render(url, mode="text")[:1500]
                        comparable_content += "\n\n=== COMPARABLE: " + url + " ===\n" + page
                    except Exception:
                        comparable_content += "\n\n=== COMPARABLE: " + url + " ===\n(unreachable)"
                i += 1
            prompt = self._build_prompt(category, criteria, pitch, submission_content, comparable_content)
            return gl.nondet.exec_prompt(prompt, response_format="json")

        def validator_fn(leader_result) -> bool:
            if not isinstance(leader_result, gl.vm.Return):
                return False
            data = leader_result.calldata
            if not isinstance(data, dict):
                return False
            if not isinstance(data.get("score"), int):
                return False
            score = data["score"]
            return score >= 0 and score <= 100 and isinstance(data.get("feedback"), str)

        result = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
        score = int(result["score"])
        dimensions_json = self._dimensions_json(category, result.get("dimensions", {}))
        strengths_json = self._string_array_json(result.get("strengths", []))
        weaknesses_json = self._string_array_json(result.get("weaknesses", []))
        feedback = str(result.get("feedback", ""))
        suspicion = str(result.get("ai_generated_suspicion", "low"))
        suspicion_reasoning = str(result.get("ai_suspicion_reasoning", ""))
        self.submissions[submission_id] = self._submission_json(pool_id, Address(self._parse_str(sub, "submitter")), submission_url, pitch, u256(self._parse_int(sub, "stake_paid")), u256(self._parse_int(sub, "submitted_at")), "EVALUATED", score, self._parse_str(sub, "tier"), dimensions_json, strengths_json, weaknesses_json, feedback, suspicion, suspicion_reasoning, u256(self._parse_int(sub, "refund_amount")), self._parse_bool(sub, "refund_claimed"))
        return self.get_submission(submission_id)

    @gl.public.write
    def finalize_pool(self, pool_id: u256) -> str:
        pool = self.pools.get_or_default(pool_id, "")
        if pool == "":
            raise Exception("pool not found")
        if self._now() < u256(self._parse_int(pool, "deadline_ts")):
            raise Exception("deadline has not passed")
        if self._parse_str(pool, "status") == "FINALIZED":
            raise Exception("pool already finalized")
        ids = self.submission_ids_by_pool.get_or_default(pool_id, DynArray[u256]())
        self.pools[pool_id] = self._pool_json(self._parse_str(pool, "title"), self._parse_str(pool, "description"), self._parse_str(pool, "category"), self._parse_str(pool, "criteria_text"), self._parse_str(pool, "comparable_urls"), u256(self._parse_int(pool, "stake_required")), u256(self._parse_int(pool, "top_n")), u256(self._parse_int(pool, "deadline_ts")), Address(self._parse_str(pool, "creator")), "FINALIZING", u256(len(ids)), u256(0), False)
        i = 0
        while i < len(ids):
            sid = ids[i]
            sub = self.submissions[sid]
            if self._parse_str(sub, "status") == "PENDING":
                self.evaluate_submission(sid)
            i += 1
        ordered = []
        i = 0
        while i < len(ids):
            sid = ids[i]
            sub = self.submissions[sid]
            ordered.append([sid, self._parse_int(sub, "score")])
            i += 1
        i = 0
        while i < len(ordered):
            j = i + 1
            while j < len(ordered):
                if ordered[j][1] > ordered[i][1] or (ordered[j][1] == ordered[i][1] and int(ordered[j][0]) < int(ordered[i][0])):
                    tmp = ordered[i]
                    ordered[i] = ordered[j]
                    ordered[j] = tmp
                j += 1
            i += 1
        total = len(ordered)
        total_refunds = u256(0)
        forward_count = 0
        flag_count = 0
        if total > 0:
            forward_count = (total * 5 + 99) // 100
            if forward_count < 1:
                forward_count = 1
            flag_count = (total * 15 + 99) // 100
        i = 0
        while i < total:
            sid = ordered[i][0]
            sub = self.submissions[sid]
            stake = u256(self._parse_int(sub, "stake_paid"))
            tier = "DECLINED"
            refund = u256(0)
            if i < forward_count:
                tier = "FORWARDED"
                refund = stake
            elif i < forward_count + flag_count:
                tier = "FLAGGED"
                refund = stake // u256(2)
            total_refunds = total_refunds + refund
            self.submissions[sid] = self._submission_json(pool_id, Address(self._parse_str(sub, "submitter")), self._parse_str(sub, "submission_url"), self._parse_str(sub, "pitch_text"), stake, u256(self._parse_int(sub, "submitted_at")), "FINALIZED", self._parse_int(sub, "score"), tier, self._dimensions_fragment(sub), self._array_fragment(sub, "strengths"), self._array_fragment(sub, "weaknesses"), self._parse_str(sub, "feedback_text"), self._parse_str(sub, "ai_generated_suspicion"), self._parse_str(sub, "ai_suspicion_reasoning"), refund, self._parse_bool(sub, "refund_claimed"))
            i += 1
        total_stakes = self.pool_total_stakes.get_or_default(pool_id, u256(0))
        gross_pot = u256(0)
        if total_stakes > total_refunds:
            gross_pot = total_stakes - total_refunds
        protocol_cut = gross_pot * self.protocol_fee_bps // u256(10000)
        reviewer_pot = gross_pot - protocol_cut
        self.treasury = self.treasury + protocol_cut
        self.pool_reviewer_pot[pool_id] = reviewer_pot
        self.pools[pool_id] = self._pool_json(self._parse_str(pool, "title"), self._parse_str(pool, "description"), self._parse_str(pool, "category"), self._parse_str(pool, "criteria_text"), self._parse_str(pool, "comparable_urls"), u256(self._parse_int(pool, "stake_required")), u256(self._parse_int(pool, "top_n")), u256(self._parse_int(pool, "deadline_ts")), Address(self._parse_str(pool, "creator")), "FINALIZED", u256(total), self._now(), False)
        return '{"pool_id":' + str(pool_id) + ',"submissions":' + str(total) + ',"forwarded":' + str(forward_count) + ',"flagged":' + str(flag_count) + ',"total_stakes":' + str(total_stakes) + ',"total_refunds":' + str(total_refunds) + ',"protocol_cut":' + str(protocol_cut) + ',"reviewer_pot":' + str(reviewer_pot) + '}'

    def _dimensions_fragment(self, sub: str) -> str:
        start = sub.find('"dimensions":')
        if start < 0:
            return "{}"
        i = start + len('"dimensions":')
        depth = 0
        out = ""
        while i < len(sub):
            ch = sub[i]
            out += ch
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    return out
            i += 1
        return "{}"

    def _array_fragment(self, sub: str, key: str) -> str:
        marker = '"' + key + '":'
        start = sub.find(marker)
        if start < 0:
            return "[]"
        i = start + len(marker)
        depth = 0
        out = ""
        in_str = False
        escaped = False
        while i < len(sub):
            ch = sub[i]
            out += ch
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_str = not in_str
            elif not in_str and ch == "[":
                depth += 1
            elif not in_str and ch == "]":
                depth -= 1
                if depth == 0:
                    return out
            i += 1
        return "[]"

    @gl.public.write
    def claim_refund(self, submission_id: u256) -> u256:
        sub = self.submissions.get_or_default(submission_id, "")
        if sub == "":
            raise Exception("submission not found")
        if Address(self._parse_str(sub, "submitter")) != gl.message.sender_address:
            raise Exception("only submitter can claim")
        if self._parse_str(sub, "status") != "FINALIZED":
            raise Exception("submission not finalized")
        if self._parse_bool(sub, "refund_claimed"):
            raise Exception("refund already claimed")
        amount = u256(self._parse_int(sub, "refund_amount"))
        self.submissions[submission_id] = self._submission_json(u256(self._parse_int(sub, "pool_id")), gl.message.sender_address, self._parse_str(sub, "submission_url"), self._parse_str(sub, "pitch_text"), u256(self._parse_int(sub, "stake_paid")), u256(self._parse_int(sub, "submitted_at")), "FINALIZED", self._parse_int(sub, "score"), self._parse_str(sub, "tier"), self._dimensions_fragment(sub), self._array_fragment(sub, "strengths"), self._array_fragment(sub, "weaknesses"), self._parse_str(sub, "feedback_text"), self._parse_str(sub, "ai_generated_suspicion"), self._parse_str(sub, "ai_suspicion_reasoning"), amount, True)
        return amount

    @gl.public.write
    def claim_reviewer_pot(self, pool_id: u256) -> u256:
        pool = self.pools.get_or_default(pool_id, "")
        if pool == "":
            raise Exception("pool not found")
        if Address(self._parse_str(pool, "creator")) != gl.message.sender_address:
            raise Exception("only creator can claim")
        if self._parse_str(pool, "status") != "FINALIZED":
            raise Exception("pool not finalized")
        if self._parse_bool(pool, "reviewer_pot_claimed"):
            raise Exception("reviewer pot already claimed")
        amount = self.pool_reviewer_pot.get_or_default(pool_id, u256(0))
        self.pool_reviewer_pot[pool_id] = u256(0)
        self.pools[pool_id] = self._pool_json(self._parse_str(pool, "title"), self._parse_str(pool, "description"), self._parse_str(pool, "category"), self._parse_str(pool, "criteria_text"), self._parse_str(pool, "comparable_urls"), u256(self._parse_int(pool, "stake_required")), u256(self._parse_int(pool, "top_n")), u256(self._parse_int(pool, "deadline_ts")), gl.message.sender_address, "FINALIZED", u256(self._parse_int(pool, "submission_count")), u256(self._parse_int(pool, "finalized_at")), True)
        return amount

    @gl.public.view
    def get_pool(self, pool_id: u256) -> str:
        return self.pools.get_or_default(pool_id, "")

    @gl.public.view
    def get_submission(self, submission_id: u256) -> str:
        return self.submissions.get_or_default(submission_id, "")

    @gl.public.view
    def list_pool_ids(self) -> str:
        out = "["
        i = u256(0)
        while i < self.next_pool_id:
            if i > u256(0):
                out += ","
            out += str(i)
            i = i + u256(1)
        return out + "]"

    @gl.public.view
    def list_open_pool_ids(self) -> str:
        out = "["
        first = True
        i = u256(0)
        now = self._now()
        while i < self.next_pool_id:
            pool = self.pools.get_or_default(i, "")
            if pool != "" and self._parse_str(pool, "status") == "OPEN" and u256(self._parse_int(pool, "deadline_ts")) > now:
                if not first:
                    out += ","
                out += str(i)
                first = False
            i = i + u256(1)
        return out + "]"

    @gl.public.view
    def get_submissions_for_pool(self, pool_id: u256) -> str:
        return self._ids_to_json(self.submission_ids_by_pool.get_or_default(pool_id, DynArray[u256]()))

    @gl.public.view
    def get_user_submissions(self, user: Address) -> str:
        return self._ids_to_json(self.submission_ids_by_user.get_or_default(user, DynArray[u256]()))

    @gl.public.view
    def get_creator_pools(self, creator: Address) -> str:
        return self._ids_to_json(self.pool_ids_by_creator.get_or_default(creator, DynArray[u256]()))

    @gl.public.view
    def get_leaderboard(self, pool_id: u256) -> str:
        ids = self.submission_ids_by_pool.get_or_default(pool_id, DynArray[u256]())
        ordered = []
        i = 0
        while i < len(ids):
            sid = ids[i]
            sub = self.submissions[sid]
            ordered.append([sid, self._parse_int(sub, "score"), self._parse_str(sub, "tier")])
            i += 1
        i = 0
        while i < len(ordered):
            j = i + 1
            while j < len(ordered):
                if ordered[j][1] > ordered[i][1] or (ordered[j][1] == ordered[i][1] and int(ordered[j][0]) < int(ordered[i][0])):
                    tmp = ordered[i]
                    ordered[i] = ordered[j]
                    ordered[j] = tmp
                j += 1
            i += 1
        out = "["
        i = 0
        while i < len(ordered):
            if i > 0:
                out += ","
            tier = "null"
            if ordered[i][2] != "":
                tier = self._q(ordered[i][2])
            out += '{"submission_id":' + str(ordered[i][0]) + ',"score":' + str(ordered[i][1]) + ',"tier":' + tier + "}"
            i += 1
        return out + "]"
