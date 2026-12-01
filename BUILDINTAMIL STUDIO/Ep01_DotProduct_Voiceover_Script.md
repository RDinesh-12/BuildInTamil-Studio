# Episode 1: Dot Product — AI Voiceover Script (Exact Video Sync)

- **Target Video:** `Ep01_DotProduct_VisualStoryboard.mp4` (`06:45` / `405s`)
- **Pacing:** ~130–145 words/min (natural explainer speed with breathing room between visual cuts)
- **Tip for AI Voice Tools:** Use the **Beat-by-Beat Timed Clips** below (best sync), or copy the **Clean Script Only** blocks when generating audio segments.

---

## Beat 1 — The Blind Guard (`00:00 – 00:30`)

* **`[00:00 – 00:07]`** *(Front approach inside blue circle)*
  > In almost every game, beginners detect players using simple distance: are you inside this circle?

* **`[00:07 – 00:14]`** *(Player sneaks behind guard; red pulse bug)*
  > Watch what breaks. Sneak right behind the guard's back—and the circle alarm STILL catches you.

* **`[00:14 – 00:22]`** *(Switches to green Dot Cone; player sneaks safely behind)*
  > Now flip one switch to a Dot Product cone. Walk the exact same path behind him—completely invisible.

* **`[00:22 – 00:30]`** *(Player steps into front cone -> SPOTTED!)*
  > Step into his front cone, and you're spotted. One tiny math trick fixes stealth, lighting, and racing games.

---

## Beat 2 — Alignment Score (`00:30 – 01:45`)

* **`[00:30 – 00:42]`** *(Unit circle fades in; Cyan A & Yellow B align)*
  > Forget scary textbook equations for a minute. Strip away the game art and look at just two arrows: Cyan A and Yellow B.

* **`[00:42 – 00:58]`** *(Yellow B rotates up to 90°; purple right-angle box lights up)*
  > Watch the score at the top right as Yellow B rotates upward. At ninety degrees, there is zero overlap between them—the alignment score hits exactly zero.

* **`[00:58 – 01:14]`** *(Yellow B rotates to 180° opposite)*
  > Keep turning until B points in the exact opposite direction, at one hundred eighty degrees. Now the score bottoms out at minus one.

* **`[01:14 – 01:32]`** *(Full orbit past 270° back to 0°)*
  > As we sweep all the way around past two hundred seventy degrees, notice it crosses zero again, before returning to plus one when both arrows match.

* **`[01:32 – 01:45]`** *(Gauge recap)*
  > That is the entire intuition: Dot Product is simply an alignment meter from plus one, same way, to minus one, opposite.

---

## Beat 3 — Flashlight Shadow (`01:45 – 03:00`)

* **`[01:45 – 02:05]`** *(Overhead yellow flashlight rays cast shadow onto A)*
  > But why does it behave like this? Picture a bright flashlight shining straight down onto Cyan A. As Yellow B leans above it, those light rays cast a glowing shadow right onto A's line.

* **`[02:05 – 02:25]`** *(Sweeps past 90° into negative shadow)*
  > Rotate past ninety degrees and the shadow shrinks down to a single point—zero. Keep going, and the shadow flips backward into negative territory.

* **`[02:25 – 02:43]`** *(B stretches to 1.65x; BUG badge turns red)*
  > Here is the classic game-dev trap! Stretch vector B to one point six five times longer, and the shadow shoots past plus one—completely breaking your stealth threshold!

* **`[02:43 – 03:00]`** *(B.normalized snaps length back to 1.0)*
  > The fix? Always call dot-normalized so vector B keeps a length of one. Instantly, the shadow locks cleanly back between minus one and plus one.

---

## Beat 4 — Multiply & Add (`03:00 – 04:15`)

* **`[03:00 – 03:18]`** *(A tilts to (0.8, 0.6) with dashed X/Y guides)*
  > Now here is why game engines love this math. Put Cyan A at zero point eight, zero point six on the grid. You don't need angles at all—just X and Y coordinates.

* **`[03:18 – 03:45]`** *(Horizontal component bars animate)*
  > Multiply the matching X numbers together, multiply the Y numbers together, and add those two bars. Watch the cyan and amber bars slide and combine in real time into the exact same shadow number.

* **`[03:45 – 04:02]`** *(90° lock at B = (-0.60, 0.80): -0.48 + 0.48 = 0.00)*
  > Look at this magic check at ninety degrees: minus zero point four eight plus positive zero point four eight cancels out to exactly zero!

* **`[04:02 – 04:15]`** *(Recap sweep)*
  > Two multiplications and one addition. Zero slow sine or cosine calls—that's why GPUs run it millions of times per frame.

---

## Beat 5 — 1 Formula, 3 Game Genres (`04:15 – 06:00`)

* **`[04:15 – 04:50]`** *(5A: Stealth Vision Cone with live FOV)*
  > Now let's drop this exact formula into three completely different game genres. First: Stealth AI. Compare the dot product of the guard's forward direction and the player direction against cosine of half the field of view. As the FOV cone widens or narrows, detection updates instantly in one line.

* **`[04:50 – 05:25]`** *(5B: Shaded 3D Planet & Orbiting Sun L)*
  > Second: 3D lighting shaders. Every pixel on this sphere checks the dot product between its surface normal N and the sun direction L. When they face each other, brightness approaches one hundred percent. Clamp negatives to zero, and the back becomes smooth night shadow.

* **`[05:25 – 06:00]`** *(5C: Diagonal Racing Track & Wrong-Way Banner)*
  > Third: racing games. Compare the car's forward vector against the track direction. Drift sideways and the score stays positive. Spin around past ninety degrees so the dot product drops below zero, and the UI flashes Wrong Way! Turn back forward, and boost is ready again.

---

## Beat 6 — Play Test & Episode 2 Teaser (`06:00 – 06:45`)

* **`[06:00 – 06:28]`** *(Sweeping guard radar; player sneaks behind to gold star)*
  > Here it is live in action. Our guard sweeps his vision cone left and right while the player hugs the blind spot behind him, keeping the dot product safely below the threshold all the way to the gold goal star. Mission complete!

* **`[06:28 – 06:45]`** *(Wall Normal N, Bounce R = V - 2*dot(V,N)*N, BuildInTamil Studio outro)*
  > Coming in Episode Two: how this exact same Dot Product lets bullets ricochet cleanly off angled walls and helps characters slide smoothly instead of getting stuck. Subscribe to BuildInTamil Studio, and drop your questions below!
