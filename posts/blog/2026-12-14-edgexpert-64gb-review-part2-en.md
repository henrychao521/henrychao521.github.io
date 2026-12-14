---
title: "[Lab Notes] Testing a Loaner MSI EdgeXpert 64GB (Part 2): Unboxing & Thermals, Setup Pitfalls, and Local Image Generation with Three AI Reviewers"
date: 2026-12-14T20:30:00+08:00
author: "Henry Chao"
cover: "/assets/blog/cover-edgexpert-part2.jpg"
category: "專案分享"
tags: ["MSI EdgeXpert", "NVIDIA GB10", "AI Benchmarks", "Thermal", "Image Generation"]
level: "⭐⭐ Intermediate"
hours: "~12 min read"
excerpt: "Part 2 of my loaner MSI EdgeXpert 64GB notes! Covering unboxing and a blocked-intake thermal lesson, troubleshooting everything from OS reinstall to ARM64 software builds, plus 80 locally generated images cross-checked by three AI reviewers."
draft: false
maker: false
lang: en
translation_of: "2026-12-14-edgexpert-64gb-part2"
---

*This is the English version of my [original Chinese post](/posts/blog/2026-12-14-edgexpert-64gb-part2.html). Part 1 in English: [Testing a Loaner MSI EdgeXpert 64GB, Part 1](/posts/blog/2026-12-14-edgexpert-64gb-review-part1-en.html)*

Since Part 1 went live, I've finished organizing the unboxing and thermal tests, setup pitfalls, the updated Episode 4 video, and the full report on local image generation with three AI reviewers. This post brings all four together in one place!

Upfront disclosure: this MSI EdgeXpert 64GB (NVIDIA GB10) **is a loaner unit, not a sponsored post**. MSI has not yet announced an official price for the 64GB edition, so I won't guess at pricing here. Also, the narration in the English videos below uses the Microsoft Edge neural voice "Andrew" (an AI voice, not my own voice); the images, video clips, and background music produced in the Episode 4 tests, as well as the story illustrations in this post, are also AI-generated.

## Beginner's Guide

Before diving into benchmarks and troubleshooting logs, here are everyday analogies for the four things covered in this post—so even teachers who don't usually follow hardware specs can get the gist right away.

- **What's the difference between the 64GB and 128GB editions? Desk size vs. how fast you move things**
  When people hear this unit has only 64GB, their first reaction is often, "Does that mean it runs at half the speed of the 128GB version?" Not at all! Think of memory capacity as the *size of your desk*, while memory bandwidth and compute are *how fast your hands move and how many books you can carry at once*. The 64GB edition just has half the desk space, so oversized books (massive models) won't fit—but its speed and compute muscle haven't been cut down at all; it's in the same class as the 128GB version.
- **Computers need to breathe, too: blocking the intake silently slows everything down**
  I made a pretty rookie mistake during testing: clutter on my desk blocked the machine's air intake! Just like someone running laps while wearing a thick mask, the computer doesn't stop immediately—it quietly slows itself down to avoid overheating. Everything kept running with zero error messages, yet compute-heavy tasks ended up 14% to 20% slower. Placement really matters.
- **Installing software on a new architecture is like moving into a new home: lots of flat-pack assembly**
  Installing software on a standard PC is like buying pre-assembled furniture—a couple of clicks and you're done. This machine runs a much less common architecture, so setting up software feels more like moving into a new house with boxes of boards and screws: you have to bolt things together step by step, and occasionally discover a page is missing from the manual and go track down a spare part yourself.
- **Can AI reliably grade AI-generated images?**
  I generate a lot of illustrations for my teaching stories, and checking them one by one gets tiring, so I tried bringing in three AI reviewers to act as gatekeepers. Turns out all three were stricter than a teacher—their bar was so high that they rejected piles of perfectly usable images. In the end, I still needed a follow-up review and a tiered checklist.

## In-Depth Results: Benchmarks, Pitfalls, and Local Image Gen with Three AI Reviewers

