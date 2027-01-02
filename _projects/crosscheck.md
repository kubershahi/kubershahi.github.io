---
layout: page
title: "CrossCheck: Earnings Call Claim Verification"
description: "RAG system that verifies earnings-call claims against SEC filings."
img: assets/img/crosscheck.jpg
importance: 1
category: Machine Learning
---

{% assign cc = site.data.case_studies.crosscheck %}

<div class="cs">

<p class="cs-lede">
  On an earnings call, executives describe the quarter in round numbers; the 10-Q or 10-K states the same results in audited tables. CrossCheck takes each
  numeric claim from a call, retrieves the passages of the same company's filing for the same quarter, and labels the claim Consistent,
  Contradictory or Unverifiable, citing the passages it used.
</p>

<div class="cs-links">
  <a href="https://github.com/kubershahi/crosscheck">Code and docs</a>
</div>

<p class="cs-role">
  A solo project, 2026. I built every stage: EDGAR and transcript ingestion, chunking, hybrid retrieval and reranking, the LLM judge, the golden
  test set and its evaluation, and a Streamlit demo.
</p>

<div class="cs-kpis">
  <div class="cs-kpi"><div class="value">91.9%</div><div class="label">labels right on a fresh run over 160 verified test claims (147)</div></div>
  <div class="cs-kpi"><div class="value">95.8%</div><div class="label">retrieval recall, Consistent and Contradictory claims (115 of 120)</div></div>
  <div class="cs-kpi"><div class="value">40 / 40</div><div class="label">claims the filing can't settle, marked Unverifiable</div></div>
  <div class="cs-kpi"><div class="value">20</div><div class="label">company-quarters: Apple, Amazon, Alphabet, Meta, Nvidia, FY2025</div></div>
  <div class="cs-kpi"><div class="value">4,931</div><div class="label">chunks indexed from filings and call transcripts</div></div>
</div>

<p class="cs-kicker">The problem</p>
<h2>Checking a call against the filing is a retrieval problem first</h2>

<div class="cs-cards">
  <div class="cs-card accent">
    <div class="title">Same numbers, different forms</div>
    The call says "$124.3 billion, up 4%"; the filing has 124,300 in a table in millions, and the 4% has to be computed from last year's column.
  </div>
  <div class="cs-card accent">
    <div class="title">Right company, right quarter</div>
    A claim can only be checked against its own period's filing. Q4 has no quarterly filing: the 10-K reports the full year, so Q4 figures are the
    year minus the first nine months.
  </div>
  <div class="cs-card accent">
    <div class="title">Not everything said is filed</div>
    Product launches and awards come up on calls but not in filings. Those claims should come back Unverifiable, not forced into a yes or no.
  </div>
</div>

<p class="cs-kicker">Approach</p>
<h2>Extract, retrieve by period, judge with citations</h2>

<ol class="cs-flow" style="--cs-steps: 4">
  <li>
    <div class="step">1 · Ingest</div>
    <div class="title">Filings and transcripts</div>
    <div class="detail">
      10-Q and 10-K HTML from SEC EDGAR, call transcripts from the web. Filings split at their Item headers, each table kept whole as one
      Markdown chunk; transcripts split by speaker turn.
    </div>
    <div class="out">4,931 chunks in Qdrant, tagged by company and period</div>
  </li>
  <li>
    <div class="step">2 · Extract</div>
    <div class="title">Claims from each call</div>
    <div class="detail">One Gemini call per transcript pulls out numeric claims about the current quarter, with the speaker.</div>
    <div class="out">193 claims from 20 calls</div>
  </li>
  <li>
    <div class="step">3 · Retrieve</div>
    <div class="title">Hybrid search, then rerank</div>
    <div class="detail">
      Filter to the claim's company and quarter; rewrite amounts to the filing's units ($124.3 billion → 124,300 million); fuse BGE-M3 dense and
      BM25 results by reciprocal rank; rerank with bge-reranker-v2-m3. Q4 claims search the 10-K and the Q3 10-Q, four passages from each.
    </div>
    <div class="out">A handful of filing passages per claim</div>
  </li>
  <li>
    <div class="step">4 · Judge</div>
    <div class="title">Structured NLI verdict</div>
    <div class="detail">
      Gemini returns a label, a confidence and its reasoning as structured output. Citations come from the retrieved passages, not from the
      model.
    </div>
    <div class="out">Consistent, Contradictory or Unverifiable, with sources</div>
  </li>
</ol>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">What's indexed</div>
    <div class="cs-chart-sub">Chunks by source, FY2025: 15 10-Qs, 5 10-Ks and 20 call transcripts</div>
    {% include cs/segbar.liquid parts=cc.corpus aria="Chunks indexed: filing text 2,807, filing tables 1,251, call transcripts 873" %}
  </div>
  <div class="cs-chart">
    <div class="cs-chart-title">A test set with known answers</div>
    <div class="cs-chart-sub">8 claims per company-quarter, 160 in all, each with the filing figure that settles it</div>
    {% include cs/segbar.liquid parts=cc.golden aria="Golden set: 80 Consistent, 40 Contradictory, 40 Unverifiable claims" %}
  </div>
