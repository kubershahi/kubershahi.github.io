// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "about",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-projects",
          title: "projects",
          description: "ML systems and software I&#39;ve built, from research prototypes to full-stack apps.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-research",
          title: "research",
          description: "EEG foundation models, medical image registration, and privacy-preserving ML.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/research/";
          },
        },{id: "nav-publications",
          title: "publications",
          description: "Peer-reviewed papers and preprints, newest first. Also on Google Scholar.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-cv",
          title: "cv",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "news-wrapped-up-my-machine-learning-internship-at-melio-where-i-rebuilt-ml-training-infrastructure-for-blood-diagnostic-time-series-classification",
          title: 'Wrapped up my Machine Learning internship at Melio 🎉, where I rebuilt ML...',
          description: "",
          section: "News",handler: () => {
            window.location.href = "/news/";
          },
        },{id: "news-released-findings-from-our-study-on-llm-agent-planning-under-deception-evaluating-four-agent-architectures-across-deceptive-text-environments",
          title: 'Released findings from our study on LLM agent planning under deception 🤖, evaluating...',
          description: "",
          section: "News",handler: () => {
            window.location.href = "/news/";
          },
        },{id: "news-joined-ucsd-s-swartz-center-for-computational-neuroscience-sccn-as-a-staff-research-associate-i-building-data-and-pretraining-infrastructure-for-eeg-foundation-models",
          title: 'Joined UCSD’s Swartz Center for Computational Neuroscience (SCCN) as a Staff Research Associate...',
          description: "",
          section: "News",handler: () => {
            window.location.href = "/news/";
          },
        },{id: "news-released-crosscheck-a-cross-document-rag-nli-system-that-verifies-earnings-call-claims-against-the-same-company-quarter-s-10-q-10-k-filings",
          title: 'Released CrossCheck 🔎, a cross-document RAG + NLI system that verifies earnings-call claims...',
          description: "",
          section: "News",handler: () => {
            window.location.href = "/news/";
          },
        },{id: "news-our-paper-eegdash-corpus-a-training-ready-public-corpus-for-eeg-foundation-models-was-accepted-at-mlesp-ieee-bibm-2026-more-on-the-corpus-page",
          title: 'Our paper EEGDash Corpus: A Training-Ready Public Corpus for EEG Foundation Models was...',
          description: "",
          section: "News",handler: () => {
            window.location.href = "/news/";
          },
        },{id: "news-presented-eegdash-corpus-at-mlesp-ieee-bibm-2026-talk-video",
          title: 'Presented EEGDash Corpus at MLESP @ IEEE BIBM 2026 🎤 (talk video).',
          description: "",
          section: "News",handler: () => {
            window.location.href = "/news/";
          },
        },{id: "projects-age-and-gender-detection",
          title: 'Age and Gender Detection',
          description: "CNNs that predict age group and gender from face photos.",
          section: "Projects",handler: () => {
            window.location.href = "https://github.com/kubershahi/age-gender-detection";
          },
        },{id: "projects-acert-academic-credential-verification",
          title: 'aCERT - Academic Credential Verification',
          description: "Blockchain-based academic credential verification (team project).",
          section: "Projects",handler: () => {
            window.location.href = "https://github.com/kubershahi/certificate-verification";
          },
        },{id: "projects-crosscheck-earnings-call-claim-verification",
          title: 'CrossCheck: Earnings Call Claim Verification',
          description: "RAG system that verifies earnings-call claims against SEC filings.",
          section: "Projects",handler: () => {
            window.location.href = "https://github.com/kubershahi/crosscheck";
          },
        },{id: "projects-efficient-english-maithili-translation",
          title: 'Efficient English-Maithili Translation',
          description: "Lightweight English-to-Maithili translation for a low-resource language.",
          section: "Projects",handler: () => {
            window.location.href = "https://github.com/kubershahi/eng2mai-translation";
          },
        },{id: "projects-gamified-kanban-board",
          title: 'Gamified Kanban Board',
          description: "A gamified Kanban board for personal task tracking (team project).",
          section: "Projects",handler: () => {
            window.location.href = "https://cse210team15.web.app/";
          },
        },{id: "projects-headline-generation",
          title: 'Headline Generation',
          description: "News headline generation with a fine-tuned PEGASUS model.",
          section: "Projects",handler: () => {
            window.location.href = "https://github.com/kubershahi/headline-generation";
          },
        },{id: "projects-llm-agent-planning-under-deception",
          title: 'LLM Agent Planning under Deception',
          description: "How LLM agents plan when the characters they talk to might lie.",
          section: "Projects",handler: () => {
            window.location.href = "https://github.com/kubershahi/llm-agents-deception";
          },
        },{id: "research-applied-cryptography",
          title: 'Applied Cryptography',
          description: "Attacks on end-to-end encrypted email and how to defend against them.",
          section: "Research",handler: () => {
            window.location.href = "https://github.com/kubershahi/email-encryption";
          },
        },{id: "research-eeg-foundation-models",
          title: 'EEG Foundation Models',
          description: "Training-ready EEG corpora and the tooling to pretrain foundation models on them.",
          section: "Research",handler: () => {
            window.location.href = "/research/eegdash-corpus/";
          },
        },{id: "research-ppml-protocol-design-and-evaluation",
          title: 'PPML Protocol Design and Evaluation',
          description: "Implementing and evaluating privacy-preserving ML protocols.",
          section: "Research",handler: () => {
            window.location.href = "https://github.com/kubershahi/mphasis_ppml";
          },
        },{id: "research-privacy-preserving-neural-network-training",
          title: 'Privacy-Preserving Neural Network Training',
          description: "Training neural networks on private data with secure multi-party computation.",
          section: "Research",handler: () => {
            window.location.href = "https://github.com/kubershahi/ppnn-capstone";
          },
        },{id: "research-secure-machine-learning",
          title: 'Secure Machine Learning',
          description: "How data-poisoning and evasion attacks degrade ML models.",
          section: "Research",handler: () => {
            window.location.href = "https://github.com/kubershahi/secureml";
          },
        },{id: "research-uncertainty-quantification-for-medical-image-registration",
          title: 'Uncertainty Quantification for Medical Image Registration',
          description: "Estimating where medical image registration goes wrong.",
          section: "Research",handler: () => {
            window.location.href = "/research/uncertainty-quantification/";
          },
        },{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%6B%73%68%61%68%69@%75%63%73%64.%65%64%75", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/kubershahi", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/kubershahi", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=aalsQaoAAAAJ", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
