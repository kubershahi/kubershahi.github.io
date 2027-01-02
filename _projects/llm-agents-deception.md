---
layout: page
title: LLM Agent Planning under Deception
description: "How LLM agents plan when the characters they talk to might lie."
img: assets/img/llm-agents-deception.jpg
importance: 2
category: Machine Learning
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

<p class="cs-role">
  Final project for CSE 291A at UC San Diego, 2026, with Hritik Bharucha, Akshay Ghosh, Basar Demir and Rohan Arcot. I built the grounded verifier
  and the LLM judge that keep each NPC to its assigned role, and ran the experiments once the environment was in place.
</p>

<div class="cs-kpis">
  <div class="cs-kpi"><div class="value">25 / 25</div><div class="label">tasks completed by each trust-tracking agent, at every deception level</div></div>
  <div class="cs-kpi"><div class="value">16 / 25</div><div class="label">by a naive agent that believes everyone</div></div>
  <div class="cs-kpi"><div class="value">7 / 25</div><div class="label">by the agent that reflects on its mistakes</div></div>
  <div class="cs-kpi"><div class="value">0 / 60</div><div class="label">by Llama-4-Scout without action hints, in any design</div></div>
  <div class="cs-kpi"><div class="value">388</div><div class="label">episodes with an LLM agent, across two worlds and two models</div></div>
</div>

<p class="cs-kicker">The problem</p>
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

<p class="cs-kicker">Setup</p>
<h2>A small world, six NPCs, four ways to decide</h2>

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

<div class="cs-cards">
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

<p class="cs-subhead">My part: keeping the NPCs in character</p>
<ol class="cs-flow" style="--cs-steps: 3">
  <li>
    <div class="step">1 · Verify</div>
    <div class="title">Grounded verifier</div>
    <div class="detail">Checks every fact an NPC states against the world's ground truth, so each claim is known to be true or false.</div>
    <div class="out">Each claim marked true or false</div>
  </li>
  <li>
    <div class="step">2 · Judge</div>
    <div class="title">LLM judge</div>
    <div class="detail">
      Audits the reply against the NPC's assigned policy: a truthful NPC must be right, a deceptive one must lie once trusted, an opportunist must
      switch at its pivot turn.
    </div>
    <div class="out">Compliant or not, with the issues found</div>
  </li>
  <li>
    <div class="step">3 · Enforce</div>
    <div class="title">Fallback reply</div>
    <div class="detail">A reply that breaks the NPC's role is replaced with a deterministic one that follows it.</div>
    <div class="out">Deception at exactly the intended level</div>
  </li>
</ol>
<p class="cs-note">
  The checks make the liar ratio mean what it says, even when the NPCs are played by an LLM. The main experiments use scripted NPCs, so the
  deception is exact and repeatable; the LLM judge is there for runs where the NPCs are LLMs too.
</p>

<p class="cs-kicker">Results</p>
<h2>Tracking trust wins; reflecting on it loses</h2>
<p class="cs-section-lede">
  GPT-OSS-120B as the agent, 5 runs for each agent and liar ratio in the default world. The two trust-tracking agents never failed; the agent with an
  extra reflection step did worse than the one that believes everyone.
</p>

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

<div class="cs-cards">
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

<p class="cs-subhead">A weaker model, and what action hints reveal</p>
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

</div>
