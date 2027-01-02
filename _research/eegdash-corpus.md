---
layout: page
title: EEG Foundation Models
description: "Training-ready EEG corpora and the tooling to pretrain foundation models on them."
img: assets/img/eegdash-corpus.jpg
importance: 1
category: Machine Learning
cs_sections:
  - id: question
    label: Question
  - id: method
    label: Method
  - id: data
    label: Data
  - id: results
    label: Results
  - id: limits
    label: Limits
  - id: beyond-the-paper
    label: Since the paper
---

{% assign d = site.data.case_studies.eegdash_corpus %}

<div class="cs">

<p class="cs-lede">
  EEG foundation models are pretrained on tens of thousands of hours of recordings. Most of those hours sit in clinical archives under registration
  or data-use terms, and the public rest is scattered across archives with different formats and licences. At SCCN I build the data and pretraining
  infrastructure for these models on <a href="https://eegdash.org/">EEGDash</a> and <a href="https://braindecode.org/stable/index.html">braindecode</a>:
  training-ready corpora that can be selected by name, and the tooling to pretrain on them.
</p>

<div class="cs-paper">
<p class="cs-kicker">First work</p>
<h2>EEGDash REVE Corpus</h2>
<p class="cs-section-lede">
  The public part of REVE's pretraining data as one training-ready store of 78 datasets, with REVE pretrained from scratch on it. Published at
  MLESP @ IEEE BIBM 2026; the releases since then and the work ahead are <a href="#beyond-the-paper">at the end of the page</a>.
</p>

</div>

<div class="cs-links">
  <a href="https://arxiv.org/abs/2611.06356">Paper (arXiv)</a>
  <a href="https://video.computer.org/BIBM26/6hdzljWzJDUEAfOeem0DkV-S02215-shahi.mp4">Talk at MLESP @ IEEE BIBM 2026</a>
  <a href="https://eegdash.org/corpus/">Corpus page</a>
  <a href="https://eegdash.org/corpus/reve_full_v0.html">REVE full corpus</a>
  <a href="https://github.com/eegdash/eegdash-corpus">Code</a>
</div>

<dl class="cs-summary">
  <dt>Question</dt>
  <dd>
    Can the public part of REVE's pretraining data, under a quarter of its hours, become one training-ready store, each dataset with its licence,
    that still pretrains a competitive model?
  </dd>
  <dt>Method</dt>
  <dd>
    Convert 78 public datasets once with REVE's own preprocessing; pretrain REVE-Base from scratch on the store; score it against the released
    weights on seven OpenEEGBench tasks.
  </dd>
  <dt>Finding</dt>
  <dd>
    Frozen encoder: 0.317 against 0.333 released, and seizure detection accounts for more than the whole gap. Fine-tuned: 0.280 against 0.325,
    mostly one task and the scoring pipeline.
  </dd>
  <dt>My part</dt>
  <dd>First author, with Bruno Aristimunha and Arnaud Delorme. I built the conversion pipeline and the store, and validated it by pretraining.</dd>
</dl>

<div class="cs-kpis">
  <div class="cs-kpi"><div class="value">78</div><div class="label">public datasets: 56 OpenNeuro, 22 NEMAR</div></div>
  <div class="cs-kpi"><div class="value">13,854</div><div class="label">hours of EEG at 200 Hz</div></div>
  <div class="cs-kpi"><div class="value">7,268</div><div class="label">subjects in 39,096 sessions</div></div>
  <div class="cs-kpi"><div class="value">6.16<span class="unit">B</span></div><div class="label">tokens per epoch, 4.97 M ten-second samples</div></div>
  <div class="cs-kpi"><div class="value">3.75<span class="unit">TB</span></div><div class="label">in 758 Zarr buckets, each with its licence</div></div>
</div>

{% include cs/toc.liquid %}

<section class="cs-sec" id="question">
<p class="cs-kicker">Question</p>
<h2>Public EEG isn't training-ready</h2>

