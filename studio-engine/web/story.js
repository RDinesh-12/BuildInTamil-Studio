// FULL OLLAMA AUTOPILOT — World + Custom Cast + Every-Frame Interpolation
export const FPS = 30, TOTAL = 360;
export const DEFAULT_STYLE = "anime";
export const DEFAULT_WORLD = "aiCustom";
export const CHARACTERS = {
  "hero": {
    "skin": "#e6b38e",
    "shirt": "#dc2626",
    "hair": "#7c2d12",
    "eyeColor": "#ef4444",
    "glasses": true,
    "headphones": false
  },
  "producer": {
    "skin": "#f5c7a3",
    "shirt": "#1e293b",
    "hair": "#111827",
    "eyeColor": "#38bdf8",
    "glasses": false,
    "headphones": true
  },
  "qa": {
    "skin": "#a0aec0",
    "shirt": "#007bff",
    "hair": "#334155",
    "eyeColor": "#6366f1",
    "glasses": true,
    "headphones": false
  }
};
export const SHOTS = [
  {
    "id": "beat_1",
    "a": 0,
    "b": 89,
    "mood": "day|studio|inspiration",
    "camStart": [
      0,
      2.2,
      5.4
    ],
    "camEnd": [
      0.4,
      2,
      4.1
    ],
    "fovStart": 36,
    "fovEnd": 32,
    "impact": false,
    "caption": "Hero enters the studio",
    "fx": [
      "speedlines",
      "confetti"
    ],
    "actors": [
      {
        "id": "hero",
        "xStart": -0.8,
        "xEnd": -0.5,
        "z": 0.2,
        "facing": 1,
        "expr": "excited|nervous",
        "pose": "idle|up|cheek",
        "prop": "null"
      },
      {
        "id": "producer",
        "xStart": 0.8,
        "xEnd": 0.5,
        "z": 0.2,
        "facing": -1,
        "expr": "supportive|excited",
        "pose": "idle|up|cheek",
        "prop": "null"
      }
    ]
  },
  {
    "id": "beat_2",
    "a": 90,
    "b": 179,
    "mood": "night|studio|shock",
    "camStart": [
      0,
      2.2,
      5.4
    ],
    "camEnd": [
      0.4,
      2,
      4.1
    ],
    "fovStart": 36,
    "fovEnd": 32,
    "impact": true,
    "caption": "Bug causes sudden shock",
    "fx": [
      "rain",
      "confetti"
    ],
    "actors": [
      {
        "id": "hero",
        "xStart": -0.8,
        "xEnd": -0.5,
        "z": 0.2,
        "facing": 1,
        "expr": "shocked|frowning",
        "pose": "idle|down|cheek",
        "prop": "null"
      },
      {
        "id": "producer",
        "xStart": 0.8,
        "xEnd": 0.5,
        "z": 0.2,
        "facing": -1,
        "expr": "concerned|supportive",
        "pose": "idle|up|cheek",
        "prop": "null"
      }
    ]
  },
  {
    "id": "beat_3",
    "a": 180,
    "b": 269,
    "mood": "day|studio|success",
    "camStart": [
      0,
      2.2,
      5.4
    ],
    "camEnd": [
      0.4,
      2,
      4.1
    ],
    "fovStart": 36,
    "fovEnd": 32,
    "impact": false,
    "caption": "QA confirms project",
    "fx": [
      "speedlines",
      "confetti"
    ],
    "actors": [
      {
        "id": "hero",
        "xStart": -0.8,
        "xEnd": -0.5,
        "z": 0.2,
        "facing": 1,
        "expr": "happy|grin",
        "pose": "idle|up|cheek",
        "prop": "null"
      },
      {
        "id": "qa",
        "xStart": 0.8,
        "xEnd": 0.5,
        "z": 0.2,
        "facing": -1,
        "expr": "excited|nervous",
        "pose": "idle|up|cheek",
        "prop": "null"
      }
    ]
  },
  {
    "id": "beat_4",
    "a": 270,
    "b": 359,
    "mood": "golden|studio|confetti",
    "camStart": [
      0,
      2.2,
      5.4
    ],
    "camEnd": [
      0.4,
      2,
      4.1
    ],
    "fovStart": 36,
    "fovEnd": 32,
    "impact": false,
    "caption": "Golden review success",
    "fx": [
      "speedlines",
      "confetti",
      "sakura"
    ],
    "actors": [
      {
        "id": "hero",
        "xStart": -0.8,
        "xEnd": -0.5,
        "z": 0.2,
        "facing": 1,
        "expr": "confetti|grin",
        "pose": "idle|up|cheek",
        "prop": "null"
      },
      {
        "id": "qa",
        "xStart": 0.8,
        "xEnd": 0.5,
        "z": 0.2,
        "facing": -1,
        "expr": "confetti|excited",
        "pose": "idle|up|cheek",
        "prop": "null"
      }
    ]
  }
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export function camAt(f) {
  const S = shotAt(f);
  const t = smooth((f - S.a) / Math.max(1, S.b - S.a));
  const shake = (S.impact && f >= S.a && f < S.a + 10) ? ((f % 2 ? 1 : -1) * 0.14) : 0;
  return {
    pos: [lerp(S.camStart[0], S.camEnd[0], t) + shake, lerp(S.camStart[1], S.camEnd[1], t) + shake, lerp(S.camStart[2], S.camEnd[2], t)],
    look: [0, 1.85, -0.2],
    fov: lerp(S.fovStart, S.fovEnd, t),
  };
}

export function actorsAt(f) {
  const S = shotAt(f);
  const t = smooth((f - S.a) / Math.max(1, S.b - S.a));
  return (S.actors || []).map((a, i) => {
    const design = CHARACTERS[a.id] || Object.values(CHARACTERS)[0] || {};
    const moving = Math.abs((a.xEnd ?? 0) - (a.xStart ?? 0)) > 0.15;
    return {
      x: lerp(a.xStart ?? 0, a.xEnd ?? 0, t),
      y: 1.38 + Math.abs(Math.sin(f * (moving ? 0.32 : 0.2) + i * 1.4)) * (moving ? 0.12 : 0.06),
      z: a.z ?? (i === 0 ? 0.2 : -0.15),
      opts: { ...design, expr: a.expr || "grin", pose: a.pose || "up", prop: a.prop === "null" ? null : (a.prop || null), facing: a.facing ?? 1, step: moving ? f * 0.08 : 0, blink: ((f + i * 19) % 45) < 3 ? 1 : 0, headTilt: Math.sin(f * 0.12 + i) * 4 },
    };
  });
}

export function fxAt(f, styleMode) {
  const S = shotAt(f);
  const list = (S.fx || []).map((type) => ({ type }));
  if (styleMode === "anime" && S.impact && (f === S.a || f === S.a + 1)) list.push({ type: "impact", alpha: 0.9, invert: f === S.a + 1 });
  if (f === S.a && S.a > 0) list.push({ type: "flash", alpha: 0.55 });
  if (S.caption) list.push({ type: "subtitle", text: S.caption, age: f - S.a, highlight: S.impact });
  return list;
}
