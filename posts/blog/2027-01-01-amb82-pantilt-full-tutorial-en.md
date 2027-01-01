---
title: "[Full tutorial] Build an AMB82-MINI pan-tilt camera: assembly, flashing, coding and wireless updates"
date: 2027-01-01T19:59:00+08:00
author: "Henry Chao"
cover: "/assets/blog/cover-amb82-gimbal.jpg"
category: "專案分享"
tags: [AMB82-MINI, pan-tilt, servo, block coding, Arduino, OTA, 3D printing]
level: "⭐⭐ Intermediate"
hours: "8 min read"
excerpt: "One small camera that turns and nods, used to walk through the whole workflow: wiring, mounting the servos, the first USB flash, editing one program in text and one in blocks, four checks, then updating over Wi-Fi. With video and print files."
draft: false
maker: true
lang: en
translation_of: "2027-01-01-amb82-pantilt-full-tutorial"
order: 2
---

A few days ago I rebuilt one of my pan-tilt mounts, the kind that turns a camera left and right and tips it up and down. Since I had to start from loose parts anyway, I filmed all of it: soldering, assembly, writing the program in our own flashing software, and updating it wirelessly.

<div style="position:relative;padding-bottom:56.25%;height:0;margin:1.2em 0"><iframe src="https://www.youtube.com/embed/tuMzk3WEiQM" title="AMB82-MINI pan-tilt full tutorial" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen loading="lazy"></iframe></div>

The video is 8 min 15 s, with chapters in the description. The narration is an AI voice. There is also a [handbook in Traditional Chinese (PDF)](/assets/downloads/amb82-gimbal-handbook.pdf). The software screens are in Chinese in the current release.

## New to this?

The mount has two servo motors: one turns left and right, the other tips up and down. The AMB82-MINI is a small board with a camera. Your program tells it which angle to go to, and it moves the motors there.

Putting a program on the board is called **flashing**. The first time you need a USB cable. After that you can do it over Wi-Fi.

## What you need

- One AMB82-MINI, with its camera and antenna
- Two MG90S or SG90 servos. They must be the **180-degree** type
- Three 3D-printed parts ([STL files](https://github.com/henrychao521/amb82-pantilt-cam/tree/main/stl))
- A small piece of perfboard, pin headers and jumper wires
- A micro USB cable that carries data
- An external 5 V supply for the servos
- A Windows or Mac computer with the [flash station](https://github.com/henrychao521/amb82-classroom-hub/releases) installed (currently a test release)

Signal wires go to D7 (left and right) and D8 (up and down). The red wires go to the external 5 V. The brown or black wires go to the supply's ground, which must also connect to the board's GND.

## The steps

1. Solder a small breakout that shares 5 V and ground between the two servos. Before powering it, use a multimeter to make sure 5 V and ground are not connected.
2. Fix both servos to the printed parts. **Leave the servo horns off for now.**
3. Flash Lesson 3 over USB. It moves both servos to the centre when it starts.
4. Now fit the horns, tighten them, and stack the parts and the camera.
5. Edit the text program: four lines make it turn 30 degrees each way.
6. Edit the block program: make it sweep from -60 to 60 degrees in small steps.
7. Do four checks: simulate, compile, read what the board prints, and watch the real mount.
8. Switch to Wi-Fi updates.

![Both servos plugged into the breakout, then wired to the AMB82](/assets/blog/amb82-gimbal-parts.webp)
*Both servos plug into the perfboard breakout, which then connects to the AMB82.*

If you fit the horns before centring the servos, the camera ends up pointing to one side.

![Facing the mount: negative angles turn towards your left hand, positive towards your right](/assets/blog/amb82-gimbal-sides.webp)
*The view from above. -30 turns towards your left hand when you stand facing the camera, and 30 towards your right.*

## Four lines make it move

Lesson 3 already has `moveTo(0, 0);` inside `setup()`. Add these lines below it:

```cpp
delay(1000);
moveTo(-30, 0);  delay(1000);
moveTo(30, 0);   delay(1000);
moveTo(0, 0);
```

`moveTo(pan, tilt)` takes two angles. `delay(1000)` waits one second.

If you prefer blocks, open example E03. Change both step values from 15 to 5 and press the simulate button (模擬). You can watch the movement without a board.

![Blocks: both step values changed from 15 to 5](/assets/blog/amb82-gimbal-blocks.webp)
*Both step values are now 5, so it sweeps in smaller steps. (Demo screen)*

## How long does a wireless update take?

I updated a real mount five times, with both text and block programs. From pressing the button to the finished message took **between 1 min 3 s and 1 min 28 s**, and all five worked. That was on my Mac. A slower computer needs more time to compile.

To use it, enter your Wi-Fi on the settings page first, then flash once over USB. Keep the `otaBaseBegin(…)` line in your program. Without it, the next update has to go through the cable.

**Can I see a change at once without wireless updates?** You can see the movement in the simulator, and you can read the board's messages over USB. The real board only changes after you flash it again.

## Problems I ran into

**360-degree servos.** Some of mine kept spinning and never stopped. They turned out to be the 360-degree type, which looks the same and was not labelled. These cannot hold an angle, so they do not work here. Test each servo with Lesson 3 before you screw it in: the right kind stops and holds.

**The board restarts when a servo moves.** This is usually a power problem. The mount in my video takes 5 V from the board, and these servos happened to cope. Others may not, so use the external supply.

**The computer cannot find the board.** Check that the cable is in the port marked CH340, then try another cable. Charge-only cables do nothing.

## Not confirmed yet

The flash station is a test release. USB flashing in version 0.2.10 has not been repeated on a real board. It worked in the previous version, which uses the same flashing code. The Mac installer has not been tried on a clean Mac.

## Links

- [Print files and notes](https://henrychao521.github.io/amb82-pantilt-cam/)
- [Flash station downloads](https://github.com/henrychao521/amb82-classroom-hub/releases) and the [Windows install video](https://youtu.be/z3BIo8rgXTs)
- [中文版](/posts/blog/2027-01-01-amb82-pantilt-full-tutorial.html)

If you have an AMB82-MINI on your desk, try building one this weekend.

*The assembly is real footage. The software screens are recreated for the demo, with example names and addresses.*
