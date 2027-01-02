---
layout: page
title: Uncertainty Quantification for Medical Image Registration
description: "Estimating where medical image registration goes wrong."
img: assets/img/uncertainty-quantification.jpg
importance: 2
category: Machine Learning
cs_sections:
  - id: question
    label: Question
  - id: method
    label: Method
  - id: results
    label: Results
  - id: limits
    label: Limits
  - id: next
    label: Next
---

{% assign uq = site.data.case_studies.uq %}

<div class="cs">

<p class="cs-lede">
  Registration models line up two brain scans, but they don't say where the alignment is wrong, and real scans have no ground truth to check
  against. I made the error measurable with known synthetic deformations, then trained a 3D U-Net to predict a registration foundation model's
  per-voxel error from what is available at inference time.
</p>

<div class="cs-links">
  <a href="https://github.com/kubershahi/uncertainty-quantification">Code and docs</a>
  <a href="https://github.com/kubershahi/uncertainty-quantification/blob/main/reports/Uncertainty_Quantification.pdf">Report (PDF)</a>
</div>

<dl class="cs-summary">
  <dt>Question</dt>
  <dd>Can a network predict, voxel by voxel, how wrong a registration foundation model is, from what is available at inference time?</dd>
  <dt>Method</dt>
  <dd>
    Apply known deformations to brain MRIs, register them back with UniGradICON so the true error is known, and train a 3D U-Net to predict that
    error from the scans and the predicted displacement.
  </dd>
  <dt>Finding</dt>
  <dd>
    On 147 held-out volumes, predicted and true error maps correlate at r = 0.874, with a mean absolute error of 0.338 voxels. The predictions
    find the right regions but are smoother.
  </dd>
  <dt>My part</dt>
  <dd>
    Ongoing research with <a href="https://cseweb.ucsd.edu/~mniethammer/">UCSD's Biomedical Image Analysis Group</a>, started during my MS. I
    built the pipeline end to end: data generation, registration, training and evaluation.
  </dd>
</dl>

<div class="cs-kpis">
  <div class="cs-kpi"><div class="value">1,113</div><div class="label">subjects' T1-weighted brain MRIs (HCP)</div></div>
  <div class="cs-kpi"><div class="value">5</div><div class="label">deformation classes, from none to affine + elastic</div></div>
  <div class="cs-kpi"><div class="value">0.874</div><div class="label">Pearson r, predicted vs true error map</div></div>
  <div class="cs-kpi"><div class="value">0.338</div><div class="label">voxels mean absolute error</div></div>
  <div class="cs-kpi"><div class="value">147</div><div class="label">test volumes, held out from the U-Net</div></div>
</div>

{% include cs/toc.liquid %}

<section class="cs-sec" id="question">
<p class="cs-kicker">Question</p>
<h2>A registration has no error bar</h2>

<div class="cs-cards">
  <div class="cs-card accent">
    <div class="title">One answer, no confidence</div>
    Foundation models such as <a href="https://github.com/uncbiag/uniGradICON">UniGradICON</a> register new scans without retraining, but return a
    single deformation with no sign of where it is unreliable.
  </div>
  <div class="cs-card accent">
    <div class="title">No ground truth on real scans</div>
    For two real scans, the true deformation is unknown, so the error of a registration can't be measured voxel by voxel.
  </div>
  <div class="cs-card accent">
    <div class="title">So: make the error measurable</div>
    Apply a known deformation, register it back, and the true error of every voxel is known. That gives a target to learn from and to check
    uncertainty estimates against.
  </div>
</div>

<p class="cs-section-lede">
  <strong>The test:</strong> on subjects the U-Net never saw, does its predicted error map match the true one, both in how much error there is
  and in where it sits?
</p>
</section>

<section class="cs-sec" id="method">
<p class="cs-kicker">Method</p>
<h2>Synthesize, register, learn the error</h2>

<ol class="cs-flow" style="--cs-steps: 3">
  <li>
    <div class="step">1 · Synthesize</div>
    <div class="title">Known deformations</div>
    <div class="detail">
      HCP Young Adult T1w scans. TorchIO applies one of five deformation classes per subject; SimpleITK inverts it numerically.
    </div>
    <div class="out">Ground-truth displacement u<sub>gt</sub></div>
  </li>
  <li>
    <div class="step">2 · Register</div>
    <div class="title">UniGradICON, one forward pass</div>
    <div class="detail">Aligns each warped scan back to its source, without instance optimization, predicting u<sub>pred</sub>.</div>
    <div class="out">True error map ‖u<sub>gt</sub> − u<sub>pred</sub>‖ per voxel</div>
  </li>
  <li>
    <div class="step">3 · Learn</div>
    <div class="title">3D U-Net error regression</div>
    <div class="detail">Predicts the error map from inputs that exist at inference time, trained on masked MAE inside the brain mask.</div>
    <div class="out">Predicted error map, from one registration</div>
  </li>