<div class="cs-cards">
  <div class="cs-card accent">
    <div class="figure">&gt; 80%</div>
    <div class="title">of REVE's hours are under access terms</div>
    Four clinical archives, released under registration or data-use agreements, hold about 50,000 of the 61,415 hours REVE was trained on.
  </div>
  <div class="cs-card accent">
    <div class="figure">5</div>
    <div class="title">ways public archives differ</div>
    Access paths, file formats, channel names, sampling rates and montages. Every recording has to be fetched, read, resampled, filtered, segmented
    and licence-checked before training.
  </div>
  <div class="cs-card accent">
    <div class="figure">106–521</div>
    <div class="title">datasets pooled, no processed data</div>
    Recent models release code and weights but not the data they trained on. REVE ships a processed copy, but auditing that conversion or a
    dataset's terms still needs the raw archives.
  </div>
</div>

<p class="cs-section-lede">
  <strong>The test:</strong> pretrain REVE-Base from scratch on the converted store and score it against the released REVE-Base on the same benchmark. A faithful,
  usable corpus should land close, with under a quarter of the hours.
</p>
</section>

<section class="cs-sec" id="method">
<p class="cs-kicker">Method</p>
<h2>From archive to training batch, by name</h2>
<p class="cs-section-lede">Every recording is converted once with REVE's own recipe, nothing added, and lands in a bucket that carries its dataset's licence.</p>

<ol class="cs-flow" style="--cs-steps: 4">
  <li>
    <div class="step">1 · Resolve</div>
    <div class="title">78 datasets by name</div>
    <div class="detail">REVE's public datasets resolved to deposits in the EEGDash catalogue. 12 are left out for their terms: clinical archives behind data-use agreements, no-derivatives licences, or no stated licence.</div>
    <div class="out">Raw files, each checked against its SHA-256</div>
  </li>
  <li>
    <div class="step">2 · Convert</div>
    <div class="title">REVE's recipe, nothing added</div>
    <div class="detail">
      <ul>
        <li>EEG channels with known positions</li>
        <li>band-pass 0.5–99.5 Hz</li>
        <li>resample to 200 Hz</li>
        <li>float32 µV, per-session mean and SD</li>
      </ul>
    </div>
    <div class="out">10-s samples of 2,000 time points</div>
  </li>
  <li>
    <div class="step">3 · Store</div>
    <div class="title">758 Zarr buckets</div>
    <div class="detail">Each bucket holds one dataset and one channel set; large datasets span several. Licence and electrode positions travel with it; every file has a SHA-256.</div>
    <div class="out">3.75 TB, served by EEGDash</div>
  </li>
  <li>
    <div class="step">4 · Train</div>
    <div class="title">Pick datasets, pretrain</div>
    <div class="detail">Select or exclude datasets by id. A patched Zarr loader lets REVE's own trainer read the store directly.</div>
    <div class="out">REVE-Base on 16 GPUs in 28 h 42 min</div>
  </li>
</ol>

<div class="cs-cols">
  <div>
    <div class="cs-chart-title">Fetch the raw recordings by name</div>
    <div class="cs-chart-sub">EEGDash development version, installed from GitHub</div>

{% highlight python %}
from eegdash import EEGDashCorpus

corpus = EEGDashCorpus(
    "eegdash-corpus-reve-v0",
    cache_dir="eegdash-cache",
)
corpus.download()
corpus.verify(level="hash")
{% endhighlight %}

  </div>
  <div>
    <div class="cs-chart-title">Read a training sample from the store</div>
    <div class="cs-chart-sub">One bucket: one dataset, one channel set</div>

{% highlight python %}
import zarr

root = zarr.open(
    "eegdash-corpus-reve-v0.zarr", mode="r"
)
b = root["0"]
b.attrs["dataset"], b.attrs["licence"]
# one 10-s sample: (2000, channels), µV
x = b["data"][0]
{% endhighlight %}

  </div>
