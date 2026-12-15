---
layout: page
title: "EEG Foundation Models: EEGDash Corpus"
description: "A training-ready public EEG corpus for pretraining foundation models."
img: assets/img/eegdash-corpus.jpg
importance: 1
category:
---

**In short.** EEG foundation models are pretrained on tens of thousands of hours of recordings, much of it in clinical archives that can't be redistributed, while the public rest is scattered across archives with different formats and licences. We rebuilt the 77 redistributable public datasets of the REVE foundation model's pretraining corpus (14,075 hours, 7,272 subjects) as one checksummed store, in which every dataset keeps its licence and can be selected by name. Then we retrained REVE-Base from scratch on it. With the encoder frozen, the retrained model scores 0.331 against the released model's 0.333, a gap smaller than the spread between our two pretraining runs.

[Paper (arXiv)](https://arxiv.org/abs/2611.06356) · [Talk at MLESP @ IEEE BIBM 2026](https://video.computer.org/BIBM26/6hdzljWzJDUEAfOeem0DkV-S02215-shahi.mp4) · [Corpus page](https://eegdash.org/corpus/) · [Code](https://github.com/eegdash/eegdash-corpus)

I'm the first author, with Bruno Aristimunha and Arnaud Delorme. I built the conversion pipeline and the store on [EEGDash](https://eegdash.org/) and [braindecode](https://braindecode.org/stable/index.html), and validated the store by pretraining.

## The problem

- The largest clinical EEG archives restrict redistribution. Four of them hold over 80% of the hours REVE was trained on.
- Public datasets are scattered. Archives differ in access paths, file formats, channel names, sampling rates and montages, and every recording has to be fetched, read, resampled, filtered, segmented and licence-checked before training.
- So groups assemble their corpora by hand from tables of sources. Models pooling 106 to 521 datasets release code and weights but no processed data. REVE's release card does provide a processed copy of 70 public datasets, but auditing that conversion, or a dataset's terms, still requires the raw archives.

## What we built

- **Scope.** The 76 redistributable datasets named in REVE's paper plus one more on its release card, all meeting REVE's 200 Hz input: 77 datasets (56 from OpenNeuro, 21 from NEMAR), 6.21 billion tokens per epoch.
- **One recipe, nothing added.** Each recording is fetched as deposited and converted once with REVE's own preprocessing: keep the channels REVE has electrode positions for, band-pass 0.5–99.5 Hz, resample to 200 Hz, and store float32 microvolts with per-session statistics for z-scoring at load time.
- **A store you can audit.** 632 Zarr buckets, one per dataset and channel set, about 3.8 TB with lossless compression, published as a gated [Hugging Face dataset](https://huggingface.co/datasets/EEGDash/eegdash-corpus-v0) (an account accepts the datasets' terms before downloading). A SHA-256 list ships with the store. Every bucket carries its dataset's licence, so any subset can be selected by name; the 75 datasets under CC0, CC-BY or CC-BY-SA hold 98.7% of the hours.
- **Raw files by name.** Through EEGDash, the same name also fetches the source recordings as deposited, checked against their SHA-256 hashes. This corpus interface is in EEGDash's development version, installed from GitHub (see the [corpus README](https://github.com/eegdash/eegdash-corpus)).

```python
from eegdash import EEGDashCorpus

corpus = EEGDashCorpus("eegdash-corpus-v0")
# fetch the raw files of all 77 datasets
corpus.download()
for raw in corpus.records():
    ...
```

<div class="row justify-content-center mt-3">
  <div class="col-12">
    {% include figure.liquid path="assets/img/publication_preview/eegdash-corpus.png" sizes="(min-width: 930px) 900px, 95vw" class="img-fluid rounded z-depth-1" zoomable=true alt="Corpus composition: the 77 datasets by paradigm, subjects, hours and tokens, and hours against channels per dataset" %}
  </div>
</div>
<div class="caption">
  The corpus, from the paper (Fig. 2): (a) the 77 datasets by paradigm, then their share of subjects, hours and tokens; one dataset, PEERS, holds 65% of the hours. (b) Hours against channels for each dataset, with filled markers for CC0 and open markers for other open licences.
</div>

## Does it actually pretrain a foundation model?

We trained REVE-Base (69 M parameters) twice from scratch with REVE's released trainer, patched only for loading, seeding, logging and resuming: 17 epochs, seeds 2 and 3, taking 23.5 hours on 16 A40 GPUs and 29.7 hours on 16 V100 GPUs. Both models were scored on seven public tasks from OpenEEGBench (motor imagery on two datasets, imagined speech, emotion, clinical resting state, mental arithmetic and seizure detection) in chance-adjusted balanced accuracy, where 0 is chance. Sleep staging was left out because the corpus holds no sleep recordings.

| Model                             | Frozen encoder (linear probe) | Fine-tuned |
| --------------------------------- | ----------------------------: | ---------: |
| REVE-Base as released\*           |                         0.333 |      0.325 |
| REVE-Base retrained on the corpus |                         0.331 |      0.273 |
| Untrained encoder                 |                         0.200 |      0.205 |

\* Published scores on six tasks; for CHB-MIT, which the leaderboard doesn't score, our run of the released weights through the same pipeline. Scores are means over the seven tasks.
{: .small }

- **Frozen, it matches.** 0.331 against 0.333 is a difference of 0.002, inside the 0.013 spread between our two seeds.
- **Fine-tuned, part of the gap is the scoring pipeline.** The 0.052 gap exceeds the 0.027 spread between seeds. Rerun through the same fine-tuning schedule, the released weights score 0.301, which leaves 0.028 like for like. The paper names two candidate explanations that our data can't separate: the released model's larger clinical corpus, or a fine-tuning schedule that favours the released weights.

## Limits, and what's next

- One recipe and one model. Two seeds bound run-to-run variation by a range, not a distribution, so this is not a claim of statistical equivalence.
- Memory and cognition make up 69% of the hours, with one seizure dataset and no sleep or intracranial recordings.
- Next: add the public, non-gated EEGDash datasets that REVE's corpus doesn't name; a braindecode recipe step so one set of bytes can serve REVE, LaBraM, CBraMod, BIOT and EEGPT; and streaming samples from the hosted store, so training no longer needs the full local download.
- The current release, `eegdash-corpus-reve-v0`, holds 78 datasets. It adds Zhou2016 (motor imagery) from NEMAR's original 250 Hz deposit, which the paper left out because the copy REVE listed is a 100 Hz version. It was also reconverted with the duplicated recordings in five datasets removed, so it holds 13,854 hours.
