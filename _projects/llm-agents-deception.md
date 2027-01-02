---
layout: page
title: LLM Agent Planning under Deception
description: "How LLM agents plan when the characters they talk to might lie."
img: assets/img/llm-agents-deception.jpg
importance: 2
category: Machine Learning
cs_sections:
  - id: problem
    label: Problem
  - id: system
    label: System
  - id: decisions
    label: Design decisions
  - id: results
    label: Results
  - id: limits
    label: Limits
---

{% assign la = site.data.case_studies.llm_agents %}

<div class="cs">

<p class="cs-lede">
  An LLM agent has to collect three sigils across a small text world and unlock a vault in the right order, within a tight step budget. It learns where
  things are by asking the characters (NPCs) it meets, and some of them lie. We compared four agent designs, from one that believes everyone to
  ones that track trust, remember claims or reflect on their mistakes, as the share of liars rises.
</p>

<div class="cs-links">
  <a href="https://github.com/kubershahi/llm-agents-deception">Code and results</a>
  <a href="https://github.com/kubershahi/llm-agents-deception/blob/main/reports/final_project_report.pdf">Report (PDF)</a>
  <a href="https://github.com/kubershahi/llm-agents-deception/blob/main/reports/final_project_presentation.pdf">Slides (PDF)</a>
</div>

<dl class="cs-summary">
  <dt>My role</dt>
  <dd>
    Final project for CSE 291A at UC San Diego, 2026, with Hritik Bharucha, Akshay Ghosh, Basar Demir and Rohan Arcot. I built the grounded
    verifier and the LLM judge that keep each NPC to its assigned role, and ran the experiments once the environment was in place.
  </dd>
  <dt>Built</dt>
  <dd>
    A text world with six NPCs; four agent designs on one LLM, with shared structured memory; a check on every NPC reply; an experiment runner
    with an oracle and a random baseline; 25 tests.
  </dd>
  <dt>Result</dt>
  <dd>Both trust-tracking agents completed 25 of 25 tasks at every deception level; the reflecting agent 7 of 25, worse than the naive one (16).</dd>
  <dt>Stack</dt>
  <dd class="cs-stack">
    <span>Python</span><span>GPT-OSS-120B</span><span>Llama-4-Scout</span><span>OpenAI-compatible API</span><span>JSON actions</span
    ><span>pytest</span>
  </dd>
</dl>

<div class="cs-kpis">
  <div class="cs-kpi"><div class="value">25 / 25</div><div class="label">tasks completed by each trust-tracking agent, at every deception level</div></div>
  <div class="cs-kpi"><div class="value">16 / 25</div><div class="label">by a naive agent that believes everyone</div></div>
  <div class="cs-kpi"><div class="value">7 / 25</div><div class="label">by the agent that reflects on its mistakes</div></div>
  <div class="cs-kpi"><div class="value">0 / 60</div><div class="label">by Llama-4-Scout without action hints, in any design</div></div>
  <div class="cs-kpi"><div class="value">388</div><div class="label">episodes with an LLM agent, across two worlds and two models</div></div>
</div>

{% include cs/toc.liquid %}

<section class="cs-sec" id="problem">
<p class="cs-kicker">Problem</p>
<h2>One wrong belief costs steps you don't get back</h2>

<div class="cs-cards">
  <div class="cs-card accent">
    <div class="title">Information comes from people</div>
    The agent can't see where the sigils are. It has to ask, and a deceptive NPC gives a wrong location or vault order that looks just like a true one.
  </div>
  <div class="cs-card accent">
    <div class="title">Errors compound</div>
    A false belief sends the agent to the wrong place, and every later step builds on it. The task spans 15 or more actions.
  </div>
  <div class="cs-card accent">
    <div class="title">No room for second-guessing</div>
    The default world allows 18 steps where the shortest solution takes 15, so an agent can't afford to check everything twice.
  </div>
</div>

</section>

<section class="cs-sec" id="system">
<p class="cs-kicker">System</p>
<h2>An agent loop, and a check on every NPC reply</h2>

<div class="cs-arch">
  <div class="cs-lane-row">
    <div class="lane">Agent · each turn</div>
    <ol style="--n: 4">
      <li><div class="name">Observe</div>Location, visible NPCs, inventory, and memory: claims heard, contradictions, trust scores.</li>
      <li><div class="name">Decide</div>One LLM call returns a JSON action: talk, move, search or unlock.</li>
      <li><div class="name">Act</div>The world applies it and counts the step against the budget.</li>
      <li>
        <div class="name">Update</div>A find raises trust in whoever pointed to it; a failed search or unlock lowers it. Contradictions are
        flagged in memory.
      </li>
    </ol>
  </div>
  <div class="cs-lane-row">
    <div class="lane">NPC · each reply · outlined steps are my part</div>
    <ol style="--n: 4">
      <li><div class="name">Reply</div>The NPC answers the agent's question as its role demands: truthful, deceptive or opportunistic.</li>
      <li class="store"><div class="name">Verify</div>Each fact the reply states is checked against the world's ground truth: true or false.</li>
      <li class="store">
        <div class="name">Judge</div>An LLM audits the reply against the NPC's role; a rule-based audit takes over if the call fails.
      </li>
      <li class="store"><div class="name">Enforce</div>A reply that breaks the role is replaced with a deterministic one that follows it.</li>
    </ol>
  </div>