</div>
<p class="cs-note">
  Consistent claims are real claims from the calls. Each Contradictory claim is a real claim with one financial figure altered. Unverifiable claims
  are call statements the filing doesn't cover, rewritten by an LLM. A draft claim entered the set only if a verification run of the pipeline gave it its intended label, and its filing reference was written from that run's evidence.
</p>

<p class="cs-kicker">Results</p>
<h2>Nine in ten labels right, and the misses are mostly judgment</h2>
<p class="cs-section-lede">
  On a fresh end-to-end run over the 160 verified claims, CrossCheck labels 147 correctly (91.9%) and retrieves the settling evidence for 115 of the
  120 Consistent and Contradictory claims (95.8%). Retrieval and the label are scored separately, so each failure can be traced to one or the other.
</p>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">Expected vs predicted label</div>
    <div class="cs-chart-sub">Counts; shading is the share of each row</div>
    <div class="cs-matrix" role="table" aria-label="Confusion matrix of expected against predicted labels">
      <div role="row" style="display: contents">
        <span class="head" role="columnheader">expected ↓ · predicted →</span>
        {%- for l in cc.labels -%}<span class="head" role="columnheader">{{ l }}</span>{%- endfor -%}
      </div>
      {%- for r in cc.matrix -%}
        {%- assign ri = forloop.index0 -%}
        <div role="row" style="display: contents">
          <span class="row-name" role="rowheader">{{ r.name }}</span>
          {%- for c in r.cells -%}
            {%- assign v = c | times: 1.0 | divided_by: r.n | round: 3 -%}
            {%- assign pct = c | times: 100.0 | divided_by: r.n | round -%}
            <span class="cell{% if forloop.index0 == ri %} diag{% endif %}" role="cell" style="--v: {{ v }}"
              ><span class="n">{{ c }}</span><span class="pct">{{ pct }}%</span></span
            >
          {%- endfor -%}
        </div>
      {%- endfor -%}
    </div>
    <p class="cs-matrix-axis">Every Unverifiable claim was caught. The errors are Consistent claims called Contradictory (5) or Unverifiable (6), and two altered figures that slipped through.</p>
  </div>
  <div class="cs-chart">
    <div class="cs-chart-title">Where the Consistent and Contradictory claims land</div>
    <div class="cs-chart-sub">Retrieval hit × right label, 120 claims</div>
    {% include cs/segbar.liquid parts=cc.buckets aria="Of 120 claims: both right 104, evidence found but label wrong 11, label right without a retrieval hit 3, both wrong 2" %}
    <div class="cs-card" style="margin-top: 1.2rem">
      <div class="title">Most errors are in the judgment, not the search</div>
      In 11 of the 13 wrong labels on these claims, the passage with the answer had been retrieved; the judge misread it.
    </div>
  </div>
</div>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">Label accuracy by company</div>
    <div class="cs-chart-sub">32 claims each</div>
    {% include cs/bars.liquid rows=cc.by_company key="acc" name="name" %}
  </div>
  <div class="cs-chart">
    <div class="cs-chart-title">Label accuracy by quarter</div>
    <div class="cs-chart-sub">40 claims each. Q4 also has the lowest retrieval recall, 26 of 30.</div>
    {% include cs/bars.liquid rows=cc.by_quarter key="acc" name="name" %}
  </div>
</div>
<details class="cs-data">
  <summary>Show the numbers</summary>
  <table>
    <tr><th>Group</th><th>Labels right</th><th>Accuracy</th><th>Retrieval (C/X)</th></tr>
    {% for r in cc.by_company %}<tr><td>{{ r.name }}</td><td>{{ r.correct }} of {{ r.n }}</td><td>{{ r.label }}</td><td>{{ r.tip | split: "retrieval " | last }}</td></tr>{% endfor %}
    {% for r in cc.by_quarter %}<tr><td>{{ r.name }}</td><td>{{ r.correct }} of {{ r.n }}</td><td>{{ r.label }}</td><td>{{ r.tip | split: "retrieval " | last }}</td></tr>{% endfor %}
  </table>
</details>

<div class="cs-cards">
  <div class="cs-card">
    <div class="title">Score retrieval and the label apart</div>
    An early retrieval check required every number in the reference, including section names like "Item 2", and reported 40.8% recall while the labels
    were already about 92% right. The gap was the scorer, not the retriever. A hit now means more than half of the reference figures and claim
    keywords appear in the judge's reasoning.
  </div>
  <div class="cs-card">
    <div class="title">Confidence doesn't flag the mistakes</div>
    All 13 wrong labels came with a confidence of 0.9 or higher, and 120 of the 160 answers were at 1.0. The model's own confidence can't be used
    to route claims to a human.
  </div>
  <div class="cs-card">
    <div class="title">Q4 is the hard quarter</div>
    Q4 figures must be derived from two filings, and Q4 has the lowest recall. Q2 has the most wrong labels, six, all with the evidence retrieved.
  </div>
