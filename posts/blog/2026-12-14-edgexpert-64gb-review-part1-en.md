---
title: "[Hands-On Notes] Testing a Loaner MSI EdgeXpert 64GB: From Beginner's Guide to In-Depth Results, and How It Splits Work with a Mac Studio"
date: 2026-12-14T19:00:00+08:00
author: "Henry Chao"
cover: "/assets/blog/cover-edgexpert-part1.jpg"
category: "專案分享"
tags: [MSI EdgeXpert, NVIDIA GB10, 64GB, Mac Studio, Local AI, 3DGS, Photo-to-3D, Lessons Learned]
level: "⭐⭐ Intermediate"
hours: "~15 min read"
excerpt: "I recently got to borrow an MSI EdgeXpert 64GB (NVIDIA GB10) desktop AI system and put it through its paces using my own real teaching and creative projects. The first half is a Beginner's Guide on what it can do for teachers, while the second half dives into In-Depth Results, how I split workloads with a Mac Studio M4 Max, and five major pitfalls I ran into."
draft: false
maker: false
lang: en
translation_of: "2026-12-13-edgexpert-64gb-part1"
---

*This is an English version of my [original Chinese post](/posts/blog/2026-12-13-edgexpert-64gb-part1.html).*

Lately, while organizing several teaching materials and personal creative projects, fellow teachers kept asking me on the side: "If I don't want to be at the mercy of cloud quotas all the time, can a compact desktop machine on my desk actually run AI well?" As luck would have it, I got the chance to borrow an MSI EdgeXpert 64GB (powered by the NVIDIA GB10 chip) for hands-on testing. Instead of running polished official benchmark suites, I decided to put it through the wringer from start to finish with the actual projects I work on every day.

Full disclosure up front: this unit is on loan for testing, and this post is not sponsored! Also, because the vendor hasn't announced the official retail price for the 64GB version yet, I won't guess at pricing here—every number below comes straight from my own runs over the past few days. Since I tested quite a lot, I'll start the first half with a "Beginner's Guide for Teachers" without code or command-line instructions. Then, in the second half, we'll get into the In-Depth Results tables, how to divide work with a Mac Studio, and the frustrating failures I ran into along the way.

![Key Features sticker on the side of the outer box](/assets/blog/edgexpert-part1/box-sticker.webp)
*Feature sticker on the side of the box (this sticker is shared across the GB10 series and says 128GB; the loaner unit I tested is the 64GB version)*

## Beginner's Guide: What Can This Machine Do for Teachers?

Mention "64GB of memory" and "tokens per second," and a lot of teachers probably want to close the tab right away. Let's think about it differently:

You can picture a computer's **memory (RAM) as the size of your desk**. If your desk is too small, books spill onto the floor as soon as you open them, and larger documents or drawings won't fit at all. This machine has a massive 64GB desk (leaving about 55 GiB usable after system overhead), which lets you spread out an entire thick stack of curriculum materials—or even tens of thousands of words of text—all at once. As for **tok/s (tokens per second)** in spec sheets, **think of it simply as "how many word pieces the computer can write for you each second"**—the bigger the number, the faster it types out answers.

