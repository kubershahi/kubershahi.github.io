---
layout: about
title: about
permalink: /
subtitle: ML Engineer and Researcher

profile:
  align: right
  image: prof_pic.png
  image_circular: false # crops the image to make it circular
  more_info: >
    <p>Email: kshahi[at]ucsd[dot]edu</p>
    <p><a href="/cv/">CV</a> · <a href="https://drive.google.com/file/d/142uj9RoWPgfDBo0JTFzMxPqgd2vFEheQ/view?usp=sharing">Résumé (PDF)</a></p>

selected_papers: true # includes a list of papers marked as "selected={true}"
social: true # includes social icons at the bottom of the page

announcements:
  enabled: true # includes a list of news items
  scrollable: true # adds a vertical scroll bar if there are more news items than `visible`
  visible: 3 # number of news items shown before scrolling
  limit: 5 # leave blank to include all the news in the `_news` folder

latest_posts:
  enabled: false
  scrollable: false # adds a vertical scroll bar if there are more than 3 new posts items
  limit: 3 # leave blank to include all the blog posts
---

Hey, thanks for stopping by!

I work across the full ML stack, from building distributed data pipelines to training and deploying language and vision models, turning messy real-world problems into production-ready ML systems.

**Highlights**

- **EEGDash Corpus**: first-author paper at [MLESP @ IEEE BIBM 2026](/publications/). I rebuilt 77 public EEG datasets (14,075 hours, 7,272 subjects) into a training-ready corpus. Retraining the REVE foundation model on it from scratch matches the released encoder under linear probing. [paper](https://arxiv.org/abs/2611.06356) · [corpus](https://huggingface.co/datasets/EEGDash/eegdash-corpus-v0) · [code](https://github.com/eegdash/eegdash-corpus)
- **Open source**: [28 merged pull requests](https://github.com/search?q=org%3Aeegdash+author%3Akubershahi+is%3Apr+is%3Amerged&type=pullrequests) across the [EEGDash](https://github.com/eegdash/EEGDash) projects (corpus download and verification, Zarr conversion, BIDS converters for clinical archives), plus a contribution to [braindecode](https://github.com/braindecode/braindecode).
- **Uncertainty for medical image registration**: a 3D U-Net that predicts dense registration-error maps for a registration foundation model, reaching Pearson r = 0.874 on 147 held-out brain MRI volumes. [code](https://github.com/kubershahi/uncertainty-quantification)
- **CrossCheck**: cross-document RAG + NLI that checks earnings-call claims against SEC filings, with 95.8% evidence recall and 91.9% label accuracy on a 160-claim golden set. [code](https://github.com/kubershahi/crosscheck)
- **Industry**: a Vertex AI training pipeline for blood-diagnostic time-series classifiers at Melio; at Vayana, PySpark pipelines over 5M+ invoices a year and entity resolution over 100K+ company records.

I'm currently a Staff Research Associate I at UCSD's [Swartz Center for Computational Neuroscience (SCCN)](https://sccn.ucsd.edu/), where I build data-collation and pretraining infrastructure on EEGDash and braindecode for electroencephalography (EEG) foundation models, and validate it through pretraining. I'm also working with [UCSD's Biomedical Image Analysis Group](https://cseweb.ucsd.edu/~mniethammer/) on uncertainty quantification for medical image registration, research I started during my MS in Computer Science (AI Specialization) at [UC San Diego](https://cse.ucsd.edu/), which I completed in June 2026.

My research interests span EEG foundation models and tooling, uncertainty quantification, and agentic and embodied AI. I'm drawn to problems that call for both creativity and technical depth, especially where real-world impact is involved.

During my master's, I was a Machine Learning Intern at [Melio](https://melio.tech/), a blood diagnostics biotech startup, where I got to work at the intersection of MLOps and healthcare, rebuilding fragmented research workflows into a robust, production-grade ML training infrastructure for blood diagnostic time series classification. Before that, I spent two years as a Data Scientist at [Vayana Network](https://www.vayana.com/), India's largest trade credit and supply chain financing fintech, where I built large-scale data infrastructure to streamline invoice processing, developed graph-based tools to uncover customer networks driving business growth, and led an NLP-based entity resolution system to deduplicate and enrich company records, improving data quality at scale.

My ML foundations go back to undergrad at [Ashoka University](https://www.ashoka.edu.in/), where I graduated with honors in CS with a minor in Physics, and did early research in privacy-preserving ML and adversarial attacks with Professors [Mahavir Jhawar](https://sites.google.com/site/homeofmahavir/Home) and [Debayan Gupta](https://www.ashoka.edu.in/profile/debayan-gupta/).

Outside of work and research, I'm a big Chelsea FC fan and follow football closely, alongside cricket and Formula 1 occasionally. I also enjoy science fiction, mystery, and thriller films, and like to swim and hike in my free time.
