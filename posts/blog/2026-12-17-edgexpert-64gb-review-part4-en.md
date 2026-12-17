---
title: "[Lab Notes] Testing a Loaner MSI EdgeXpert 64GB (Part 4): ROS 2 Robot Simulation, Isaac Sim, and Whether World Models Can Become 3D"
date: 2026-12-17T21:30:00+08:00
author: "Henry Chao"
cover: "/assets/blog/cover-edgexpert-part4.jpg"
category: "專案分享"
tags: ["EdgeXpert", "NVIDIA GB10", "ROS 2", "Gazebo", "Isaac Sim", "World Models", "3DGS"]
level: "⭐⭐ Intermediate"
hours: "~15 min read"
excerpt: "On my last day with the borrowed MSI EdgeXpert 64GB, I moved my own quadruped robot into ROS 2 and Gazebo, benchmarked Isaac Sim 5.1, tested Matrix-Game 2.0 and V-JEPA 2, and checked whether world-model footage can actually be rebuilt into 3D."
lang: en
translation_of: "2026-12-17-edgexpert-64gb-part4"
draft: false
maker: false
---

*中文版：[閱讀中文版](/posts/blog/2026-12-17-edgexpert-64gb-part4.html)*

*This is part 4 of the series. Earlier: [Part 1](/posts/blog/2026-12-14-edgexpert-64gb-review-part1-en.html), [Part 2](/posts/blog/2026-12-14-edgexpert-64gb-review-part2-en.html), [Part 3](/posts/blog/2026-12-15-edgexpert-64gb-review-part3-en.html)*

First, the usual upfront note: this MSI EdgeXpert 64GB (NVIDIA GB10) is on loan for testing—it is not a sponsored post, and since the official price of the 64GB version has not been announced, I won't guess at it.

December 17 was my last day before returning the machine, so I decided to push through two big items I had been itching to try: robot simulation and world models. By the end of the night, I had moved my own small quadruped robot into ROS 2 and Gazebo, benchmarked NVIDIA Isaac Sim 5.1, run two world models (Matrix-Game 2.0 and V-JEPA 2), and even put together Episode 9 of the test video series.

As always, if you teach tech or build projects with students, you don't need to jump straight into terminal logs. Let's start with a quick plain-English walkthrough before we get into the numbers and every pitfall I stepped in along the way.

## Beginner's Guide

### What Is Robot Simulation, and Why Run It on a Computer First?

Think of robot simulation like practicing driving in a video game before taking a real car onto the road.

If you build a small walking robot with cheap hobby servos in class and test every new walking pattern straight on the real hardware, you quickly find out how expensive "trial and error" gets. A leg jams, two feet fight each other, a servo overheats, and suddenly you're spending half the period swapping out stripped gears instead of tuning code.

In a simulator, you get a virtual robot inside a virtual room with gravity, friction, and sensors. You can crash it, make it slip, or change how stiff its joints are a hundred times in an afternoon—and nothing catches fire. Once the movement looks sensible on screen, you send the exact same commands to the real robot.

### How ROS 2 and Gazebo Split the Work

People often lump ROS 2 and Gazebo together, so it helps to think of them as two different jobs:

- **ROS 2 is the post office inside the robot.** The brain, the sensors, the camera, and the motor drivers don't talk directly in one giant tangled script. Each part is a small independent worker sending messages to named mailboxes. That way, whether a message comes from a real sensor or a virtual one, the rest of the robot handles it the exact same way.
- **Gazebo is the physics test track.** It doesn't decide where the robot wants to walk; it only calculates what happens when joints turn, feet hit the floor, and a virtual camera looks forward under gravity and friction.

Connect the post office to the test track, and your control code can drive a simulated robot today and a real robot tomorrow without rewriting the whole system.

### What Is a World Model? Think of "a Painter Who Keeps Going"

A world model sounds like it builds a 3D world in the computer, right? Not quite.

Think of a world model as **a painter who keeps painting what you should see next**. You hand the painter a starting photo—say, a street or a courtyard—and press keys to walk forward or turn the camera. Frame by frame, the painter invents the next image from what it learned during training.

That's the catch: **looking 3D is not the same as being 3D.** Because the painter doesn't keep a true 3D map in memory, if you turn away and turn back, the tree or doorway might quietly shift or turn into something else entirely. It looks like a playable 3D game while you're moving, but underneath it's still a stack of flat painted frames.