</div>

<h3 class="cs-subhead">Experimental setup</h3>
<dl class="cs-spec">
  <dt>Model</dt>
  <dd>REVE-Base, 69 M parameters, pretrained from scratch</dd>
  <dt>Data</dt>
  <dd>eegdash-corpus-reve-v0: 78 datasets, 13,854 hours</dd>
  <dt>Training</dt>
  <dd>Seed 1, 17 epochs, 16 V100 GPUs, 28 h 42 min</dd>
  <dt>Baseline</dt>
  <dd>The released REVE-Base weights</dd>
  <dt>Benchmark</dt>
  <dd>Seven public OpenEEGBench tasks, scored two ways: a linear probe on the frozen encoder, and full fine-tuning</dd>
  <dt>Metric</dt>
  <dd>Chance-adjusted balanced accuracy, where 0 is chance; each score the mean of three scoring seeds</dd>
</dl>
</section>

<section class="cs-sec" id="data">
<p class="cs-kicker">Data</p>
<h2>Mostly memory and cognition, mostly CC0</h2>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">Hours by paradigm</div>
    <div class="cs-chart-sub">One study, PEERS, holds {{ d.largest.share }}% of all hours.</div>
    {% include cs/bars.liquid rows=d.paradigms key="hours" name="name" %}
    <details class="cs-data">
      <summary>Show the numbers</summary>
      <table>
        <tr><th>Paradigm</th><th>Datasets</th><th>Hours</th><th>Share</th></tr>
        {% for r in d.paradigms %}<tr><td>{{ r.name }}</td><td>{{ r.datasets }}</td><td>{{ r.label }}</td><td>{{ r.share }}%</td></tr>{% endfor %}
      </table>
    </details>
  </div>
  <div class="cs-chart">
    <div class="cs-chart-title">Hours by licence</div>
    <div class="cs-chart-sub">Each dataset keeps its own licence; the number of datasets is in brackets.</div>
    {% include cs/segbar.liquid parts=d.licences aria="Hours by licence: CC0 79.8%, CC-BY-SA 15.8%, CC-BY 3.0%, GPL-3.0 and CC-BY-NC 1.3%" %}
    <details class="cs-data">
      <summary>Show the numbers</summary>
      <table>
        <tr><th>Licence</th><th>Datasets</th><th>Hours</th><th>Share</th></tr>
        {% for r in d.licences %}<tr><td>{{ r.name }}</td><td>{{ r.datasets }}</td><td>{{ r.label }}</td><td>{{ r.share }}%</td></tr>{% endfor %}
      </table>
    </details>
    <div class="cs-card" style="margin-top: 1.2rem">
      <div class="title">What the mix means for training</div>
      <ul>
        <li>Using the whole store means attribution for the 26 non-CC0 datasets (the corpus asks users to cite all 78), share-alike for 12, GPL-3.0 terms for one and non-commercial use for one.</li>
        <li>
          Memory and cognition is {{ d.paradigms[0].share }}% of the hours, with one seizure dataset and no sleep or intracranial recordings. Seizure detection
          is also where the frozen encoder trails most (below).
        </li>
      </ul>
    </div>
  </div>
</div>

</section>

<section class="cs-sec" id="results">
<p class="cs-kicker">Results</p>
<h2>Does it pretrain a foundation model?</h2>
<p class="cs-section-lede">
  Close on the frozen encoder, further apart once fine-tuned, and in both cases most of the gap sits in one task. Setup as above; scores are
  chance-adjusted balanced accuracy, where 0 is chance.
</p>