</ol>

<div class="cs-io">
  <div>
    <div class="label">Inputs (5 channels)</div>
    <div class="chips">
      <span class="chip">source scan</span>
      <span class="chip">warped scan</span>
      <span class="chip">u<sub>pred</sub> x</span>
      <span class="chip">u<sub>pred</sub> y</span>
      <span class="chip">u<sub>pred</sub> z</span>
    </div>
  </div>
  <span class="arrow" aria-hidden="true"></span>
  <div class="box">
    <div class="title">3D U-Net</div>
    <div class="detail">Encoder–decoder with 4 poolings, GroupNorm, 16 base channels</div>
  </div>
  <span class="arrow" aria-hidden="true"></span>
  <div class="box">
    <div class="title">Error map</div>
    <div class="detail">One value per voxel, in voxels; loss and metrics inside the brain mask</div>
  </div>
</div>

<h3 class="cs-subhead">Experimental setup</h3>
<dl class="cs-spec">
  <dt>Data</dt>
  <dd>HCP Young Adult T1-weighted brain MRIs, 1,113 subjects, one synthetic pair each</dd>
  <dt>Deformations</dt>
  <dd>Five classes, from none to affine + elastic, applied with TorchIO and inverted with SimpleITK</dd>
  <dt>Registration</dt>
  <dd>UniGradICON, one forward pass, no instance optimization</dd>
  <dt>Target</dt>
  <dd>The true error per voxel, ‖u<sub>gt</sub> − u<sub>pred</sub>‖, in voxels</dd>
  <dt>Loss</dt>
  <dd>Mean absolute error inside the brain mask</dd>
  <dt>Metrics</dt>
  <dd>Pearson r, MAE and RMSE between predicted and true error maps, per volume inside the brain mask, averaged over the test set</dd>
</dl>

<div class="cs-chart" style="max-width: 32rem">
  <div class="cs-chart-title">Subjects per split</div>
  <div class="cs-chart-sub">One synthetic pair per subject, with the same deformation-class mix in every split</div>
  <div class="cs-seg" role="img" aria-label="Train 857, validation 109, test 147 subjects">
    {%- for s in uq.split -%}
      {%- assign w = s.n | divided_by: 1113.0 | round: 4 -%}
      <span class="part{% if forloop.index == 3 %} on-yellow{% endif %}" style="--w: {{ w }}; --c: var({% if forloop.index == 1 %}--cs-accent{% elsif forloop.index == 2 %}--cs-s2{% else %}--cs-s4{% endif %})" tabindex="0" data-tip="{{ s.name }}: {{ s.n }} subjects">{{ s.n }}</span>
    {%- endfor -%}
  </div>
  <div class="cs-legend">
    <span class="key"><span class="swatch" style="--c: var(--cs-accent)"></span>train</span>
    <span class="key"><span class="swatch" style="--c: var(--cs-s2)"></span>validation</span>
    <span class="key"><span class="swatch" style="--c: var(--cs-s4)"></span>test</span>
  </div>
</div>

<div class="cs-chart">
  <div class="cs-chart-title">Training</div>
  <div class="cs-chart-sub">
    PyTorch and CUDA, tracked in Weights &amp; Biases, trained on the National Research Platform's Kubernetes cluster. The checkpoint kept is the
    last one that improved validation MAE by at least 0.005, the early-stopping margin.
  </div>
  <div class="cs-svg-wrap">{% include cs/uq-curve.liquid %}</div>
</div>

</section>

<section class="cs-sec" id="results">
<p class="cs-kicker">Results</p>
<h2>It predicts how much went wrong, and roughly where</h2>
<p class="cs-section-lede">
  On the 147 test volumes, the predicted error map correlates with the true one at r = 0.874, with a mean absolute error of 0.338 voxels (RMSE 0.485),
  averaged per volume inside the brain mask.
</p>

<div class="cs-strip">
  {%- for e in uq.examples -%}
    <figure>
      <div class="head">
        <span class="name">{{ e.task }}</span><span class="nums">mean error: true {{ e.actual }}, predicted {{ e.predicted }}</span>
      </div>
      <img
        src="{{ '/assets/img/case-studies/uq-class-' | append: e.class | replace: '_', '-' | append: '.jpg' | relative_url }}"
        alt="{{ e.task }}: axial slice of the source scan, the true error map and the predicted error map"
        loading="lazy"
        width="840"
        height="332"
      >
      <div class="cs-strip-cols" aria-hidden="true"><span>source scan</span><span>true error</span><span>predicted error</span></div>
    </figure>
  {%- endfor -%}