### The One-Sentence Conclusion

This machine works well as both a robot simulator and a world-model lab: simulation already matches my lightweight test bench closely, though matching the real robot still has a way to go—and world models can be stitched into 3D if you orbit carefully, except what you rebuild is a place the AI imagined, not the real place in the photo.

## Watch the Episode

Here is Episode 9 covering the whole test (a heads-up: the English narration uses the AI voice "Andrew," not my own voice, and the world-model and 3D reconstruction clips are AI-generated):

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;"><iframe style="position:absolute;inset:0;width:100%;height:100%" src="https://www.youtube.com/embed/EsQfoFteTGs" title="EdgeXpert 64GB Hands-on | ROS 2 Robot Simulation and World Models" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>

## In-Depth Results

Now let's get into the actual versions, data flow, numbers, and all the things that broke before they worked.

### 1. ROS 2 Jazzy + Gazebo Harmonic Setup (and Two Early Pitfalls)

Installation on Ubuntu 24.04.5 (aarch64) was surprisingly painless. The official ROS 2 apt repository already ships ARM64 packages, so installing `ros-jazzy-ros-base` (0.11.0), `ros-jazzy-rclpy` (7.1.13), `ros-jazzy-ros-gz-bridge` (1.0.25), and Gazebo Harmonic (`gz-sim` 8, via `ros-jazzy-gz-sim-vendor` 0.0.13, using the DART physics engine)—262 `ros-jazzy` packages in total—took **5 minutes and 40 seconds**.

Before touching my own robot, I ran a small two-wheeled car demo (`ros2sim/run_demo.sh`) where `drive_record.py` sends velocity commands and records the simulated camera at the same time. It ran for 60 seconds at a real-time factor of **1.0** when capped to real time, or **2x to 5x** uncapped.

![First demo: a small car driving in Gazebo while streaming its simulated camera back through ROS 2 (simulator render).](/assets/blog/edgexpert-part4/car-camera.webp)
*First demo: a small car driving in Gazebo while streaming its simulated camera back through ROS 2 (simulator render).*

Two pitfalls showed up right away on this simple demo:

1. **Silent CPU rendering over SSH:** When running over SSH, my user account didn't have permission for `/dev/dri`. Gazebo didn't crash—it just printed a single `libEGL Permission denied` warning in the log and quietly fell back to CPU software rendering while still outputting frames. I temporarily granted access with `sudo setfacl -m u:user:rw /dev/dri/renderD128 /dev/dri/card0 /dev/dri/card1` (which resets on reboot, and I removed it with `setfacl -x` before returning the machine).
2. **Zombie bridge tripling the camera stream:** If you launch `ros2 run ros_gz_bridge parameter_bridge ...` in the background and later run `kill $!`, you only kill the `ros2 run` wrapper. The actual bridge process stays alive! On the next run, both bridges publish the same stream—my overhead camera suddenly received **1,769 frames** in one go, about three times what it should have. The fix is simple: invoke `/opt/ros/jazzy/lib/ros_gz_bridge/parameter_bridge` directly and always kill by exact PID (never use `pkill -f`).

### 2. Moving My Quadruped Robot Into ROS 2 + Gazebo

Next came the real test: my own small quadruped robot (two SG90 hobby servos per leg for hip and knee, 8 servos total, driven by a PCA9685 board). I already had a lightweight MuJoCo test bench (`robot.py`) and a real-hardware gait script (`gait.py`).

Instead of rewriting the gait logic for ROS 2, I wanted Gazebo to replay the **exact** strings my real robot sends to its servo driver board. Here is how the pipeline works:

- `export.py` reads the robot parameters from MuJoCo and generates a Gazebo SDF world: a ground plane with 2 cm stripes, 4 blocks in front, an overhead camera (`/cam/overview`), a head camera (`/quad/cam`), 8 joint command topics (`/quad/<leg>_<h|k>`), odometry (`/quad/odom`), and joint states (`/quad/joint_state`).
- `gait.py --dry` prints the real servo command lines (for example, `m 120 0:95 4:80 ...`, meaning duration in milliseconds plus PCA9685 channel:angle).
- `cmd_player.py` publishes those lines onto `/quad/servo_cmd` (`std_msgs/String`) at the real robot's pacing (`ms × 1.125 + 14 ms` per line).
- `servo_bridge.py` (with `servo_map.py`) converts servo angles into joint radians, interpolates at **100 Hz**, and publishes to the 8 Gazebo joint topics.