<div class="cs-cards two">
  <div class="cs-card accent">
    <div class="title">Frozen encoder (linear probe)</div>
    <div class="figure">0.317 <span class="cs-note">vs 0.333 released</span></div>
    <ul>
      <li>The paper's two runs on the earlier 77-dataset release: 0.331</li>
      <li>Untrained encoder: 0.200 (paper)</li>
    </ul>
  </div>
  <div class="cs-card accent">
    <div class="title">Fine-tuned</div>
    <div class="figure">0.280 <span class="cs-note">vs 0.325 released</span></div>
    <ul>
      <li>The paper's two runs on the earlier release: 0.273</li>
      <li>Released weights rerun through this scoring pipeline: 0.301 (paper)</li>
    </ul>
  </div>
</div>

<div class="cs-legend">
  <span class="key"><span class="dotkey" style="--c: var(--cs-ref)"></span>released REVE-Base</span>
  <span class="key"><span class="dotkey" style="--c: var(--cs-accent)"></span>pretrained on the corpus</span>
  <span class="key">labels: difference, on the mean and where it is 0.05 or more</span>
</div>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">Frozen encoder, per task</div>
    {% include cs/dumbbell.liquid rows=d.probe ref="released" main="corpus" ref_name="released" main_name="corpus" max=0.75 ticks=3 %}
  </div>
  <div class="cs-chart">
    <div class="cs-chart-title">Fine-tuned, per task</div>
    {% include cs/dumbbell.liquid rows=d.finetune ref="released" main="corpus" ref_name="released" main_name="corpus" max=0.75 ticks=3 %}
  </div>
</div>

<details class="cs-data">
  <summary>Show the numbers</summary>
  <table>
    <tr><th>Task</th><th>Paradigm</th><th>Probe, released</th><th>Probe, corpus</th><th>Fine-tuned, released</th><th>Fine-tuned, corpus</th></tr>
    {% for r in d.probe %}{% assign f = d.finetune[forloop.index0] %}<tr><td>{{ r.task }}</td><td>{{ r.paradigm }}</td><td>{{ r.released }}</td><td>{{ r.corpus }}</td><td>{{ f.released }}</td><td>{{ f.corpus }}</td></tr>{% endfor %}
  </table>
  <p class="cs-note">
    Released scores are the OpenEEGBench leaderboard's; CHB-MIT, which the leaderboard doesn't score, is the released weights run through the same
    scoring. Each cell is the mean of three scoring seeds.
  </p>
</details>

<div class="cs-cards">
  <div class="cs-card">
    <div class="title">Frozen, the gap is one task</div>
    The corpus-trained encoder scores higher on 4 of 7 tasks, three of them by 0.011–0.014. Seizure detection (CHB-MIT) accounts for more than the
    whole 0.016 mean gap: without it, the corpus encoder averages 0.310 against 0.300. CHB-MIT also varies most between runs (SD 0.18–0.28 in the paper).
  </div>
  <div class="cs-card">
    <div class="title">Fine-tuned, mostly one task and the pipeline</div>
    On mental arithmetic (Zyma) the corpus-trained model scores 0.127 against the released model's published 0.323, which is 0.028 of the 0.045
    mean gap. But the released weights themselves score 0.168 ± 0.094 on Zyma in this scoring pipeline (paper, Fig. 6), so most of that difference
    is the pipeline, not the corpus.
  </div>
  <div class="cs-card">
    <div class="title">Read with care</div>
    One seed, and the run differs from the paper's in more than its data: optimiser betas (0.9, 0.95), two later masking fixes (patches 11 and 12),
    and torch 2.10 instead of 2.5.1. So 0.317 against the paper's 0.331 is not a clean release-to-release comparison. In the paper, the released
    weights rerun through the same fine-tuning scored 0.301, not the published 0.325.
  </div>
</div>

</section>

<section class="cs-sec" id="limits">
<p class="cs-kicker">Limits</p>
<h2>What this release does and doesn't show</h2>

