---
layout: page
title: Uncertainty Quantification for Medical Image Registration
description: "Estimating where medical image registration goes wrong."
img: assets/img/uncertainty-quantification.jpg
importance: 2
category:
github: https://github.com/kubershahi/uncertainty-quantification
---

**In short.** Registration models line up two scans, but they don't say where the alignment is wrong, and real scans have no ground truth to check against. Using known synthetic deformations of 1,113 brain MRIs, I computed the true per-voxel error of a registration foundation model (UniGradICON) and trained a 3D U-Net to predict that error from what is available at inference. On 147 test volumes held out from the U-Net, the predicted error map correlates with the true one at r = 0.874, with a mean absolute error of 0.338 voxels.

[Code and docs](https://github.com/kubershahi/uncertainty-quantification) · [Report (PDF)](https://github.com/kubershahi/uncertainty-quantification/blob/main/reports/Uncertainty_Quantification.pdf)

Ongoing research with [UCSD's Biomedical Image Analysis Group](https://cseweb.ucsd.edu/~mniethammer/), which I started during my MS. I built the pipeline end to end, from data generation to training and evaluation.

## The problem

Image registration finds the deformation that maps one scan onto another, so the two can be compared voxel by voxel. Foundation models such as [UniGradICON](https://github.com/uncbiag/uniGradICON) register new scans without retraining, but they return a single answer with no sign of where it is unreliable. Building and checking an uncertainty estimate needs a reference for what the error actually is, and for real scans the dense ground truth is usually unknown.

## Approach

1. **Make the error measurable.** I took T1-weighted brain MRIs of 1,113 subjects from the Human Connectome Project (HCP Young Adult) and applied a known deformation to each with TorchIO: none, rigid, affine, elastic, or affine plus elastic. Inverting the warp numerically with SimpleITK gives a ground-truth displacement field. The subjects are split 857 / 109 / 147 for training, validation and test.
2. **Register and score.** UniGradICON aligns each warped scan back to its source in a single forward pass, without instance optimization. The true error map is the per-voxel distance between the true and the predicted displacement, ‖u<sub>gt</sub> − u<sub>pred</sub>‖.
3. **Learn to predict the error.** A 3D U-Net gets only what exists at inference time: the two images and the three components of UniGradICON's predicted displacement. It predicts the error map and is trained with mean absolute error inside the brain mask. The trained network is an uncertainty proxy: from one registration, it estimates where that registration is likely wrong.

The pipeline is PyTorch and CUDA, with TorchIO and SimpleITK for the deformations. Experiments are tracked in Weights & Biases and trained on the National Research Platform's Kubernetes cluster.

## Results

| Test set | Volumes | Mean absolute error |         RMSE | Pearson r |
| -------- | ------: | ------------------: | -----------: | --------: |
| HCP test |     147 |    **0.338** voxels | 0.485 voxels | **0.874** |

Means over the test volumes, inside the brain mask. The test subjects are held out from the U-Net. UniGradICON itself was trained partly on HCP, so this measures its error on data like its training set.
{: .small }

<div class="row justify-content-center mt-3">
  <div class="col-12">
    {% include figure.liquid path="assets/img/uq-error-map-median.jpg" sizes="(min-width: 930px) 900px, 95vw" class="img-fluid rounded z-depth-1" zoomable=true alt="A median test case in three planes: source and warped scans, true and predicted displacement, then the true error map next to the U-Net's predicted error map" %}
  </div>
</div>
<div class="caption">
  The test case with the median deformation size (an affine deformation), in three planes. Left to right: the source and warped scans, the true and the predicted displacement, then the true error map next to the U-Net's prediction. Mean error over the brain: 0.92 voxels true, 0.88 predicted.
</div>

In this example the prediction finds where the error concentrates, at the edge of the brain, but it is smoother than the true error map.

## Real scans, and what's next

Synthetic deformations make the error measurable, but they don't solve uncertainty on real scans by themselves. A second experiment uses real brain MRIs from the IXI dataset, which have no ground truth. There, the target is how much UniGradICON's instance optimization changes its zero-shot answer. A similar 5-channel 3D U-Net reaches a mean absolute error of 0.479 voxels on 115 test volumes.

The longer-term aim is to use error maps like these to train, calibrate and interpret uncertainty estimates for registration where ground truth is unknown.