I ran a frame-by-frame comparison between `servo_map.py` and the MuJoCo bench's `lines_to_frames`: **zero** difference. And if I later want ROS 2 to drive the physical quadruped directly, I only need to swap out `servo_bridge.py` for a node that forwards `/quad/servo_cmd` to the microcontroller board over TCP port 23 (for an XIAO ESP32-S3 you could also use micro-ROS, or relay via PC for an AMB82).

![My quadruped robot replaying the real gait commands in Gazebo via ROS 2 across four moves (simulator render).](/assets/blog/edgexpert-part4/quad-replay.webp)
*My quadruped robot replaying the real gait commands in Gazebo via ROS 2 across four moves (simulator render).*

On synthetic gait playback (precomputed MuJoCo trajectories), the GB10 ran at a real-time factor of about **1.0**, using roughly **1.9 CPU cores**, **0.7 GB of RAM**, and **under 1% GPU**.

#### The Biggest Pitfall: Why the Quadruped Only Walked Halfway

On the very first run, the robot's legs moved, the joint tracking error was within **1°**, kinematics matched across all four legs, and `gait.py` inverse kinematics matched `robot.py`. Yet the robot barely moved—only about **one-third** of the planned distance!

My first instinct was completely backwards: I cranked foot friction up to **10** to force it forward. With synthetic 8-cycle walking, that got it to **100.7 mm** (versus **113.6 mm** in MuJoCo), which fooled me for a moment—until I replayed the real-hardware commands and the X-pattern forward gait still only reached **10.1 mm** instead of **40.1 mm**. (Yep, classic "patch the symptom, ignore the cause" XD.)

The real culprit was the **servo model**. In v1, I used `JointPositionController` in velocity mode. That made the joints way too stiff: even a tiny tracking error made the joint push at full force, so the four legs fought each other and the feet slipped across the floor.

In v2, I switched to **torque-mode PID** using the exact same parameters as my MuJoCo bench:
- `p_gain` = stall torque / 8° = **1.2605 N·m/rad**
- `i = 0`, `d = 0`
- Output torque limit = **±0.176 N·m** (the SG90 stall torque)
- Joint damping = **0.006**
- Foot friction back to a realistic **1.0**

Once the virtual servos became as "soft" as real SG90s, the distance snapped right into line—no fake friction hack needed.

![Forward distance comparison after switching from stiff velocity-mode servos to soft torque-mode servos matching MuJoCo.](/assets/blog/edgexpert-part4/servo-en.webp)
*Forward distance comparison after switching from stiff velocity-mode servos to soft torque-mode servos matching MuJoCo.*

#### Distance Comparison: Gazebo + ROS 2 vs. MuJoCo vs. Real Hardware

Here are all five v2 cases on the GB10 (running at a real-time factor of ~1.0):

| Case | Command | MuJoCo | Gazebo + ROS 2 | Real Robot (Yoga Mat) |
|---|---|---|---|---|
| Synthetic gait 8 cycles | — | 113.6 mm | 107.3 mm (lateral drift 0.4 mm, yaw 0.3°) | — |
| X-pattern forward 4 cycles (`walk 4 10 11`) | 40 mm | 40.1 mm | 36.7 mm | ~65 mm |
| 20° yaw forward (`YAWOFF=20 walk 4 14 11`) | 56 mm | 50.6 mm | 53.0 mm | ~90 mm, yaw +7° |
| 20° yaw backward (`walk 4 -14 11`) | −56 mm | −50.0 mm | −53.0 mm | ~−100 mm, yaw +14° |
| In-place clockwise turn (`turn 3 -9 11`) | −27° | −21.4° | −23.8° | Not tested (earlier −36° command gave −27°) |

*(Note: I originally wanted `turn 3 -12 11`, which the current `gait.py` inverse kinematics blocks because the front-right shin tilt hits −17.8°, exceeding the ±16° limit, so I used −9° instead.)*

