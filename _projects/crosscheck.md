---
layout: page
title: "CrossCheck: Earnings Call Claim Verification"
description: "RAG system that verifies earnings-call claims against SEC filings."
img: assets/img/crosscheck.jpg
importance: 1
category: Machine Learning
cs_sections:
  - id: problem
    label: Problem
  - id: system
    label: System
  - id: decisions
    label: Design decisions
  - id: evaluation
    label: Evaluation
  - id: examples
    label: Verdicts up close
  - id: limits
    label: Limits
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

<dl class="cs-summary">
  <dt>My role</dt>
  <dd>A solo project, 2026: every stage, from EDGAR ingestion to the demo.</dd>
  <dt>Built</dt>
  <dd>
    Ingestion and chunking for filings and call transcripts; hybrid retrieval in Qdrant with period filters and reranking; a structured LLM
    judge; a 160-claim test set and its evaluation; a Streamlit demo; 87 tests.
  </dd>
  <dt>Result</dt>
  <dd>147 of 160 test claims labelled right (91.9%), and every claim the filing can't settle marked Unverifiable.</dd>
  <dt>Stack</dt>
  <dd class="cs-stack">
    <span>Python</span><span>Gemini</span><span>instructor + Pydantic</span><span>BGE-M3</span><span>BM25</span><span>Qdrant</span
    ><span>bge-reranker-v2-m3</span><span>Pinecone Inference</span><span>BeautifulSoup</span><span>Streamlit</span><span>pytest</span>
  </dd>
</dl>

<div class="cs-kpis">
  <div class="cs-kpi"><div class="value">91.9%</div><div class="label">labels right on 160 hand-checked test claims (147)</div></div>
  <div class="cs-kpi"><div class="value">193</div><div class="label">claims extracted from 20 earnings calls</div></div>
  <div class="cs-kpi"><div class="value">20</div><div class="label">company-quarters: Apple, Amazon, Alphabet, Meta, Nvidia, FY2025</div></div>
  <div class="cs-kpi"><div class="value">4,931</div><div class="label">chunks indexed from filings and call transcripts</div></div>
</div>

{% include cs/toc.liquid %}

<section class="cs-sec" id="problem">
<p class="cs-kicker">Problem</p>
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
</section>

<section class="cs-sec" id="system">
<p class="cs-kicker">System</p>
<h2>Index each filing once, then check claims one at a time</h2>

<div class="cs-arch">
  <div class="cs-lane-row">
    <div class="lane">Index · once per filing</div>
    <ol style="--n: 4">
      <li><div class="name">Fetch</div>10-Q and 10-K HTML from SEC EDGAR; call transcripts from the web.</li>
      <li>
        <div class="name">Chunk</div>Filings split at their Item headers, each table kept whole as Markdown; transcripts split by speaker turn.
      </li>
      <li><div class="name">Embed</div>BGE-M3 dense vectors, computed locally, plus BM25 sparse vectors.</li>
      <li class="store">
        <div class="name">Qdrant</div>Filings and transcripts in separate collections; every chunk tagged with company and fiscal period.
      </li>
    </ol>
  </div>
  <div class="cs-lane-row">
    <div class="lane">Check · per claim</div>
    <ol style="--n: 5">
      <li><div class="name">Extract</div>One Gemini call per transcript pulls out numeric claims about the quarter, with the speaker.</li>
      <li><div class="name">Prepare</div>Rules, no LLM: amounts rewritten to the filing's units; the claim's period picks the filings to search.</li>
      <li><div class="name">Retrieve</div>Dense and BM25 search in Qdrant, fused by reciprocal rank, filtered to the claim's company and period.</li>
      <li><div class="name">Rerank</div>bge-reranker-v2-m3 through Pinecone Inference, with a local cross-encoder as fallback.</li>
      <li>
        <div class="name">Judge</div>Gemini, structured output: reasoning, then label, confidence and the passage the decision rests on.
      </li>
    </ol>
  </div>
</div>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">What's indexed</div>
    <div class="cs-chart-sub">Chunks by source, FY2025: 15 10-Qs, 5 10-Ks and 20 call transcripts</div>
    {% include cs/segbar.liquid parts=cc.corpus aria="Chunks indexed: filing text 2,807, filing tables 1,251, call transcripts 873" %}
  </div>
  <dl class="cs-spec">
    <dt>Output</dt>
    <dd>A label per claim with the passages cited, in the Streamlit demo and in per-period reports.</dd>
    <dt>Judge</dt>
    <dd>Gemini 3.5 Flash-Lite, the same model throughout</dd>
    <dt>Vectors</dt>
    <dd>1,024-dimension BGE-M3 and BM25, in one Qdrant query</dd>
    <dt>Tests</dt>
    <dd>87, with pytest</dd>
  </dl>
</div>
</section>

<section class="cs-sec" id="decisions">
<p class="cs-kicker">Design decisions</p>
<h2>Six choices that make a call's numbers meet the filing's</h2>

<div class="cs-cards two">
  <div class="cs-card">
    <div class="title">Keep each table whole</div>
    A figure means nothing without its row and column headers. Each filing table becomes one Markdown chunk, with its footnotes, so the judge sees
    the line item, the period and the units together.
  </div>
  <div class="cs-card">
    <div class="title">Filter by period before searching</div>
    Every quarter's filing has the same line items with different numbers, so the closest passage in meaning is often from the wrong quarter. The
    search is filtered to the claim's own period; Q4 claims search the 10-K and the Q3 10-Q, four passages from each.
  </div>
  <div class="cs-card">
    <div class="title">Rewrite amounts by rule, not by model</div>
    "$124.3 billion" becomes "124,300 million", the filing's own units, so keyword search can match the figure. A regular expression does it: no
    extra model call, nothing to drift.
  </div>
  <div class="cs-card">
    <div class="title">Search by meaning and by keyword</div>
    Dense vectors find paraphrases of a line item; BM25 finds exact figures and names. Both run in one Qdrant query and are fused by reciprocal
    rank, then a cross-encoder reranks the short list.
  </div>
  <div class="cs-card">
    <div class="title">Cite by number, not by quote</div>
    The judge returns the number of the passage its label rests on, and the page shows that retrieved passage, so a citation can't be made up. Its
    schema puts the reasoning before the label, so the label follows the comparison.
  </div>
  <div class="cs-card">
    <div class="title">Expect the API to fail</div>
    The client falls back across three structured-output modes and waits out rate limits, so a run over the whole test set doesn't stop on the
    first error.
  </div>