![Four-panel comic: the teacher compares memory to desk size; a tiny desk can't hold the books, a wide desk can](/assets/blog/edgexpert-part1/comic-memory-desk-en.webp)
*Comic: AI-generated (Google Gemini image model via Antigravity); dialogue added afterward*

For an everyday teacher, what can putting a "big desk" like this in your classroom or office actually help with? Here are a few concrete examples from what I just ran on it myself:

**1. Rewriting ultra-long teaching materials and debugging code right in the classroom**
I regularly write popular-science articles for publications—like *"Sharing Sound"* and *"Oxidation and Reduction"*—and when I need to rewrite them in a tone second-graders can understand, or organize and debug sample code for ESP32 hands-on lessons, free web-based AI tools often hit length limits. This machine easily handled a single **60,000-character** document for Q&A and got the answers right. Rewriting lessons and drafting quizzes can all happen right on your desk, with zero worry about data leaks or dropped internet connections.

**2. Supporting multiple student groups on one machine at the same time**
Many teachers wonder: if a school buys one high-end machine and only one person can use it, how do you run group projects? I tested **8 simultaneous connections firing prompts at once**, and the system stayed rock solid, delivering an average of 25 to 33 word pieces per second to each user—about as smooth as watching a computer type normally. Running a small-group hands-on session with one machine is completely doable.

**3. Illustrating children's stories and generating in-between frames (AI-generated)**
I write original stories for young children, which require plenty of illustrations and animation in-between frames. When using cloud services in the past, even renting an 80GB high-end GPU often meant waiting around with no available instances. On this machine, generating a single AI image takes as little as **12.0 seconds**; and even for heavy image-generation jobs that failed to spin up in the cloud, a small workaround let me smoothly output all 80 images locally.

**4. Snapping a quick photo and turning it into a 3D teaching asset in just over 2 minutes**
Technology classes often need visual diagrams of structures. Take my own RC car chassis, or everyday photos of a power drill, a bicycle, or a cat—feed a photo in, and in about **150 seconds (roughly two and a half minutes)** it automatically generates a full 3D model you can rotate from front to back in a web browser! Precision 3D-printed parts still belong in proper CAD software, of course, but for classroom visual aids, this is ridiculously convenient.

**5. Turning lesson recordings into transcripts fast—plus generating background music (AI-generated)**
After recording a teaching video or voice memo, the biggest chore is always adding subtitles and hunting for royalty-free music. I tested transcribing an **856-second (about 14-minute)** audio recording, and it finished the entire transcript in just 17.8 seconds. Generating a 120-second AI background music track took only 20.6 seconds, without burning a single cent of cloud credits.

**6. Running basic computer vision training noticeably fast**
If you want to introduce students to object detection in class or for a project (such as training a YOLO model to recognize specific parts), a run that used to take forever on a laptop or standard desktop wrapped up in just **45.0 seconds** here—fast enough to see results before the bell rings!

---

## Specs in One Sentence (A Quick Note Before the In-Depth Results)

Stepping into the technical side, here is the 64GB model's positioning in a single sentence: **compared to the 128GB version, it only differs in capacity—memory bandwidth and compute are essentially in the same tier!**

Here are the hardware numbers I measured myself: GPU memory read bandwidth hit **261.1 GB/s** (96% of the official 273 GB/s spec); half-precision floating-point compute measured **97.1 TFLOPS** for FP16, **97.7 TFLOPS** for BF16, and **198.8 TFLOPS** for FP8; idle GPU-only power draw was around 4.6 W (note: this is the chip telemetry reported by the OS, not wall-plug power, as I didn't have a power meter on hand). One small surprise: although the official website lists a Gen5 SSD, the loaner unit's box is labeled Gen4, and my benchmarks showed **3,746 MB/s** sequential read, **4,827 MB/s** sequential write, and ~446,000 IOPS 4K random read—definitely PCIe 4.0 class.

For most of the tests below, I used my daily driver **Mac Studio M4 Max 36GB** (hereafter "Studio") as the baseline, occasionally comparing against Colab A100 in the cloud. Each platform ran using its own standard, native stack: MLX/MPS on the Mac, and CUDA on the EdgeXpert.

---

## 1. LLMs: Scaling, Long Context, and a 15-Task Everyday Benchmark

**What I Tested**
First, I benchmarked a ladder of model sizes on the EdgeXpert—8B, 14B, 32B, 35B-A3B (MoE), and 70B—followed by 128K ultra-long context and 8-user concurrency. Then, rather than relying on off-the-shelf internet benchmarks, I pulled **15 everyday tasks** straight from my real projects (popular-science manuscripts, ESP32 examples, a Taiwan-terminology glossary, children's story drafts, and lesson plans) and compared the results against the Studio (the Studio skipped the 60,000-character long-document task, so it ran 14 tasks).

**Results**
Single-user scaling performance first (with the air intake unobstructed):
- **8B / 14B / 32B / 35B-A3B / 70B generation speeds**: **41.3 / 23.9 / 10.5 / 85.9 / 5.0 tok/s**, respectively.
- **Long context & limits**: `qwen3.6:35b-a3b` at 128K context used only 31 GB of memory, with a 46.9-second time-to-first-token and **61.3 tok/s** generation; meanwhile, `llama3.3:70b` hit a wall between 32K and 48K context (throwing errors outright at 48K).
- **8 concurrent users**: Running 8 simultaneous streams on 35B-A3B pushed aggregate throughput to **167 tok/s**, averaging **25–33 tok/s** per person.
- **vs. Studio**: On short prompts, the Studio held a slight edge in generation speed (94.3–95.4 vs. 86.9–89.3 tok/s, about 6–10% faster). However, when digesting a brand-new **7,219-token** long prompt, the EdgeXpert surged to **3,143.6 tok/s**—a full **2.1x faster** than the Studio's 1,517.0 tok/s!

Next, here are the results from my custom 15-task everyday benchmark (Ollama 0.40.21, all Q4_K_M quantized):

| Model / Machine | Avg Score | Completed | Generation (tok/s) | Prompt Eval (tok/s) | Total Time |
|---|---|---|---|---|---|
| qwen3:8b (EdgeXpert) | 77.8 | 14/15 | 40.2 | 3,423 | 3.2 min |
| **qwen3.6:35b-a3b (EdgeXpert)** | **84.6** | **15/15** | **109.6** | 2,202 | **2.6 min** |
| qwen3:32b (EdgeXpert) | 84.9 | 14/15 | 10.1 | 878 | 9.1 min |
| llama3.3:70b (EdgeXpert) | 71.2 | 14/15 | 4.8 | 372 | 21.0 min |
| qwen3.6:35b-a3b nvfp4 (Studio, 14 tasks) | 86.0 | 14/14 | 117.9 | — | 1.2 min |

*(Note: The 35B-A3B quantization format and story-task prompt token counts differed slightly between the two machines; each ran its best-suited variant.)*

Breaking down individual tasks, every model did well on reading quizzes, citation formatting, and ESP32 debugging (which I verified by running the code directly on MicroPython on my Mac)—except 70B, which scored 0 on the ESP32 counter task. Two nuanced tasks tripped up every model, though: **Taiwanese Mandarin terminology checking topped out at 57 points** (the biggest failure was missed detections—over half of common Mainland Chinese terms like 「打印」, 「點擊」, 「用戶」, 「算法」, and 「培訓」 slipped past every model, while 8B even "corrected" valid Taiwanese phrasing like 「通過檢查」); and **rewriting children's stories to remove character names topped out at 28 points**, either copying nearly verbatim or, in 8B's case, over-editing until only 4% of sentences kept names, leaving the subject missing altogether.

![Bar chart: generation speed Studio 95, EdgeXpert 88 tok/s; long prompt eval Studio 1,517, EdgeXpert 3,144 tok/s](/assets/blog/edgexpert-part1/llm-speed.webp)
*Same qwen3.6 35B model: token-by-token generation speeds are similar on both machines, but EdgeXpert is ~2.1x faster at reading long documents*

**My Takeaway**
On this 64GB machine, **the everyday sweet spot is clearly `qwen3.6:35b-a3b`**. It essentially ties 32B in quality while running more than 10x faster, and it was the only model to swallow the 60,000-character document and answer it accurately. Running 70B here is both slow and lowest-scoring—not worth it at all. As for fine-grained terminology checks, custom lookup scripts are still the way to go, and nuanced prose rewriting is still best left to large cloud models (like Claude / Antigravity).

---

## 2. AI Video Generation: Capable of Running Large Models, Though Time Is Still a Factor

**What I Tested**
I tested two open-source AI video generation models: the lighter `Wan2.2 5B` image-to-video model (compared against the Studio and Colab A100), and the heavyweight `Wan2.1 FLF2V 14B` 720P first-and-last-frame transition model.

**Results**
- **Wan2.2 5B**: At 704×704, 121 frames, and 10 steps, the EdgeXpert needed just **9.9 seconds** per step—**4.5x faster** than the Studio's 44.3 seconds! Pushing to a full 50-step render (while the intake vent was slightly blocked), the EdgeXpert took **778 seconds** (**1,417 seconds** at 1280×704), which is still ~3.7x slower than Colab A100's ~210 seconds. Quality-wise, both machines failed acceptance on 5B—props in the scene vanished out of thin air, a limitation of the model itself.
- **Wan2.1 14B 720P (40 steps)**: Once I cleared the air intake, step time improved from 219 seconds to **184 seconds**, completing the full denoising pass in **2 hours 05 minutes** (an A100 finishes in ~2,792 seconds including decoding, ~2.7x faster). I also discovered that letting the script decode immediately at the end caused an out-of-memory crash; splitting decoding into a separate mini-script solved it cleanly (taking just **111 seconds** and **4.7 GB**). *(All video content above is AI-generated.)*

![Bar chart: Wan2.2 5B and Wan2.1 14B times on EdgeXpert vs Colab A100, with 14B video frames at 3 to 4 seconds below](/assets/blog/edgexpert-part1/video-speed.webp)
*Top: video generation time (shorter is better); Bottom: spot-check frames at 3–4 seconds from the 14B video (AI-generated)*

**My Takeaway**
Compared to the Mac Studio, the EdgeXpert wins decisively at video generation, though comparing against a cloud A100 shows where its compute ceiling lies. If you want to queue up an AI-generated long clip overnight at zero marginal cost, this box handles it nicely. If you urgently need a clip for class tomorrow morning, renting a cloud A100 for a small fee still saves a lot of time.

---

## 3. AI Image Generation & In-Between Frames: Where 64GB Really Shines

**What I Tested**
I split image generation testing into two parts: first, a direct speed head-to-head against the Studio using `Z-Image-Turbo` (1024×1024, 9 steps, 4 images); second, a real production run of 80 in-between frames for my children's story project using `Qwen-Image-Edit-2509` (30 steps).

**Results**
- **Z-Image-Turbo**: The EdgeXpert loaded the model in 69.9 seconds, peaked at 23.3 GB, and averaged **12.0 seconds/image**. On the Studio, diffusers MPS took **52.7 seconds** per image (and trying `mflux` on the Studio failed three times in a row with Metal GPU Timeouts)—making the EdgeXpert **4.4x faster**!
- **80 children's story in-between frames**: This job normally requires an 80GB GPU on Colab, and for two straight days I couldn't get an instance allocated. I moved the workflow over to the EdgeXpert 64GB and got it running using a two-stage loading approach. Each image took **193 seconds** (down from 224 seconds when the intake was blocked—14% faster), and it smoothly produced **80/80 images**! After manual review, I culled 8 rejects and kept the rest for production. *(All images above are AI-generated.)*

![Left: woodworking benchtop generated by Z-Image-Turbo; center and right: two in-between frames for the children's story](/assets/blog/edgexpert-part1/imagegen.webp)
*Left: Z-Image-Turbo at 12 seconds per image; Center & Right: children's story in-between frames at ~193 seconds each (all AI-generated)*

**My Takeaway**
For routine image generation, the EdgeXpert is already several times faster than the Studio. What impressed me most, though, was its "bail-out capability"—when cloud 80GB GPUs refuse to spin up and your project is dead in the water, having a 64GB desk right in front of you so you can split stages and finish locally gives creators huge peace of mind.

---

## 4. Photo-to-3D: Real-World Tests—What Works and What Fails Miserably?

**What I Tested**
I started by comparing `Hunyuan3D 2.1` and `TRELLIS.2-4B` on official sample images, but official examples are always curated to perfection. To see what teachers can realistically get from casual snapshots, I gathered 11 everyday photos from Wikimedia Commons plus 5 photos from my own projects (RC car chassis, shell, robotic arm part, turntable, desk)—16 images total—ran them through `Hunyuan3D 2.1`, and manually inspected both front and side/back views. *(Note: the TRELLIS.2 run on these everyday photos failed due to a misconfigured weights path; it's back in the queue after a fix and will be covered in Part 2.)*

**Results**
On the official sample images, `Hunyuan3D 2.1` took about **150 seconds/object**, used **14.9 GB**, and produced tiny **1.2–1.5 MB** files with clean stability and legible text. `TRELLIS.2` took **140–305 seconds**, used **3.9–13.0 GB**, and produced **~40 MB** files with richer geometric detail, though sign text warped and occasional white artifacts appeared (possibly a configuration issue—still unconfirmed).

Across the 16 everyday photos in `Hunyuan3D 2.1` (~6 s background removal, ~86 s shape generation, ~64 s texturing, totaling ~**2.5 minutes** per photo at **14.9 GB** peak):
- **Good / Usable**: Chair, cat, bicycle, bronze statue, disassembled power drill (even a low-res thumbnail produced a complete shape), a bowl of noodles, and my own **RC car chassis** (motor and battery placement were accurate, with only minor gaps on the back/sides). A child's crayon doodle even turned into a cute 3D wireframe!
- **Mediocre / Off-track**: Four glass bottles turned into opaque plastic with blotchy stains due to transparency and reflections; background removal on a cluttered desk kept only two foreground cups and erased the entire desk; a full desk photo flattened into a slanted slab.
- **Outright Failures**: Whenever I **held a part in my hand** to photograph it (the robotic arm part and turntable), background removal fused my fingers right into the 3D mesh, turning hollow cutouts into a warped mess!

![Four-panel comic: a student holds a part in hand for photo-to-3D, the hand ends up in the model, and the teacher says to set the part on a table](/assets/blog/edgexpert-part1/comic-hand-in-3d-en.webp)
*Comic: AI-generated (Google Gemini image model via Antigravity); dialogue added afterward*

![Four-row comparison: original photo, background removed, 3D front, 3D side/back for chair, cat, bicycle, and statue](/assets/blog/edgexpert-part1/photo-to-3d.webp)
*Four successful Hunyuan3D 2.1 runs: Original | Cutout | 3D Front | 3D Side/Back. Photo credits (Wikimedia Commons): Cebu Wooden chair.jpg / QueenCityCebu / CC BY-SA 4.0; Red tabby sitting on a cat house.jpg / Roc0ast3r / CC0; Kellner bicycle side view.JPG / User:Javier Carro / CC BY-SA 4.0; Augustus Bronze X23322 NAMAthens.jpg / Jebulon / CC0*

**My Takeaway**
For classroom teaching materials, I really like **Hunyuan3D 2.1**—the files are barely over 1 MB, so dropping them into slides or web pages is effortless. Here are the photo-taking rules of thumb I put together for teachers and students:
1. One complete object per photo, fully in frame (chairs and bicycles both work great).
2. **Never let hands enter the frame!** Always set parts down on a table before shooting.
3. Keep the background clean, and avoid transparent or reflective materials (like glass bottles).
4. Simple structural parts like a chassis work fine as visual aids, but if you need to 3D-print precise or hollow functional parts, stick to CAD.

---

## 5. 3DGS Spatial Reconstruction: Blazing-Fast Preprocessing, Though the Studio Still Has Its Wins

**What I Tested**
For this batch, I used **1,278** real photos (1920×1440) I shot of a classroom to compare both machines on COLMAP (camera pose alignment), `gsplat` training (including depth regularization and a 7k-to-60k-step stress test), and `Brush 0.3.0` (15,000 steps on identical data and scoring) plus web export.

**Results**
- **COLMAP preprocessing**: EdgeXpert feature extraction took **88 seconds** on CPU and **41 seconds** on CUDA—4.2x and 8.9x faster than the Studio's 6.1 minutes. Sequential matching in CUDA took **3.4 minutes**, 7x faster than the Studio's 23.7 minutes. An interesting twist showed up during final reconstruction, though: EdgeXpert's slower CPU run (28.3 minutes) registered **1,114** images, while the **4.5-minute** CUDA run only registered **787** images!
- **3DGS quality & step count**: `gsplat` with depth regularization (G3, 30,000 steps) took **29.9 minutes**, peaked at ~**11.9 GB**, and achieved a PSNR of **20.70**—the best of all five runs (G1 hit 19.54, G2 hit 18.35). Pushing all the way to 60,000 steps (**75 minutes**), novel-view PSNR climbed from **18.84** at 7k steps → **20.76** at 30k → **21.29** at 60k, with no overfitting yet—though the curve makes clear that 30,000 steps is the value sweet spot.
- **Brush head-to-head**: Running `Brush 0.3.0` for 15,000 steps on both machines, the Studio finished in **16.9 minutes** (PSNR 20.19)—**1.6x faster** than the EdgeXpert's **27.0 minutes** (PSNR 20.11)! However, Brush on the Studio lacks `gsplat`'s depth regularization; meanwhile, `gsplat`'s exported PLY broke in the web viewer, so I still relied on Brush to export the final **26.6 MB** standalone web viewer file.

![Scatter plot: training time vs. PSNR across 3DGS configurations for the home economics classroom](/assets/blog/edgexpert-part1/3dgs-quality.webp)
*Same classroom photo set: training time (x-axis) vs. quality (y-axis, higher is better) across tools and settings*

**My Takeaway**
This round neatly debunks the myth that "more expensive or CUDA always wins everything." EdgeXpert flies through COLMAP preprocessing, yet CPU reconstruction wins when you want maximum photo registration; `gsplat` gives you fine-grained models with depth regularization, while the Mac Studio running Brush is actually faster when you just want a quick web walkthrough! Above all, no matter how many steps you train, your quality ceiling is set when you take the photos—fly the camera into an unphotographed corner and you'll hit a wall of floaters.

*Video (narrated in Chinese; the charts and numbers match this post):*

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/xVk_g7a0DOo" title="EdgeXpert 借測：照片轉 3D 與教室 3DGS" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

---

## 6. Training, Transcription, AI Music, and Voice Fine-Tuning

**What I Tested**
In the final batch, I tested my regular training and audio/video tools: YOLO11n baseline training (`coco128`, 20 epochs), Qwen3-8B LoRA fine-tuning (comparing `bf16` against memory-saving `QLoRA`), Qwen3-1.7B LoRA on both machines, Whisper transcription, ACE-Step 1.5 AI music generation, Round 4 of fine-tuning a TTS model on my own voice, and pause quality-control (QC) across 10 podcast episodes (65.5 minutes total).

**Results**
- **YOLO11n object detection training**: EdgeXpert finished in **45.0 seconds** (mAP50 0.763) vs. the Studio's 707.9 seconds (mAP50 0.706)—a massive **15.7x faster**!
- **8B LoRA fine-tuning**: With 64GB on tap, full `bf16` ran at **2.05 s/step** (22.8 GB)—actually faster than memory-saving QLoRA (**2.85 s/step**, 16.5 GB) with identical loss curves, meaning there's no reason to settle for QLoRA at 8B here. On 1.7B LoRA, the Studio completed in **129 seconds** (7.76 GB peak), while EdgeXpert hit a build error that still needs retesting.
- **Whisper transcription (856-second audio)**: EdgeXpert **17.8 seconds** (48.1x real-time) vs. Studio **18.1 seconds** (47.3x real-time)—a dead heat!
- **ACE-Step 1.5 AI music**: Generating a 120-second track took just **20.6 seconds** (~6x real-time, 11.6 GB, loudness -13.9 to -15.4 LUFS) with zero cloud quota spent (blind listening tests on audio quality are still pending).
- **Voice fine-tuning Round 4**: 600 update steps finished in **22.5 minutes** (previously, Round 3 at 360 steps on Colab A100 took ~80 minutes and stalled—different settings, of course, but the order-of-magnitude speedup is real). That said, evaluation still showed 3.0–4.8% word error rate and 0.63–0.697 speaker similarity, trailing the zero-shot baseline (2.0% WER, 0.764 similarity), so the hyperparameters still need work.
- **Podcast pause QC (10 episodes)**: Running in its default unbatched mode, the EdgeXpert took **338 seconds**, while the Studio's MLX version finished in **222 seconds** (**1.5x faster**), with virtually identical red/yellow/green flags (differing by only 1 yellow flag).

**My Takeaway**
The pattern is crystal clear: **for compute-heavy training workloads (YOLO, 8B LoRA, voice training) and AI music generation, the EdgeXpert is a powerhouse**. For lightweight tasks like transcription, both machines tie—and for tools deeply tuned for Apple Silicon MLX (like my podcast QC script), the Studio stays quieter and finishes faster!


*Video: training and voice tests (English narration, AI voice)*

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/csC0373J3bw" title="EdgeXpert 64GB Hands-on: Training &amp; Voice" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

---

## Summary: How Should the EdgeXpert 64GB and Mac Studio Split the Work?

After all these rounds, neither machine completely replaces the other. Sitting side by side on a desk, each has clear strengths. Here is the summary table (leaving untested cells blank rather than guessing):

| Benchmark | EdgeXpert 64GB | Mac Studio M4 Max 36GB | Winner / Workload Split |
|---|---|---|---|
| LLM Short Prompt Generation (35B-A3B) | 85.9–89.3 tok/s | 94.3–95.4 tok/s | Studio slight edge (6–10%) |
| LLM Long Prompt Eval (7,219 tokens) | **3,143.6 tok/s** | 1,517.0 tok/s | **EdgeXpert 2.1x faster** |
| Z-Image-Turbo Image Gen (AI-generated) | **12.0 s/image** | 52.7 s/image | **EdgeXpert 4.4x faster** |
| Wan2.2 5B Image-to-Video (10 steps) | **9.9 s/step** | 44.3 s/step | **EdgeXpert 4.5x faster** |
| YOLO11n Training (20 epochs) | **45.0 s** | 707.9 s | **EdgeXpert 15.7x faster** |
| Whisper Transcription (856 s audio) | 17.8 s | 18.1 s | Tie (use whichever is free) |
| COLMAP Feature Extraction (1,278 images) | **41 s (CUDA)** | 6.1 min (CPU) | **EdgeXpert 8.9x faster** |
| 3DGS Brush Training (15,000 steps) | 27.0 min | **16.9 min** | **Studio 1.6x faster** |
| Podcast Pause QC (10 episodes) | 338 s | **222 s (MLX)** | **Studio 1.5x faster** |
| 8B bf16 LoRA / Photo-to-3D / AI Music | Ran smoothly | Not tested (Photo-to-3D requires CUDA extensions) | **EdgeXpert CUDA turf** |

My day-to-day division of labor looks like this: everyday writing, quick Q&A, podcast QC, and Brush 3DGS stay on the whisper-quiet **Mac Studio**. Whenever a job involves digesting massive documents, multi-user sessions, image generation, Photo-to-3D, YOLO training, or model fine-tuning, it all goes straight to the **EdgeXpert 64GB**. And if I urgently need a 14B high-res AI video clip, spinning up a Colab A100 (~2.7x faster than EdgeXpert) is still the most practical move.

---

## Lessons Learned: Five Pitfalls I Ran Into

I always feel the failures are the most valuable part of a write-up. Here are five real traps I hit over the past few days, so teachers planning to use a machine like this can steer clear of them:

**1. Blocking the air intake quietly slashes compute by nearly 20%**
At first, I set the unit on my desk without noticing some clutter sitting right in front of the air intake. During a 30-minute burn-in test, compute dropped to 78.4 TFLOPS in the last 5 minutes, temperatures climbed to 90°C, clocks throttled down to 1,700 MHz, and power hovered at 54–61 W. Once I cleared the clutter and retested, clocks bounced right back to 2,090 MHz at 88 W, temperatures dropped to 84°C, and compute jumped to **93.9 TFLOPS (+19.8%)**—speeding up image generation and 14B video steps by 14–16% as well (LLM token generation barely budged, since that's memory-bandwidth bound). Whatever you do, keep the intake and airflow path completely clear!

![Four-panel comic: books piled against the mini PC block its air intake and it slows down; the teacher spots it, the books are moved, and speed returns](/assets/blog/edgexpert-part1/comic-blocked-vent-en.webp)
*Comic: AI-generated (Google Gemini image model via Antigravity); dialogue added afterward*

**2. Cramming a 120B elephant into the living room froze the system for 14 minutes**
Seeing 64GB of memory (~55 GiB usable), I got curious and tried loading the ~65 GB `gpt-oss:120b` model. Without any warning prompt, the entire machine froze completely unresponsive for about **14 minutes** until the kernel's out-of-memory killer finally stepped in and recovered it. Similarly, pushing 70B context to 48K threw an immediate HTTP 500 error. Even a big desk has edges—don't force-fit models that exceed usable memory.

**3. Two hours into a 14B video render, the final decode step blew up memory**
On the Wan2.1 14B first-and-last-frame video run, denoising cruised along smoothly for 2 hours 05 minutes—only to crash with an out-of-memory error at the very last image-decoding step, nearly wasting the whole run. Splitting decoding out into its own standalone script revealed it only needed 111 seconds and 4.7 GB. For memory-hungry pipelines, staging tasks in separate steps is far safer than loading everything at once.

**4. The 3DGS scene looked great locally—then turned into green fog on the web**
`gsplat` produced a sharp 3DGS classroom model locally, but when exported to the web player, the entire room dissolved into an unusable sea of green fog! Re-exporting a 26.6 MB web bundle through Brush fixed it completely. Also, if an automated camera path flies into an angle you never photographed, the screen fills with noise—and before publishing any classroom scan, check every frame around the edges for blurry bystanders or readable background text that should be blurred out.

**5. Reinstall snags, compiler headers—and keep your hands out of the shot!**
Making the dedicated boot drive on a Mac (writing the 11 GB image took ~4 min 40 s) brought 5 minor setup snags before I even started. After the fresh install, my 1.7B LoRA test aborted immediately because missing development headers caused `triton` to fail compiling `driver.c` (I still need to fix the environment and retest). And in Photo-to-3D, holding parts in my hand at first made the model fuse my fingers directly onto the parts. Remember to tell students: **put the object on a table, and keep your hands completely out of the frame!**

![Bar chart: step times with blocked vs. clear air intake—14B video 219→184 s, story frames 224→193 s](/assets/blog/edgexpert-part1/vent.webp)
*With the air intake blocked, the exact same jobs run 14–16% slower*

---

## Still Running & Closing Thoughts

As I wrap up this post, a few more jobs are **still running on the loaner unit and will be covered in Part 2**: hands-on training with my own **YOLO project dataset**, **kids-story LoRA** fine-tuning, a **new 3D model** comparison with the fixed weights path, full **local image-generation checks**, and benchmarks on **next-generation LLMs**, plus the remaining blind listening and side-by-side tests.

Overall, a desktop machine like the MSI EdgeXpert 64GB genuinely brings workloads that used to require renting big cloud GPUs right back onto a teacher's desk. Once the remaining jobs finish running, I'll share the complete final results in the next post. If there are specific classroom or maker workflows you'd like to see tested on this box, drop a comment below and let me know!

*Part 2 is out: [cooling, setup pitfalls, and local image generation checked by three AI inspectors](/posts/blog/2026-12-14-edgexpert-64gb-review-part2-en.html)*