</div>

<p class="cs-subhead">Three verdicts from Apple's Q1 FY2025 call</p>
<div class="cs-claims">
  <div class="cs-claim" style="--c: var(--cs-accent)">
    <div class="who">Tim Cook, CEO</div>
    <blockquote>"Apple reported revenue of $124.3 billion for the December quarter, up 4% from a year ago."</blockquote>
    <div class="evidence">10-Q, statement of operations: total net sales $124,300M against $119,575M a year earlier, up 3.95%.</div>
    <div class="verdict"><span class="label">Consistent</span><span class="expected">· confidence 1.0 · right</span></div>
  </div>
  <div class="cs-claim" style="--c: var(--cs-s2)">
    <div class="who">Test claim, one figure altered</div>
    <blockquote>"Diluted earnings per share set an all-time record of $2.69, representing a 10% increase year over year."</blockquote>
    <div class="evidence">10-Q: diluted EPS $2.40 against $2.18. The 10% growth holds; the $2.69 doesn't.</div>
    <div class="verdict"><span class="label">Contradictory</span><span class="expected">· right</span></div>
  </div>
  <div class="cs-claim" style="--c: var(--cs-s3)">
    <div class="who">Test claim, not in the filing</div>
    <blockquote>"Today, Apple TV+ productions have earned more than 2,500 nominations and 538 wins."</blockquote>
    <div class="evidence">The retrieved passages are financial statements; none mention awards.</div>
    <div class="verdict"><span class="label">Unverifiable</span><span class="expected">· right</span></div>
  </div>
</div>

<p class="cs-subhead">Three misses</p>
<div class="cs-claims">
  <div class="cs-claim" style="--c: var(--cs-s2)">
    <div class="who">Amazon Q3 · expected Consistent</div>
    <blockquote>"Worldwide revenue for the third quarter of 2025 was $180.2 billion, representing a 12% increase year-over-year."</blockquote>
    <div class="evidence">
      The filing gives $180,169M and 13% growth. The test set accepted the call's 12%; the judge held to the filing's 13%. A judgment call more than
      an error.
    </div>
    <div class="verdict"><span class="label">Contradictory</span><span class="expected">· confidence 1.0</span></div>
  </div>
  <div class="cs-claim" style="--c: var(--cs-accent)">
    <div class="who">Apple Q2 · expected Contradictory</div>
    <blockquote>"During the quarter, Apple returned $40 billion to shareholders, including $3.8 billion in dividends and equivalents and $25 billion through open market repurchases of 108 million shares."</blockquote>
    <div class="evidence">
      Both parts match the filing ($3,794M and $25,232M), but they add up to about $29 billion, not $40 billion. The judge checked the parts and
      missed the total.
    </div>
    <div class="verdict"><span class="label">Consistent</span><span class="expected">· confidence 0.95</span></div>
  </div>
  <div class="cs-claim" style="--c: var(--cs-s3)">
    <div class="who">Meta Q4 · expected Consistent</div>
    <blockquote>"Q4 total family of apps revenue was $58.9 billion, up 25% year over year."</blockquote>
    <div class="evidence">
      Q4 must be computed: full-year segment revenue from the 10-K minus nine months from the Q3 10-Q. Retrieval found the nine-month figure but not
      the full-year line.
    </div>
    <div class="verdict"><span class="label">Unverifiable</span><span class="expected">· confidence 1.0</span></div>
  </div>
</div>

<p class="cs-kicker">Limits</p>
<h2>What the numbers don't show</h2>

<div class="cs-cards">
  <div class="cs-card">
    <div class="title">The test set was filtered by the pipeline</div>
    A claim was kept only if the pipeline's own verification run labeled it as intended, so 91.9% measures how reliably a fresh run repeats
    verified answers, not accuracy on unseen claims. A test set labeled independently of the pipeline is the next step.
  </div>
  <div class="cs-card">
    <div class="title">The contradictions are synthetic</div>
    Each Contradictory test claim changes one figure in a real claim. Real misstatements are rarer and subtler, such as growth quoted on a
    different basis, like the Amazon example above.
  </div>
  <div class="cs-card">
    <div class="title">A small, uniform test</div>
    Five large tech companies, one fiscal year, 160 claims. Other sectors, smaller filers and other report formats are untested.
  </div>
  <div class="cs-card">
    <div class="title">Recall is read from the reasoning</div>
    A retrieval hit is judged from the figures the judge quotes, so recall depends on the reasoning citing its evidence. One model, Gemini 3.5
    Flash-Lite, served as the judge throughout.
  </div>
</div>

</div>