</div>
</section>

<section class="cs-sec" id="evaluation">
<p class="cs-kicker">Evaluation</p>
<h2>Nine in ten labels right; the misses cluster in Q4</h2>
<p class="cs-section-lede">
  On a full end-to-end run over the 160 test claims, CrossCheck labels 147 correctly: 91.9%, with a 95% interval of 87–95% for a set this size.
  It catches every claim the filing can't settle; its misses are Consistent claims it doubts and two altered figures it accepts.
</p>

<h3 class="cs-subhead">The test set</h3>
<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">160 claims with known answers</div>
    <div class="cs-chart-sub">8 per company-quarter, each with the filing figure that settles it</div>
    {% include cs/segbar.liquid parts=cc.golden aria="Golden set: 80 Consistent, 40 Contradictory, 40 Unverifiable claims" %}
  </div>
  <div class="cs-card">
    <div class="title">How it was built</div>
    The pipeline did the legwork: it pulled candidate claims from each call and gave first-pass labels. From those I built the set and set the
    labels by hand. Consistent claims are real claims; Contradictory claims have one figure or statement altered, by script or by hand;
    Unverifiable claims are call statements the filing doesn't cover. Some claims the pipeline got wrong were kept on purpose, to show its
    failures.
  </div>
</div>

<h3 class="cs-subhead">Results</h3>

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
  <div class="cs-cards" style="grid-template-columns: 1fr; margin-top: 0">
    <div class="cs-card">
      <div class="title">Where the 13 misses come from</div>
      <ul>
        <li>Q4: 5 of the 6 claims wrongly called Unverifiable need the full year minus nine months, across two filings.</li>
        <li>The claim, not the judge: 2 Amazon claims lost "excluding foreign exchange" in extraction, so 12% met the filing's 13%.</li>
        <li>Arithmetic: an altered total whose parts were right got through; a $30B figure passed for $31.4B.</li>
      </ul>
    </div>
    <div class="cs-card">
      <div class="title">Confidence doesn't flag the mistakes</div>
      All 13 wrong labels came with a confidence of 0.9 or higher, and 120 of the 160 answers were at 1.0. The model's own confidence can't be used
      to route claims to a human.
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
    <div class="cs-chart-sub">40 claims each</div>
    {% include cs/bars.liquid rows=cc.by_quarter key="acc" name="name" %}
  </div>
</div>
<details class="cs-data">
  <summary>Show the numbers</summary>
  <table>
    <tr><th>Group</th><th>Labels right</th><th>Accuracy</th></tr>
    {% for r in cc.by_company %}<tr><td>{{ r.name }}</td><td>{{ r.correct }} of {{ r.n }}</td><td>{{ r.label }}</td></tr>{% endfor %}
    {% for r in cc.by_quarter %}<tr><td>{{ r.name }}</td><td>{{ r.correct }} of {{ r.n }}</td><td>{{ r.label }}</td></tr>{% endfor %}
  </table>
</details>

</section>

<section class="cs-sec" id="examples">
<p class="cs-kicker">Verdicts up close</p>
<h2>What the judge sees, and where it goes wrong</h2>

<h3 class="cs-subhead">Three verdicts from Apple's Q1 FY2025 call</h3>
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

<h3 class="cs-subhead">Three misses</h3>
<div class="cs-claims">
  <div class="cs-claim" style="--c: var(--cs-s2)">
    <div class="who">Amazon Q3 · expected Consistent</div>
    <blockquote>"Worldwide revenue for the third quarter of 2025 was $180.2 billion, representing a 12% increase year-over-year."</blockquote>
    <div class="evidence">
      On the call, the 12% was "excluding a 90 basis point favorable impact of foreign exchange"; extraction dropped that. Against the filing's
      reported 13%, the judge was right and the test label was wrong.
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

</section>

<section class="cs-sec" id="limits">
<p class="cs-kicker">Limits</p>
<h2>What the numbers don't show</h2>

<div class="cs-cards two">
  <div class="cs-card">
    <div class="title">Drafted with the pipeline's help</div>
    Candidates came from the pipeline and the labels were set by hand, which saves labeling work. A set drafted entirely without the pipeline
    would rule out any lean toward claims it already handles well.
  </div>
  <div class="cs-card">
    <div class="title">The contradictions are synthetic</div>
    Each Contradictory test claim changes a figure or statement in a real claim. Real misstatements are rarer and subtler, such as growth quoted on a
    different basis, like the Amazon example above.
  </div>
  <div class="cs-card">
    <div class="title">A small, uniform test</div>
    Five large tech companies, one fiscal year, 160 claims. Other sectors, smaller filers and other report formats are untested.
  </div>
  <div class="cs-card">
    <div class="title">Retrieval isn't measured yet</div>
    The current retrieval check looks for the reference figures in the judge's reasoning, and is loose enough to pass claims whose passages lack
    them. Gold evidence passages per claim would measure retrieval directly. One model, Gemini 3.5 Flash-Lite, served as the judge throughout.
  </div>
</div>
</section>

</div>