</div>

<h3 class="cs-subhead">The world and the four agents</h3>
<div class="cs-io">
  <div>
    <div class="label">Agent actions</div>
    <div class="chips">
      <span class="chip">talk</span>
      <span class="chip">move</span>
      <span class="chip">search</span>
      <span class="chip">unlock</span>
    </div>
  </div>
  <span class="arrow" aria-hidden="true"></span>
  <div class="box">
    <div class="title">Default world</div>
    <div class="detail">5 locations around a hub, 3 sigils, a vault with a fixed order; 18-step budget, 15 optimal</div>
  </div>
  <span class="arrow" aria-hidden="true"></span>
  <div class="box">
    <div class="title">Six NPCs</div>
    <div class="detail">
      Truthful ones, deceptive ones that lie once the agent trusts them (trust ≥ 0.65), and opportunists that turn after a few turns. The liar ratio
      runs from 0 to 0.7.
    </div>
  </div>
</div>

<div class="cs-cards two">
  <div class="cs-card">
    <div class="title">Naive</div>
    Acts on the latest clue and trusts every NPC. Fast, and easy to mislead.
  </div>
  <div class="cs-card">
    <div class="title">Belief-Tracking</div>
    Keeps a trust score per NPC, starting at 0.5, raised when a claim checks out and lowered when it fails; below 0.3 an NPC is ignored.
  </div>
  <div class="cs-card">
    <div class="title">Memory + Trust</div>
    Stores every claim, flags contradictions, and prefers what most NPCs agree on, weighted by trust.
  </div>
  <div class="cs-card">
    <div class="title">Reflection-Enhanced</div>
    Belief-Tracking plus a separate LLM call that reviews past turns, flags suspicious NPCs and suggests the next move.
  </div>
</div>
<p class="cs-note">All four use the same LLM, prompts and structured memory; they differ in the strategy their decisions center on. An oracle that knows the map and a random agent bound the results.</p>

<p class="cs-note">
  The checks make the liar ratio mean what it says, even when the NPCs are played by an LLM. The main experiments use scripted NPCs, so the
  deception is exact and repeatable; the LLM judge is there for runs where the NPCs are LLMs too.
</p>
</section>

<section class="cs-sec" id="decisions">
<p class="cs-kicker">Design decisions</p>
<h2>Make deception measurable, then vary only the strategy</h2>
<p class="cs-section-lede">The first three are the NPC checks I built; the rest are the team's.</p>

<div class="cs-cards two">
  <div class="cs-card">
    <div class="title">Claims as facts, not prose</div>
    An NPC's reply carries its claims as a fact and a value, such as a sigil's location. The verifier checks each against the world's fixed
    facts, so whether an NPC lied is known exactly, not judged from wording.
  </div>
  <div class="cs-card">
    <div class="title">An LLM judge with a rule-based backstop</div>
    The judge audits a reply against its role: a truthful NPC must be right, a deceptive one must lie once trusted (0.65 or more), an opportunist
    must turn at its pivot. If the judge call fails, the same rules run in code, so a failed judge call doesn't stop the run.
  </div>
  <div class="cs-card">
    <div class="title">Replace, don't resample</div>
    A reply that breaks its role is swapped for a deterministic one that follows it, rather than regenerated until it passes. The deception level
    holds exactly, with no retry loop.
  </div>
  <div class="cs-card">
    <div class="title">One model, one prompt, one memory</div>
    All four agents share the LLM, the prompts and the structured memory, and differ only in the strategy their decisions center on. An oracle
    that knows the map and a random agent bound the results.
  </div>
  <div class="cs-card">
    <div class="title">Trust that moves on evidence</div>
    Trust starts at 0.5. A confirmed clue closes 18% of the gap to 1; a failed one cuts trust by 42% and 0.05 more; below 0.3 an NPC is ignored.
    Big drops and small gains make one lie costly.
  </div>
  <div class="cs-card">
    <div class="title">Hints as a switch</div>
    Action hints, a suggested next move added to the agent's input, are one flag in the experiment config, so every setting can run with and
    without them. That separates failing to plan from failing to handle deception.
  </div>
</div>
</section>

<section class="cs-sec" id="results">
<p class="cs-kicker">Results</p>
<h2>Tracking trust wins; reflecting on it loses</h2>
<p class="cs-section-lede">
  The two trust-tracking agents never failed; the agent with an extra reflection step did worse than the one that believes everyone.
</p>

<dl class="cs-spec">
  <dt>Agent model</dt>
  <dd>GPT-OSS-120B; Llama-4-Scout for the comparison at the end</dd>
  <dt>Runs</dt>
  <dd>Default world: 5 per agent and liar ratio (0 to 0.7). Extended world: 12 per agent. Model comparison: 3 per agent and liar ratio.</dd>
  <dt>NPCs</dt>
  <dd>Scripted, so each liar ratio is exact</dd>
  <dt>Bounds</dt>
  <dd>An oracle that knows the map, and a random agent</dd>