![Distance comparison across the four real-hardware command sets in Gazebo + ROS 2 and MuJoCo.](/assets/blog/edgexpert-part4/dist-en.webp)
*Distance comparison across the four real-hardware command sets in Gazebo + ROS 2 and MuJoCo.*

Two honest takeaways from that table:
1. **Gazebo + ROS 2 and MuJoCo agree within 10%**, and both stay close to the commanded distances.
2. **The real robot on a yoga mat went about 60% farther than both simulators** and drifted sideways (+7° and +14° yaw). From an earlier check, I know the angled camera used to measure the real runs overestimates distance by about **20%**; the remaining difference is still unexplained. And the sideways drift never shows up in simulation because the simulated robot is perfectly symmetric, whereas a real servo build always has slight mechanical tolerances and uneven foot contact.

### 3. Can You Just Run ROS 2 + Gazebo on a Mac?

Because I often develop on an Apple Silicon MacBook Pro, I tested RoboStack (`conda-forge` + `robostack-jazzy` via `micromamba`, Python 3.11) on `osx-arm64` to see if I could skip Linux altogether.

Installing ROS 2 Jazzy, `ros_gz_bridge` (1.0.25), and `gz-sim8` (8.16; printed 8.6.0 at runtime) took **8 minutes** and **2.9 GB**. The Gazebo 8 server actually ran the exact same SDF world fine at a real-time factor of **0.93 to 0.99**, and standalone `rclpy` Python nodes worked.

Then it hit a wall:
- `ros2 topic list` froze completely and ignored `SIGTERM` (requiring `kill -9`).
- The Gazebo-to-ROS 2 bridge delivered zero odometry and zero camera frames over **3 minutes** (I did not dig into the root cause).

So my practical advice for teachers and makers: **MuJoCo runs great on a Mac, but if you want ROS 2 + Gazebo, stick to Linux (like the GB10).**

### 4. NVIDIA Isaac Sim 5.1 on ARM64

Yes, Isaac Sim 5.1.0 has an official ARM64 Docker image (`nvcr.io/nvidia/isaac-sim:5.1.0`). Uncompressed it is **30 GB** (**10.1 GB** compressed), and surprisingly it finished downloading in about an hour. Note that you have to explicitly accept the NVIDIA EULA (`ACCEPT_EULA=Y`) yourself; I set telemetry/privacy consent to `N`.

The benchmark scene dropped **108 boxes and balls** into a pile with the ROS 2 Jazzy bridge (`isaacsim.ros2.bridge`) enabled.

![108 boxes and balls dropping and stacking in Isaac Sim 5.1 (simulator render).](/assets/blog/edgexpert-part4/isaac-render.webp)
*108 boxes and balls dropping and stacking in Isaac Sim 5.1 (simulator render).*

Startup took **16.9 seconds**. Once running:
- **Physics only:** **72.8 steps/s**
- **Physics + rendering + saving 150 frames:** **15.1 steps/s** (600 steps in **39.9 seconds**), with GPU utilization around **82%**.

![Isaac Sim 5.1 throughput: pure physics steps per second vs. physics with rendering and frame saving.](/assets/blog/edgexpert-part4/isaac-speed-en.webp)
*Isaac Sim 5.1 throughput: pure physics steps per second vs. physics with rendering and frame saving.*

Two rough edges to watch out for:
1. On the first run, the container (running as `root`) hit a `PermissionError` trying to write `/out/frames` on the host-mounted directory—opening permissions (`chmod 777` on `out` and `cache`) fixed it.
2. Inside the container, `isaacsim.ros2.bridge` loaded and `rclpy` worked, **but `ros2 topic hz` on the host received nothing from `/isaac/cam`**. My guess is a DDS shared-memory transport mismatch between container and host (testing `--ipc host` or forcing UDP would be the next step), though I ran out of time to verify it.

For project selection: **Isaac Sim is way too heavy for a small classroom robot.** Keep lightweight robotics in MuJoCo (for tuning) or ROS 2 + Gazebo (when you need cameras, MoveIt 2 for an MG995 arm, or shared code with real hardware), and save Isaac Sim for photorealistic rendering or massive parallel RL training.

### 5. World Models: Matrix-Game 2.0 and V-JEPA 2

On the world-model side, I tested two very different models:

#### Matrix-Game 2.0 (Interactive Video Generation)
Matrix-Game 2.0 (from Skywork, MIT licensed; universal `base_distilled_model`, **13 GB** weights) takes a single image plus keyboard/mouse inputs (WASD + camera turning) and generates video frame by frame.

One compatibility hurdle on the GB10: `flash_attn` wouldn't compile on ARM64 + CUDA 13. Instead of rewriting the repo, I wrote a tiny compatibility shim (`PYTHONPATH` override) that routes those calls to PyTorch's built-in SDPA attention (PyTorch 2.14.1+cu130), with a measured numerical difference of **0.004**, allowing the original inference script to run untouched.

Generating **597 frames** (about **50 seconds** at 12 fps, **640×352**) took **4 minutes and 26 seconds** (**9 minutes and 18 seconds** on the very first run with compilation), hitting **21 GB** peak memory and roughly **73% GPU** utilization.

On the official snowy landscape demo image, it steers along nicely like a video game. Then I gave it a photo of my own workshop. For the first couple of seconds, the workbench by the window stayed recognizable—and then, a few seconds after walking forward, **the camera walked straight through the window into a forest** and stayed outdoors for the rest of the clip!

![Matrix-Game 2.0 starting from a workshop photo and walking right out through the window into a forest seconds later (AI-generated).](/assets/blog/edgexpert-part4/mg-workshop-en.webp)
*Matrix-Game 2.0 starting from a workshop photo and walking right out through the window into a forest seconds later (AI-generated).*