Warm-up over—let's get into the actual numbers and troubleshooting details. Testing took place from December 11 to December 14, 2026, running DGX OS 7.6.0 (Ubuntu 24.04.4) and CUDA 13.0, updated to kernel 7.0.0-1027, driver 580.196.07, and PyTorch 2.14.1+cu130.

### 1. What's Missing on the 64GB Edition? Bandwidth, Compute, SSD, and LLM Tests

First up is the unboxing and thermal video—the first ~2 minutes are a beginner's walkthrough, followed by the tests:

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/3vQrRkIk-Iw" title="MSI EdgeXpert 64GB Review | Unboxing & Thermals" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

The NVIDIA GB10 chip packs a 20-core Arm CPU (10×X925 + 10×A725) and 48 SMs. Booting into the OS shows `MemTotal` at 58.7 GiB, with roughly 55 GiB usable after startup. What does that mean in practice? A ~65 GB 120B-class model (such as Ollama's `gpt-oss:120b`) definitely won't fit—trying to force it froze the entire machine for about 14 minutes with zero response and no error message.

Outside of capacity, however, bandwidth and compute are completely intact. Tested with `bw.cu` (4 GB buffer, averaged over 20 runs) and `stream.c` (20 threads), GPU read hit 261.1 GB/s—96% of the 273 GB/s official spec—while GPU copy reached 230.3 GB/s and CPU triad hit 130.0 GB/s.

![Bandwidth bar chart: Spec 273, GPU read 261.1, GPU copy 230.3, CPU triad 130.0 GB/s](/assets/blog/edgexpert-part2/bandwidth-en.webp)
*Measured memory bandwidth: GPU read at 261.1 GB/s approaches the 273 GB/s spec, GPU copy at 230.3 GB/s, and CPU triad at 130.0 GB/s.*

Matrix compute was tested with `matmul.py` (4096² for FP32; 8192² for TF32, FP16, and BF16; e4m3 for FP8): FP32 came in at 18.4 TFLOPS, TF32 at 41.5 TFLOPS, FP16 at 97.1 TFLOPS, BF16 at 97.7 TFLOPS, and FP8 reached 198.8 TFLOPS.

![Compute bar chart: FP32 18.4, TF32 41.5, FP16 97.1, BF16 97.7, FP8 198.8 TFLOPS](/assets/blog/edgexpert-part2/tflops-en.webp)
*Measured matrix compute across precisions: from 18.4 TFLOPS at FP32 up to 198.8 TFLOPS at FP8.*

SSD benchmarks via `fio` 3.36 measured 3,746 MB/s for 1M sequential read and 4,827 MB/s for sequential write, plus 1,740 MB/s for 4K random read (around 446K IOPS). That puts it squarely in PCIe 4.0 x4 territory, matching the Gen4 label printed on the retail box (the product webpage lists Gen5, while real-world speeds are Gen4).

Finally, I compared Ollama running `qwen3.6:35b-a3b` (23 GB, identical prompt, temperature 0, thinking disabled) against my Mac Studio (M4 Max 36GB, which was also running two live streams at the time):
- **Token generation**: EdgeXpert 64GB averaged 86.9–89.3 tok/s vs. 94.3–95.4 tok/s on the Mac Studio—very close.
- **Prompt evaluation (7,219-token fresh prompt)**: EdgeXpert 64GB hit 3,143.6 tok/s vs. 1,517.0 tok/s on the Mac Studio—about 2.1× faster on the EdgeXpert!

### 2. The Blocked-Intake Lesson and Placement Advice

This was easily the most painful—and most valuable—lesson of the entire loaner test. Around 1:00 PM on December 12, I realized the unit's **air intake was blocked by clutter on my desk**. No warning had ever popped up, and I was shocked when I compared the logs before and after clearing the obstruction.

Here is a direct 30-minute continuous burn-in comparison using FP16 8192² matrix multiplication:

![30-minute burn-in curve: blocked 78.4 vs. cleared 93.9 TFLOPS](/assets/blog/edgexpert-part2/vent-burn-en.webp)
*30-minute burn-in curves: average over the final 5 minutes was just 78.4 TFLOPS with the intake blocked, bouncing back to 93.9 TFLOPS once cleared—a 19.8% gap.*

Logging temperature, clock speed, and power every 10 seconds with `nvidia-smi` (note that this is GPU-reported power, not wall-outlet system draw, as I didn't have a power meter on hand) made the contrast obvious: while blocked, temperature climbed to ~90°C, clocks dropped to 1,703 MHz (hovering around ~1,700 MHz), and power was capped at 54 W. Once I cleared the desk so it could breathe, temperature fell to ~84°C, clocks returned to 2,093 MHz (~2,090–2,300 MHz), and power opened up to 88 W.

![Temperature, clock speed, and power comparison: blocked vs. cleared](/assets/blog/edgexpert-part2/vent-thermo-en.webp)
*Temperature, clock speed, and power logs: intake blocked (90°C, 1,703 MHz, 54 W) vs. cleared (84°C, 2,093 MHz, 88 W).*

How much did that hurt real workloads? Looking at the gains after clearing the intake tells the story: burn-in compute jumped by nearly +20% (19.8%), 14B video denoising dropped from 219 s to 184 s per step (+16%), 70B 4K prompt processing improved by +16%, and children's story intermediate frame generation (`Qwen-Image-Edit`) dropped from 224 s to 193 s per image (+14%). The only workload barely affected was **LLM token generation**, because that bottleneck is memory bandwidth rather than compute.

![Percentage improvement across workloads after clearing the air intake](/assets/blog/edgexpert-part2/vent-impact-en.webp)
*Speedups after clearing the air intake: compute-bound burn-in, video, and image generation all improved by 14%–20%, while LLM token generation stayed virtually unchanged.*

So if you buy or borrow a compact workstation like this, never tuck it inside a bookcase, behind a monitor, or in a cluttered desk corner! Leave at least 10 cm of clearance in front of both the intake and exhaust. On first boot, run a 10-minute full-load check and watch the clocks: if they sit steadily below 2,000 MHz, don't assume the hardware is defective—check placement and airflow first.

### 3. Getting Started and Pitfalls: Reinstalling, Unified Memory, ARM64, and Remote Access

I also edited a full walkthrough video covering every pitfall and workaround from OS reinstallation to remote workflows:

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/Q7pKppQbUwk" title="MSI EdgeXpert 64GB Review | Setup & Pitfalls" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

#### 1. Reinstalling and Recovery Image Gotchas
Reinstalling requires the dedicated recovery image from MSI's download page, and there's an easy-to-miss detail: the MD5 checksum listed on the webpage is for the **extracted ISO file**, not the compressed archive itself. Also, mounting that ISO directly on macOS fails, so you need to extract it with `bsdtar` instead; if you archive or copy files on a Mac, remember to clean out the 3,904 extra `._` AppleDouble files (or pass `COPYFILE_DISABLE=1` when tarring). Finally, two entries in `md5sum.txt` won't match the recorded sums, though byte-for-byte comparison confirms they match the original files. I also made a full step-by-step reinstall video: [Reinstall DGX OS with Only a Mac](https://youtu.be/QwK4yLR8tW8).

#### 2. Three Pitfalls of 64GB Unified Memory
Because the CPU and GPU share the same 64GB pool—and Linux's page cache shares it too—it's surprisingly easy to hit a wall:
- **Pitfall 1: Unexplained OOM right after downloading a large model.** After pulling tens of gigabytes of model weights, the OS keeps them in the page cache, making the GPU think there isn't enough memory left. Fix: clear caches before launching a big model via `drop_caches` (`sync; sudo sh -c "echo 3 > /proc/sys/vm/drop_caches"`), and load with `device_map="cuda"`.
- **Pitfall 2: Downloading while running a large model makes processes vanish silently.** Doing both at once pushes memory over the edge, and the Linux OOM killer terminates the process immediately (exit code 137) with nothing printed on screen. Make it a rule: run one heavy job at a time.
- **Pitfall 3: A 14B video model crashing *after* finishing compute—four wasted runs!** When running Wan2.1 FLF2V 14B 720P (1280×720, 81 frames, 40 steps), denoising ran smoothly for 2 to 2.5 hours, only to get killed at the very last step when decoding the video—costing me four full wasted runs. The culprit: when denoising finishes, the 14B diffusion model, text encoder, and image encoder are still sitting in memory, so loading the VAE to decode 81 frames at 720P pushes usage past 64GB. Splitting **denoising and decoding into two separate scripts** solved it: save the latent at the end of denoising, let the process exit to free all memory, then launch a second script that loads only the VAE (with tiling enabled)—decoding finishes in just 111 seconds at 4.7 GB peak memory!

#### 3. Building Software on ARM64 + CUDA 13 + sm_121
This box pairs ARM64 (`aarch64`) with the brand-new `sm_121` architecture, meaning many packages have no prebuilt wheels on PyPI and must be compiled from source:
- PyTorch needs the `cu130` build (`torch 2.14.1+cu130`); standard default installs won't recognize the GB10. Compiling extensions against torch 2.14 also requires C++20, so packages that hardcode `-std=c++17` have to be patched.
- Before building, add `/usr/local/cuda/bin` to `PATH` (with `CUDA_HOME=/usr/local/cuda`) and install `python3.12-dev` (otherwise builds fail looking for `Python.h`) and `ninja-build` via `apt`.
- Blindly copying standard `requirements` files breaks quickly—`bpy`, `cupy`, `flash-attn`, and `spconv` all trip up. Some installer scripts also swallow errors silently, so always verify every package manually with `import`. Whenever a repo includes `uv.lock`, use `uv` directly (for example, `ACE-Step` requires `uv sync`), and for gated models, downloading on another machine and transferring them over saves a lot of headache.

Looking at actual download and compile times shows why this stage eats up hours: over Wi-Fi during testing, Hugging Face and PyPI averaged around 15 MB/s (with overall Wi-Fi averaging 3–7 MB/s), whereas `pytorch.org` crawled at roughly 300 KB/s! In the end, I copied an already-installed `torch` environment straight across.

![Download speed comparison across sources](/assets/blog/edgexpert-part2/download-speed-en.webp)
*Download speeds by source: HF/PyPI reached ~15 MB/s and average Wi-Fi ran 3–7 MB/s, while pytorch.org sat around ~300 KB/s.*

Compile times tested my patience even more: `gsplat` took three attempts to succeed (attempt 1 failed in 3 minutes, attempt 2 hadn't finished after 40 minutes, and attempt 3 with `MAX_JOBS=16`, `TORCH_CUDA_ARCH_LIST=12.1`, and `--no-build-isolation` took ~45 minutes to pass); `FlexGEMM` took 17 minutes; `natten` errored out after 10 minutes; `ACE-Step` took 7 minutes 30 seconds; `Brush` took 3 minutes 35 seconds; and since `pycolmap` has no ARM64 wheel, building `COLMAP` took 132 seconds followed by 97 seconds for `pycolmap`.

![Install and compile times across tools](/assets/blog/edgexpert-part2/install-time-en.webp)
*Recorded build and install times: gsplat across three attempts took the longest, while COLMAP + pycolmap together took over three and a half minutes.*

#### 4. Networking and Remote SSH Traps
Wi-Fi dropped twice overnight during testing; for long unattended runs, besides running a persistent watchdog, I strongly recommend plugging in Ethernet. Also, IPv6 lacked external routing in my setup, so preferring IPv4 made connections much smoother (remember to revert any tweaks before returning a loaner).

Remote work over `ssh` comes with a few classic traps too:
- Never run `pkill -f keyword` inside an `ssh` session—it can kill your own `ssh` connection along with the target. Look up the PID with `pgrep` first.
- Avoid `nohup ... & disown` for background jobs, which often hangs when `ssh` exits; use `(nohup command > log 2>&1 &)` or `(setsid nohup ... &)` so the shell detaches cleanly.
- Never edit a running bash script in place, or bash may read mid-file changes and break—always save a new copy before running.
- `.local` mDNS hostnames occasionally fail to resolve, so setting up a link-local fallback hostname helps.

### 4. Local Image Generation + Three AI Reviewers (and Episode 4 v3)

The updated Episode 4 video (`v3`) focuses on AI media generation—comparing speeds against a Mac Studio and Colab A100—and adds a new chapter dedicated to local image generation and the three-reviewer check:

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/Hbu8Brvqej0" title="MSI EdgeXpert 64GB Review | AI Video, Image Gen & Music (v3)" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

First, the comparison against my Mac Studio (M4 Max 36GB, using `diffusers` + MPS; I also tried `mflux` 0.19.1, which hit Metal GPU Timeouts three times and was excluded):
- **Z-Image-Turbo** (1024×1024, 9 steps, bf16, 4 images with the same prompt): **12.0 s** per image on the EdgeXpert 64GB vs. **52.7 s** on the Mac Studio—**4.4× faster** on the EdgeXpert!
- **Wan2.2-TI2V-5B image-to-video**: 9.9 s vs. 44.3 s per step—**4.5× faster** as well.
- As a bonus, the video also tests **ACE-Step 1.5** music generation, producing 120 seconds of instrumental audio in 20.6 seconds (~6× real-time). And then there's the practical value of never waiting in a queue: checking my own Colab logs just for failed instance launches, I hit 1 failure in October, 17 in November, and 14 in December (through December 11). Running locally feels much more dependable.

Now for the main event: **80 locally generated images + three AI reviewers**. I pulled 10 stories from my children's story project—2 shots each, 20 shots total—using the exact prompts from production, and generated seeds 1 and 2 on both `Z-Image-Turbo` (9 steps, guidance 0) and `Qwen-Image-2.1-Turbo` (8 steps). That yielded 40 images per model, or 80 AI-generated 1024×1024 images in total.

On the EdgeXpert, `Z-Image-Turbo` loaded in 63.7 s, generated at a median of 12.6 s per image, and peaked at 23.1 GB VRAM. `Qwen-Image-2.1-Turbo` took longer to load at 210.5 s, generated at a median of 11.4 s per image, and peaked at 39.8 GB VRAM. Both run at roughly 12 seconds per image—plenty fast for real classroom production.

![Load time, seconds per image, and peak memory for both image models](/assets/blog/edgexpert-part2/imggen-speed-en.webp)
*Local image generation comparison: Z-Image-Turbo loads faster and peaks at 23.1 GB VRAM, while Qwen-Image-2.1-Turbo is slightly faster per image at 39.8 GB peak.*

Once the images were generated, we brought in three AI reviewers: `gemma4:31b` running locally on Ollama, `qwen3-vl:32b` running locally on Ollama (both at `temperature 0`, `num_ctx 8192`), and `Antigravity` in the cloud. All three used the exact same checklist auto-generated from the illustration spec (character count, character appearance, scene & action, no text, anatomy, and children's book art style). Failing any single item failed the whole image.

The verdict? All three AI reviewers were far too strict! Out of 40 images per model, each reviewer passed only 0 to 8 images, and cloud-based Antigravity rejected nearly everything. Looking at the failure reasons, almost all deductions came from "character appearance" and "scene & action" (things like hat stripes, buttons, hair-bun counts, or gaze direction), whereas "no text" and "children's book style" passed nearly every time—showing both models are reliable on those fronts.

For the **18 disputed images** where the three reviewers disagreed (some passed, some failed), they were **reviewed one by one by Claude** using a straightforward standard: *"If this goes into a story video, will kids or parents notice a problem?"*

That review found **12 usable images and 6 unusable ones**. Here are the specific defects in those 6 unusable AI-generated images:
- **Image 1**: The character handing over a cup of water turned into a turtle, completely breaking the story action.
- **Image 2**: A random flying sheep appeared in the sky.
- **Image 5**: Grandaunt Tiger (a Taiwanese folk tale) has an ordinary human grandmother's face and is standing instead of sleeping.
- **Image 6**: All three children are clasping their hands toward the old man instead of clapping for young Wang Rong, while holding a plastic bottle.
- **Image 10**: The wooden staff behind the poet Jia Dao is floating in mid-air and cut down to a single stub.
- **Image 12**: The swallow has a strange gray protrusion growing out of its head.

![Disputed AI-generated illustrations 1 to 9 with review verdicts](/assets/blog/edgexpert-part2/imggen-disputed-en.webp)
*Review verdicts for disputed AI-generated images 1–9: green frames mark usable images and red frames mark unusable ones, with each AI reviewer's call listed below.*

Among the 12 usable images, a few did have minor quirks—images 7–9 gave the child one hair bun instead of two, images 16–18 drew the girl slightly younger than specified, and images 13–15 had a faint morning star. None of those hurt comprehension in a story video, and if any really bother you, you can always re-roll that single shot.

Putting all three reviewers' speeds and agreement rates across those 18 images side by side makes the winner clear:

| Reviewer | Where It Runs | Median Time / Image (s) | Agreement with Review (out of 18) |
|---|---|---|---|
| `gemma4:31b` | EdgeXpert local | 13.3 | 13/18 |
| `qwen3-vl:32b` | EdgeXpert local | 126.1 | 10/18 |
| Antigravity | Cloud | 13.9 | 6/18 (rejected all 18) |

![Agreement counts and per-image review times for the three AI reviewers](/assets/blog/edgexpert-part2/imggen-agree-en.webp)
*Agreement with final review and time per image: local `gemma4:31b` delivered the best balance of speed and accuracy.*

The takeaway from this experiment is clear: **AI reviewers work well as a first-pass filter, not as the final judge**. I recommend using local `gemma4:31b` for initial screening—it's fast, uses zero cloud quota, and agrees most closely with the final review. Any flagged images can then go to a follow-up check or simply be regenerated with 1–2 new seeds. Just as importantly, weight your checklist by severity: extra animals, broken anatomy, or wrong characters are true dealbreakers, while tiny details like hat stripes, buttons, or hair-bun counts should be downgraded to "warnings" rather than automatic rejections.

### 5. A Seven-Step Workflow for New Users

Distilling all of these lessons down, if you've just unboxed a 64GB unit, following these seven steps will save you a lot of detours:

1. **Check placement and run a thermal warm-up**: Leave at least 10 cm of clearance front and back; run a 10-minute full-load test on first boot and verify clocks don't drop below 2,000 MHz.
2. **Set up the core build environment**: Build your virtualenv with CUDA 13 PyTorch; install `python3.12-dev` and add `/usr/local/cuda/bin` to `PATH` upfront so compiling extensions doesn't stall.
3. **Separate downloads from execution**: Finish downloading all required models first, drop the page cache once, and only then start your workloads.
4. **Run one heavy job at a time**: Write a simple queue script to run tasks sequentially, clearing caches between big jobs—never download files and run inference simultaneously.
5. **Save intermediate outputs on long jobs**: Split pipelines like 14B video generation into separate denoise and decode passes, and save regular training checkpoints so you never lose four runs like I did.
6. **Enable concurrency for shared classroom LLMs**: When multiple people query at once, set `OLLAMA_NUM_PARALLEL` (8 concurrent users on `35b-a3b` still averaged ~25 tok/s each in testing), and reset it afterward.
7. **Log thermals and clocks in the background**: Record temperature, clocks, and power every 10 seconds during long runs so if performance dips later, you'll know immediately whether it's airflow or configuration.

---

Now that unboxing, thermals, setup pitfalls, and the three-reviewer image-gen report are wrapped up, I still have a few items left to write up—re-testing my earlier YOLO project dataset, LoRA training tests for the children's story project, and results from a fresh batch of 3D model conversions. I'll save those for the next post!

Have you ever run into a "thought the machine was broken, turned out it was just airflow/placement" moment running local AI in your classroom or workshop? Or any thoughts on this AI pre-screening workflow? Drop a comment below and let's discuss 🙂