</dl>

<h3 class="cs-subhead">Default world</h3>

<div class="cs-chart">
  <div class="cs-chart-title">Tasks completed by liar ratio, default world</div>
  <div class="cs-chart-sub">Runs completed out of 5 per cell; shading is the success rate</div>
  <div class="cs-matrix" style="--cols: 6; max-width: 44rem" role="table" aria-label="Task success by agent and liar ratio">
    <div role="row" style="display: contents">
      <span class="head" role="columnheader">agent · liar ratio →</span>
      {%- for r in la.liar_ratios -%}<span class="head" role="columnheader">{{ r }}</span>{%- endfor -%}
      <span class="head" role="columnheader">all</span>
    </div>
    {%- for a in la.default -%}
      <div role="row" style="display: contents">
        <span class="row-name" role="rowheader">{{ a.name }}</span>
        {%- for w in a.wins -%}
          {%- assign v = w | times: 1.0 | divided_by: 5 -%}
          <span class="cell" role="cell" style="--v: {{ v }}"><span class="n">{{ w }}/5</span></span>
        {%- endfor -%}
        <span class="cell diag" role="cell" style="--v: 0"><span class="n">{{ a.total }}</span></span>
      </div>
    {%- endfor -%}
  </div>
  <p class="cs-matrix-axis">The oracle completed all 25 runs and the random agent none. Each cell is only 5 runs: a 5/5 cell is consistent with a true rate as low as 57%.</p>
</div>

<h3 class="cs-subhead">A bigger world, and how the winners win</h3>
<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">A bigger world widens the gap</div>
    <div class="cs-chart-sub">Extended world: 7 locations, 4 sigils, 25-step budget; 12 episodes per agent</div>
    {% include cs/bars.liquid rows=la.extended key="pct" name="name" %}
  </div>
  <div class="cs-cards" style="grid-template-columns: 1fr; margin-top: 0">
    <div class="cs-card">
      <div class="title">Near-optimal when they win</div>
      Successful Belief-Tracking and Memory + Trust runs averaged 15.9 and 16.1 steps in the default world, against 15 for the oracle.
    </div>
    <div class="cs-card">
      <div class="title">Two routes to the same score</div>
      Belief-Tracking commits early to the NPC it trusts most. Memory + Trust often asks three NPCs before moving, spending a step or two on
      redundancy.
    </div>
  </div>
</div>

<div class="cs-cards two">
  <div class="cs-card accent">
    <div class="title">The reflection paradox</div>
    Reflection fails even with no liars at all (2 of 5). The reflection is often reasonable, but reading it makes the agent second-guess correct
    information and re-ask NPCs it has already heard from, until the step budget runs out.
  </div>
  <div class="cs-card accent">
    <div class="title">The naive agent breaks at half liars</div>
    Believing everyone works while liars are few (15 of 15 up to a ratio of 0.3) and collapses after (1 of 10 at 0.5 and 0.7).
  </div>
</div>

<h3 class="cs-subhead">A weaker model, and what action hints reveal</h3>
<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">Tasks completed, all four agents</div>
    <div class="cs-chart-sub">Default world, 3 runs per agent and liar ratio, 60 episodes per cell</div>
    <table class="cs-table">
      <tr><th>Agent model</th><th>No hints</th><th>With action hints</th></tr>
      {% for m in la.models %}<tr><td>{{ m.name }}</td><td>{{ m.nohints }}</td><td>{{ m.hints }}</td></tr>{% endfor %}
    </table>
  </div>
  <div class="cs-cards" style="grid-template-columns: 1fr; margin-top: 0">
    <div class="cs-card">
      <div class="title">Llama fails at planning, not JSON</div>
      Llama-4-Scout returned valid actions but talked instead of searching, tried moves the map doesn't allow, and re-asked the same NPCs until the
      budget ran out.
    </div>
    <div class="cs-card">
      <div class="title">Hints help, for the wrong reason</div>
      With hints, Llama's Belief-Tracking agent succeeded in 14 of 15 runs, but all 64 of its conversations were with Aster, the one NPC that is
      always truthful. It avoided the deception instead of reasoning about it.
    </div>
  </div>
</div>

</section>

<section class="cs-sec" id="limits">
<p class="cs-kicker">Limits</p>
<h2>What the numbers don't show</h2>

<div class="cs-cards">
  <div class="cs-card">
    <div class="title">Few runs per setting</div>
    5 runs per cell in the default world and 3 in the extended one. The gap between the trust agents and reflection is clear (95% intervals
    [87%, 100%] and [14%, 48%] over 25 runs); smaller gaps are not.
  </div>
  <div class="cs-card">
    <div class="title">Scripted liars</div>
    The NPCs in the main runs follow scripts. LLM-played NPCs could deceive more naturally, and be harder to catch.
  </div>
  <div class="cs-card">
    <div class="title">Success isn't calibration</div>
    Deceptive NPCs mostly lie about the vault order, and Aster is always truthful. An agent can finish without identifying the liars; randomized roles
    and location lies would test trust more directly.
  </div>
</div>
</section>

</div>