<div class="cs-cards">
  <div class="cs-card">
    <div class="title">One recipe, one model</div>
    Other models may need different filtering, referencing, normalisation or windowing.
  </div>
  <div class="cs-card">
    <div class="title">One seed</div>
    One seed on this release, two in the paper: a range, not a distribution, so no claim of statistical equivalence.
  </div>
  <div class="cs-card">
    <div class="title">A narrow paradigm mix</div>
    {{ d.paradigms[0].share }}% memory and cognition, one seizure dataset, and no sleep or intracranial EEG.
  </div>
</div>

</section>

<section class="cs-sec" id="beyond-the-paper">
<p class="cs-kicker">Since the paper</p>
<h2>The paper was the first step</h2>
<p class="cs-section-lede">Three corpus releases so far. The results above use the second; the third adds the gated datasets.</p>

<ol class="cs-flow" style="--cs-steps: 3">
  <li>
    <div class="step">Published · the paper</div>
    <div class="title">eegdash-corpus-v0</div>
    <div class="detail">77 datasets and 14,075 hours of REVE's public pretraining data, with REVE pretrained from scratch on it.</div>
    <div class="out">MLESP @ IEEE BIBM 2026</div>
  </li>
  <li>
    <div class="step">Released · scored on this page</div>
    <div class="title">eegdash-corpus-reve-v0</div>
    <div class="detail">The same 77 reconverted with EEGDash's converter, with Zhou2016 and stronger data deduplication checks, replacing eegdash-corpus-v0.</div>
    <div class="out">78 datasets, 13,854 hours · <a href="https://eegdash.org/corpus/reve_v0.html">More Details</a></div>
  </li>
  <li>
    <div class="step">Released</div>
    <div class="title">REVE full corpus v0</div>
    <div class="detail">Adds 11 gated datasets to the 78 public ones, for pretraining with EEGDash.</div>
    <div class="out">89 datasets · <a href="https://eegdash.org/corpus/reve_full_v0.html">More Details</a></div>
  </li>
</ol>

<h3 class="cs-subhead">Future work</h3>

<div class="cs-roadmap">
  <div class="cs-lane">
    <div class="cs-lane-label"><i class="fa-solid fa-database" aria-hidden="true"></i> Data</div>
    <div class="cs-lane-items">
      <div class="cs-plan">
        <i class="fa-solid fa-brain" aria-hidden="true"></i>
        <div class="title">A BCI corpus</div>
        Brain-computer interface (BCI) datasets, collated into a training-ready corpus.
      </div>
      <div class="cs-plan">
        <i class="fa-solid fa-globe" aria-hidden="true"></i>
        <div class="title">An open-EEG corpus</div>
        The largest public corpus for training EEG foundation models.
      </div>
      <div class="cs-plan">
        <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
        <div class="title">A multimodal corpus</div>
        Other brain recordings alongside EEG, for pretraining multimodal brain models.
        <div class="cs-chips" aria-label="Modalities: EEG, MEG, intracranial EEG, fMRI, fNIRS">
          <span class="on">EEG</span><span>MEG</span><span>iEEG</span><span>fMRI</span><span>fNIRS</span>
        </div>
      </div>
    </div>
  </div>
  <div class="cs-lane">
    <div class="cs-lane-label"><i class="fa-solid fa-cubes" aria-hidden="true"></i> Models</div>
    <div class="cs-lane-items">
      <div class="cs-plan">
        <i class="fa-solid fa-gears" aria-hidden="true"></i>
        <div class="title">Pretraining in EEGDash and braindecode</div>
        Full support from corpus to trained model, without a patched copy of one model's trainer.
        <div class="cs-chips"><span>EEGDash</span><span>braindecode</span></div>
      </div>
      <div class="cs-plan">
        <i class="fa-solid fa-flask" aria-hidden="true"></i>
        <div class="title">Better recipes</div>
        Experiments for performance gains beyond REVE's recipe.
        <div class="cs-chips"><span>normalisation</span><span>masking</span><span>architecture</span></div>
      </div>
    </div>
  </div>
</div>
</section>

</div>