That is the classic failure mode of world models: **drift**. Because it was trained mostly on outdoor game footage, an indoor workshop gets pulled right back into the outdoor scenes the model knows best. (For obvious reasons, I'm only keeping generated videos locally for research and marking any screenshots clearly as AI-generated.)

#### V-JEPA 2 (Action Understanding)
Meta's **V-JEPA 2** (`facebook/vjepa2-vitl-fpc16-256-ssv2`, **375 million** parameters, **1.4 GB** weights) works in the opposite direction: instead of painting frames, it takes a 16-frame video clip and predicts what action happened.

It loaded in **0.6 seconds** and ran inference in **72–78 ms** per clip (**831 ms** on the first warmup clip) using only **0.85 GB** of GPU memory. Just for fun, I fed it my Gazebo car recording—it labeled the overhead clip as *"two objects colliding and bouncing apart"* with a confidence of **0.832**. Fast and light enough to experiment with alongside small robotics clips.

### 6. Can World-Model Footage Be Rebuilt Into 3D?

Here is the experiment I was most curious about: if Matrix-Game 2.0 generates a 50-second walkthrough from a single photo, can we feed those frames into the exact same 3D Gaussian Splatting (3DGS) pipeline from Part 3 and get a real, explorable 3D scene?

To keep the test fair—since the model might have seen its own snow demo image during training—I grabbed real tourist photos of landmarks in Taiwan from Wikimedia Commons (training data isn't public so I can't rule out overlap 100%, but these are far less likely to be memorized): the **Taipei Confucius Temple** main courtyard (with visitors blurred out), plus the **old tree** and **garden pond** at Lukang Longshan Temple.

![Input image: Taipei Confucius Temple main courtyard (Wikimedia Commons, Zairon, CC BY-SA 4.0, visitors blurred).](/assets/blog/edgexpert-part4/confucius-input-en.webp)
*Input image: Taipei Confucius Temple main courtyard (Wikimedia Commons, Zairon, CC BY-SA 4.0, visitors blurred).*

The reconstruction pipeline matched Part 3:
1. Skip the first 15 frames and sample 1 every 2 frames → **291 frames** per clip.
2. Run CUDA-compiled **COLMAP 4.3** (single PINHOLE camera, `sequential_matcher` with overlap 15) and pick the largest registered model (~1–3 minutes; snow took 178 s).
3. Train **gsplat 1.6.0** for **7,000 steps**, holding out 1 of every 8 frames for validation (~2 minutes; snow took 117 s).

#### Round 1: Official Random Actions
First, I used Matrix-Game 2.0's official action sequence (`Bench_actions_universal`), which mixes walking forward, strafing, and turning every 12 frames.

- **Snow (official demo):** Only **94 / 291 (32%)** frames registered into the main model (spanning just ~6 seconds in the middle; the rest fragmented into 8 pieces, 7,776 sparse points, 0.85 px reprojection error). PSNR 19.4 / SSIM 0.686 / LPIPS 0.227. When rendered along an automatic tour path, the camera quickly drifted out of bounds into black and gray holes.
- **Taipei Confucius Temple:** Much better—regular walls and courtyard geometry helped **213 / 291 (73%)** frames register, staying in the courtyard for about 37 seconds before climbing onto the roof and staring at roof tiles. PSNR 19.5 / SSIM 0.731 / LPIPS 0.243.
- **Lukang Longshan Temple Old Tree:** Only **59 / 291 (20%)** registered (1–11 s). At 10 seconds it walked straight into the tree trunk, and from 30 seconds onward the screen went almost completely black. PSNR 21.2 / SSIM 0.711 / LPIPS 0.141.
- **Lukang Longshan Temple Pond:** **120 / 291 (41%)** registered, scoring **PSNR 25.4 / SSIM 0.852 / LPIPS 0.242**—the highest PSNR of the entire experiment! Wait—why?!

#### The PSNR Trap
Let's check that Lukang pond score frame by frame. At 10 seconds it still resembled the garden; by 20 seconds it morphed into a cartoon jungle; after 30 seconds the whole frame went dark and warped. And **those 120 registered frames (30–50 s) were the dark, warped tail end!** Dark, low-contrast frames are trivial for 3DGS to predict accurately, which inflated PSNR to **25.4** (even higher than my real phone scan in Part 3 at **20.7** across **1,114 / 1,278** frames = **87%**!).

![3DGS PSNR scores across scenes: the Lukang pond run scored highest (25.4) only because COLMAP registered the darkened, warped tail end of the AI-generated video.](/assets/blog/edgexpert-part4/psnr-en.webp)
*3DGS PSNR scores across scenes: the Lukang pond run scored highest (25.4) only because COLMAP registered the darkened, warped tail end of the AI-generated video.*

So here is a rule to remember if you evaluate 3DGS: **never look at PSNR alone.** Always pair it with (1) what percentage of frames registered into one model, and (2) whether the frames still show the actual scene you started with.

#### Round 2: Orbit Actions ("Walk Around Like Holding a Phone")
The official actions failed mostly because they kept marching straight into trees and walls. What if we replace the action script with a steady orbit—holding **strafe-left** the whole time while turning the camera **right** (slow at **0.05** and fast at **0.1**, matching the official test value)? That's the exact circular motion 3D reconstruction loves.

![AI-generated frames from Matrix-Game 2.0 when steered with a continuous strafe-left + turn-right orbit (AI-generated).](/assets/blog/edgexpert-part4/orbit-en.webp)
*AI-generated frames from Matrix-Game 2.0 when steered with a continuous strafe-left + turn-right orbit (AI-generated).*

Here is the full comparison:

| Scene & Action | Registered in Main Model | PSNR / SSIM / LPIPS | What Happened in the Frames |
|---|---|---|---|
| Snow (official random) | 94 / 291 (32%) | 19.4 / 0.686 / 0.227 | Only ~6 s in the middle |
| Confucius Temple (official random) | 213 / 291 (73%) | 19.5 / 0.731 / 0.243 | Courtyard for 37 s, then climbed onto roof |
| Lukang Old Tree (official random) | 59 / 291 (20%) | 21.2 / 0.711 / 0.141 | Into tree trunk after 10 s, near black at 30 s |
| Lukang Pond (official random) | 120 / 291 (41%) | **25.4** / 0.852 / 0.242 | Cartoon jungle at 20 s; registered dark 30–50 s tail (false high score) |
| **Confucius Temple (orbit slow 0.05)** | **291 / 291 (100%)** | 19.0 / 0.616 / 0.346 | After 9 s, morphed into a garden with mountains |
| Confucius Temple (orbit fast 0.1) | 157 / 291 (54%) | 18.9 / 0.557 / 0.333 | Turned into a Japanese wooden house spinning up close |
| **Lukang Old Tree (orbit slow 0.05)** | **291 / 291 (100%)** | 19.9 / 0.630 / 0.353 | Morphed into a wooden house on white sand |
| **Lukang Old Tree (orbit fast 0.1)** | **291 / 291 (100%)** | 18.2 / 0.619 / 0.405 | Morphed into a Japanese wooden house corridor |
| *Real phone capture (Part 3)* | *1,114 / 1,278 (87%)* | *20.7 / 0.838 / 0.360* | *30k steps w/ depth reg — true real-world scene* |

Three out of four orbit runs hit **100% registration**—higher than real phone footage! And when re-rendered along the 3DGS camera path, the result is smooth with zero holes.

![Left: AI-generated world-model frames; right: re-rendered frames from the 3D Gaussian Splatting model rebuilt from those frames (AI-generated).](/assets/blog/edgexpert-part4/wm-vs-3dgs-en.webp)
*Left: AI-generated world-model frames; right: re-rendered frames from the 3D Gaussian Splatting model rebuilt from those frames (AI-generated).*

Just look closely at what got rebuilt: after roughly 9 seconds of orbiting, the Taipei Confucius Temple morphed into a totally different garden with mountains, and Lukang's old tree became a Japanese wooden house on white sand. **100% registration only proves the AI's imagined world stayed consistent enough with itself for COLMAP to stitch together—not that it preserved the real landmark in the photo.**

### 7. Practical Tips

If you want to try any of these workflows yourself—or bring them into a classroom—here is my short checklist:

- **For small robot projects:** Tune your kinematics and gait in a lightweight bench like MuJoCo first (which also runs nicely on a Mac). Move to ROS 2 + Gazebo on Linux when you want simulated cameras, teleop, or shared code with real hardware—and **make sure your virtual servos are as soft as your real ones**.
- **To scan a real classroom or landmark into 3D:** Do not use Matrix-Game 2.0. Even with geometric walls like a classroom, the AI will invent desk counts and walk out windows. Walk around the real room with a phone and run the Part 3 pipeline. (For a true real-scene-from-single-photo workflow, you would need a model with explicit 3D memory or direct 3D output, whose versions and licenses I haven't tested here.)
- **To create an imaginary 3D space that doesn't exist:** World model + steady orbit + 3DGS actually works nicely!

## Image Credits and AI Disclosures

- **Simulator renders:** Car demo, quadruped replay, and Isaac Sim 5.1 renders were generated directly by Gazebo Harmonic and NVIDIA Isaac Sim 5.1.
- **AI-generated visuals:** All Matrix-Game 2.0 frames (workshop, snow, Confucius Temple, Lukang Longshan Temple) and the 3D Gaussian Splatting renders rebuilt from them are **AI-generated** locally on the test machine.
- **Wikimedia Commons input photos:**
  - `File:Taipeh Konfuziustempel Haupthof 1.jpg` | Author: Zairon | License: CC BY-SA 4.0 | [https://commons.wikimedia.org/wiki/File:Taipeh_Konfuziustempel_Haupthof_1.jpg](https://commons.wikimedia.org/wiki/File:Taipeh_Konfuziustempel_Haupthof_1.jpg) *(visitors in the courtyard blurred out in our test input)*
  - `File:鹿港龍山寺 中埕 老樹 Lukang Longshan Temple - panoramio.jpg` | Author: Foxy Who \(^∀^)/ | License: CC BY-SA 3.0 | [https://commons.wikimedia.org/wiki/File:%E9%B9%BF%E6%B8%AF%E9%BE%8D%E5%B1%B1%E5%AF%BA_%E4%B8%AD%E5%9F%95_%E8%80%81%E6%A8%B9_Lukang_Longshan_Temple_-_panoramio.jpg](https://commons.wikimedia.org/wiki/File:%E9%B9%BF%E6%B8%AF%E9%BE%8D%E5%B1%B1%E5%AF%BA_%E4%B8%AD%E5%9F%95_%E8%80%81%E6%A8%B9_Lukang_Longshan_Temple_-_panoramio.jpg)
  - `File:Lugang Lukang Longshan Temple Garten.jpg` | Author: Zairon | License: CC BY-SA 4.0 | [https://commons.wikimedia.org/wiki/File:Lugang_Lukang_Longshan_Temple_Garten.jpg](https://commons.wikimedia.org/wiki/File:Lugang_Lukang_Longshan_Temple_Garten.jpg)

And that wraps up my final day of testing on the borrowed EdgeXpert 64GB! If you've been tuning servos in Gazebo or experimenting with world models in class, drop a comment below—I'd love to hear what worked (or broke!) for you. 🙂