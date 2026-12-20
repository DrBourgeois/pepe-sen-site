---
title: Circuit-bending, guts out
section: lab
medium: Open circuit, work in progress
tags: circuit-bending, wip
draft: yes
meta:
  - Status: Working, unenclosed
---

I picked up a cheap children's digital camera with a VGA sensor, a small colour screen and a 3.7 V, 400 mAh LiPo battery. It's built to be simple and to survive being dropped, which makes it a forgiving patient.

## First attempt at circuit bending

The ribbon cable that carries image data to the camera's signal processor. Its contacts are tiny, so instead of soldering onto them I routed the ribbon through an FPC/FFC breakout board. That's a small adapter that takes a flat flex cable and fans its contacts out into two rows of standard header pins. A connector a few millimetres wide became a patch bay I could reach with ordinary jumper wires. Helping hands and a magnifier did the rest.


Bridging pairs of pins with jumper wires makes the data lines leak into each other. The processor keeps working, but it's now reading corrupted information, so the live image on the screen breaks apart: [colours shift, the image tears, repeats and smears]. Each pin pairing gives a different kind of glitch, so the wiring itself works as the settings menu.


There's no soldering on the camera's own board, it's fully reversible, and every line is within reach.
Different pin pairs give distinct, repeatable glitches, which adds up to a small vocabulary of errors.
The camera keeps running while bent, so the glitching happens live, in real time.


It only works on the desk. The board is held in helping hands, with loose ribbons, jumpers and battery, and a single nudge can change the image or lose it completely.
[Will add later more detailed documentation of any pin pairs that froze, crashed or reset the camera]


The aim is to make a case that holds everything together, so the camera becomes portable and usable outdoors.
Replacing the loose jumpers with real controls: switches to choose pin pairs, knobs to shape the effects and momentary buttons for glitching on the fly, so it can be played like an instrument.

![](images/IMG_6589.jpg)

![](images/PICT0099.jpg) ![](images/PICT0096.jpg) ![](images/PICT0104.jpg)

images/videos/IMG_6595.mp4

images/videos/MOVI0116.mp4

![](images/PICT0030.jpg)