</div>
<p class="cs-note">
  One random test volume per class, axial slice. Brighter is more error. Each example has its own colour scale, shared by its true and predicted
  maps, so compare those two within an example only. Means are over the brain, in voxels.
</p>

<div class="cs-cols">
  <div class="cs-chart">
    <div class="cs-chart-title">Mean error per example, true vs predicted</div>
    <div class="cs-legend">
      <span class="key"><span class="dotkey" style="--c: var(--cs-ref)"></span>true</span>
      <span class="key"><span class="dotkey" style="--c: var(--cs-accent)"></span>predicted</span>
      <span class="key">labels: difference where it is 0.10 or more</span>
    </div>
    {% include cs/dumbbell.liquid rows=uq.examples ref="actual" main="predicted" ref_name="true" main_name="predicted" max=2.0 ticks=4 flag=0.1 dp=2 %}
  </div>
  <div class="cs-cards" style="grid-template-columns: 1fr; margin-top: 0">
    <div class="cs-card">
      <div class="title">It ranks the cases like the truth</div>
      In these five examples the predicted mean error is within 0.12 voxels of the true one, and both put rigid and affine + elastic highest and no deformation lowest.
    </div>
    <div class="cs-card">
      <div class="title">It finds the regions, smoothed</div>
      The predicted maps light up where the true error concentrates, often at the edge of the brain, but they are smoother than the true maps.
    </div>
    <div class="cs-card">
      <div class="title">Even no deformation has error</div>
      With no deformation applied, UniGradICON still predicts some displacement: a true mean error of 0.46 voxels in this example, which the U-Net
      puts at 0.35.
    </div>
  </div>
</div>

<div class="row justify-content-center mt-4">
  <div class="col-12">
    {% include figure.liquid path="assets/img/case-studies/uq-error-map-median.jpg" sizes="(min-width: 930px) 900px, 95vw" class="img-fluid rounded z-depth-1" zoomable=true alt="The test case with the median deformation size in three planes: source and warped scans, true and predicted displacement, then the true error map next to the U-Net's predicted error map" %}
  </div>
</div>
<div class="caption">
  All three planes for the test case with the median deformation size (an affine deformation). Left to right: source and warped scans, true and
  predicted displacement, then the true error map next to the U-Net's prediction. Mean error over the brain: 0.92 voxels true, 0.88 predicted. Each
  plane has its own colour scale; the colour bars show the bottom (sagittal) row's.
</div>

</section>

<section class="cs-sec" id="limits">
<p class="cs-kicker">Limits</p>
<h2>From synthetic errors to real scans</h2>

<div class="cs-cards two">
  <div class="cs-card">
    <div class="title">What this shows, and what it doesn't</div>
    <ul>
      <li>The test subjects are held out from the U-Net, but UniGradICON was trained partly on HCP, so this is its error on data like its training set.</li>
      <li>Synthetic deformations make the error measurable; they don't by themselves solve uncertainty on clinical scans.</li>
    </ul>
  </div>
  <div class="cs-card">
    <div class="title">Real scans: the IXI experiment</div>
    On real brain MRIs from IXI, with no ground truth, the target is how much UniGradICON's instance optimization changes its zero-shot answer. A similar
    5-channel 3D U-Net reaches a mean absolute error of 0.479 voxels on 115 test volumes.
  </div>
</div>

</section>

<section class="cs-sec" id="next">
<p class="cs-kicker">Next</p>
<h2>UniGradICON with an uncertainty head</h2>
<p class="cs-section-lede">
  This study estimates the error after the fact, with a second network. The next step builds the estimate into the registration model itself.
</p>

<div class="cs-pipes">
  <div class="cs-pipe">
    <div class="cs-pipe-label">Now<span>this study</span></div>
    <div class="cs-pipe-row">
      <div class="node">Scan pair</div>
      <div class="node strong">UniGradICON</div>
      <div class="node">Displacement</div>
      <div class="node strong">3D U-Net<span>trained separately</span></div>
      <div class="node out">Error map</div>
    </div>
  </div>
  <div class="cs-pipe next">
    <div class="cs-pipe-label">Next</div>
    <div class="cs-pipe-row">
      <div class="node">Scan pair</div>
      <div class="node strong">UniGradICON<span>+ uncertainty head</span></div>
      <div class="node out">Displacement<span>+ error map</span></div>
    </div>
  </div>
</div>

<div class="cs-cards two">
  <div class="cs-card accent">
    <div class="title">One model, one pass</div>
    The registration and its error map come out together, and the head can use UniGradICON's own features, not only its output.
  </div>
  <div class="cs-card accent">
    <div class="title">What carries over</div>
    The synthetic deformations give the head a known error to learn, with the same five classes and splits. The U-Net's r of 0.874 is the
    baseline it has to beat.
  </div>
</div>
</section>

</div>
