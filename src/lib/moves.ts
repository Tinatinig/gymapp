/**
 * How each exercise moves, as a jointed figure. Angles are degrees on screen: 0 right, 90 down, 180 left, -90 up.
 * A limb is either two angles [upper, lower] or a fixed point [x, y, side] that the hand or ankle stays on;
 * `side` (1 or -1) picks which way the elbow or knee bends. Seen from the side she faces right.
 */
type Limb = [number, number] | [number, number, number];
export type Pose = {
  hip: [number, number]; /** Hips to shoulders. */ t: number; /** Rounds the back outward. */ bend?: number; /** Neck angle, the torso's by default. */ n?: number;
  /** Near and far arm, near and far leg. A missing far limb copies the near one (mirrored from the front). */
  a: Limb; A?: Limb; l: Limb; L?: Limb; /** Near and far foot angle. */ f?: [number, number];
  /** From the front only: torso shortening, and shoulder lift. */ k?: number; lift?: number;
};
export type Prop = "bench" | "lowbench" | "dips" | "chair" | "bells" | "bell";
export type Move = { poses: Pose[]; secs?: number; front?: true; props?: Prop[] };

const STAND: [number, number, number] = [100, 120, -1];
const still = (p: Omit<Pose, "hip" | "t" | "l"> & Partial<Pose>): Pose => ({ hip: [100, 54.1], t: -90, l: STAND, ...p });
const front = (p: Partial<Pose> & Pick<Pose, "a">): Pose => ({ hip: [100, 54.1], t: -90, l: [108, 120, -1], ...p });
const back = (p: Partial<Pose>): Pose => ({ hip: [100, 117], t: 180, a: [6, 0], l: [0, 0], f: [-70, -70], ...p });
const fours = (p: Partial<Pose>): Pose => ({ hip: [76, 87], t: -14, a: [120, 122, 1], l: [90, 180], L: [90, 180], f: [180, 180], ...p });
const squat = (a: Limb, b: Limb): Pose[] => [{ hip: [96, 54.1], t: -90, a, l: [96, 120, -1] }, { hip: [72, 89], t: -60, n: -75, a: b, l: [96, 120, -1] }];
const bridge = (p: Partial<Pose> = {}): Pose[] => [
  { hip: [92, 117], t: 180, a: [8, 0], l: [122, 120, -1], ...p }, { hip: [85.3, 93.7], t: 148, n: 180, a: [8, 0], l: [122, 120, -1], ...p },
];
const HIGH = { hip: [108, 91], t: -21, a: [150, 122, 1], l: [46, 114, -1], f: [90, 90] } satisfies Pose;
const DOWN: Limb = [90, 90], GUARD: Limb = [65, -65];
const LUNGE = { hip: [100, 86], t: -90, l: [134, 120, -1], L: [58, 113, -1], f: [0, 60] } satisfies Partial<Pose>;

export const moves: Record<string, Move> = {
  Childs_Pose: { secs: 6, poses: [{ hip: [82, 106], t: -88, a: [70, 40], l: [22, 175], f: [180, 180] }, { hip: [78, 104], t: 12, bend: 8, n: 6, a: [10, 2], l: [24, 175], f: [180, 180] }] },
  Cat_Stretch: { secs: 5, poses: [fours({}), fours({ bend: 17, n: 48 })] },
  Kneeling_Hip_Flexor: { secs: 5, poses: [{ hip: [84, 88], t: -88, a: [62, 25], l: [128, 120, -1], L: [100, 180], f: [0, 180] }, { hip: [98, 93], t: -94, a: [62, 25], l: [128, 120, -1], L: [125, 180], f: [0, 180] }] },
  Worlds_Greatest_Stretch: { secs: 5, poses: [{ hip: [86, 86], t: -55, a: [122, 88, 1], l: [128, 120, -1], L: [28, 114, -1], f: [0, 80] }, { hip: [86, 93], t: -10, a: [116, 122, 1], l: [128, 120, -1], L: [28, 114, -1], f: [0, 80] }] },
  Seated_Floor_Hamstring_Stretch: { secs: 5, poses: [{ hip: [60, 116], t: -88, a: [55, 25], l: [2, 1], L: [-28, 150], f: [-80, 0] }, { hip: [60, 116], t: -30, bend: 7, n: -10, a: [30, 14], l: [2, 1], L: [-28, 150], f: [-80, 0] }] },
  The_Straddle: { secs: 5, front: true, poses: [front({ hip: [100, 112], a: [110, 116, -1], l: [12, 8], f: [-80, -80] }), front({ hip: [100, 112], k: 0.45, a: [112, 125, -1], l: [12, 8], f: [-80, -80] })] },
  Standing_Lateral_Stretch: { secs: 5, front: true, poses: [front({ a: [62, 140], A: [-95, -85] }), front({ t: -66, a: [72, 150], A: [-68, -35] })] },
  Dancers_Stretch: { secs: 5, poses: [{ hip: [66, 116], t: -82, a: [50, 20], l: [100, 120, -1], L: [2, 1], f: [0, -80] }, { hip: [66, 116], t: -93, bend: -4, a: [125, 100], A: [35, 5], l: [100, 120, -1], L: [2, 1], f: [0, -80] }] },
  Runners_Stretch: { secs: 5, poses: [{ hip: [102, 58], t: -90, a: [102, 60, -1], l: [122, 120, -1], L: [82, 120, -1] }, { hip: [92, 62], t: 30, bend: 5, n: 48, a: [128, 116, -1], l: [122, 120, -1], L: [82, 120, -1] }] },
  Upward_Stretch: { secs: 5, front: true, poses: [front({ a: [-15, -135] }), front({ a: [-80, -103] })] },
  Knee_Across_The_Body: { secs: 5, poses: [back({ L: [0, 0] }), back({ l: [-105, 15], L: [0, 0], a: [-38, -20], A: [6, 0], f: [-40, -70] })] },
  Hug_Knees_To_Chest: { secs: 5, poses: [back({ l: [-50, 65], a: [84, 120, -1], f: [0, 0] }), back({ l: [-128, -8], a: [90, 88, -1], f: [-50, -50] })] },
  Superman: { secs: 3.6, poses: [{ hip: [88, 117], t: 0, a: [14, 0], l: [180, 180], f: [180, 180] }, { hip: [88, 117], t: -15, bend: -4, a: [-4, -18], l: [190, 194], f: [195, 195] }] },
  Inchworm: { secs: 5, poses: [{ hip: [54, 54], t: 46, n: 66, a: [100, 122, -1], l: [46, 119, -1], f: [0, 0] }, { ...HIGH, a: [150, 122, -1] }] },
  Arm_Circles: { secs: 1.6, front: true, poses: [front({ a: [12, 12] }), front({ a: [-14, -14] })] },
  Shoulder_Circles: { secs: 3, front: true, poses: [front({ a: [80, 92] }), front({ a: [76, 94], lift: 8 })] },
  Side_Neck_Stretch: { secs: 5, front: true, poses: [front({ a: [-42, -165], A: [98, 92] }), front({ n: -62, a: [-32, -168], A: [98, 92] })] },
  Triceps_Stretch: { secs: 5, front: true, poses: [front({ a: [-70, 125], A: [108, -10, 1] }), front({ a: [-92, 118], A: [104, -12, 1] })] },
  Standing_Hip_Circles: { secs: 3.6, front: true, poses: [front({ a: [55, 135], l: [88, 90], L: [90, 90], hip: [100, 54] }), front({ a: [55, 135], l: [60, 100], L: [90, 90], hip: [100, 54] }), front({ a: [55, 135], l: [12, 95], L: [90, 90], hip: [100, 54] })] },
  Standing_Pelvic_Tilt: { secs: 3.2, poses: [still({ hip: [95, 58], t: -84, bend: -7, a: [128, 32] }), still({ hip: [104, 58], t: -97, bend: 6, a: [128, 32] })] },
  Pelvic_Tilt_Into_Bridge: { secs: 4.4, poses: bridge() },
  Butt_Lift_Bridge: { secs: 2.8, poses: bridge() },
  Single_Leg_Glute_Bridge: { secs: 2.8, poses: bridge({ L: [-42, -42], f: [0, -100] }) },
  Dead_Bug: { secs: 5, poses: [back({ a: [-90, -90], l: [-90, 0] }), back({ a: [-168, -176], A: [-90, -90], l: [-90, 0], L: [-14, -10] }), back({ a: [-90, -90], l: [-90, 0] }), back({ a: [-90, -90], A: [-168, -176], l: [-14, -10], L: [-90, 0] })] },
  "Leg_Pull-In": { secs: 3, poses: [back({ l: [-10, -6] }), back({ l: [-118, -4] })] },
  Scissor_Kick: { secs: 1.8, poses: [back({ l: [-70, -70], L: [-16, -14], f: [-110, -60] }), back({ l: [-16, -14], L: [-70, -70], f: [-60, -110] })] },
  Side_Bridge: { secs: 4.5, poses: [{ hip: [102, 117], t: 207, n: 195, a: [90, 5], A: [15, 15], l: [168, 120, -1], f: [-60, -60] }, { hip: [104.8, 106], t: 193, a: [90, 5], A: [-88, -88], l: [169.2, 120, -1], f: [-60, -60] }] },
  Plank: { secs: 4, poses: [{ hip: [98, 105], t: -9, a: [90, 0], l: [34, 114, -1], f: [90, 90] }, { hip: [98, 102], t: -5, bend: 2, a: [90, 0], l: [34, 114, -1], f: [90, 90] }] },
  Rear_Leg_Raises: { secs: 2.8, poses: [fours({}), fours({ l: [186, 186] })] },
  Glute_Kickback: { secs: 2.8, poses: [fours({}), fours({ l: [184, 268] })] },
  Side_Leg_Raises: { secs: 2.8, front: true, props: ["chair"], poses: [front({ hip: [100, 54], a: [62, 140], A: [112, 105], l: [88, 90], L: [90, 90] }), front({ hip: [100, 54], a: [62, 140], A: [112, 105], l: [44, 44], L: [90, 90] })] },
  Reverse_Crunch: { secs: 2.8, poses: [back({ l: [-90, 0] }), back({ hip: [97, 101], t: 159, n: 180, l: [-125, -45] })] },
  Air_Bike: { secs: 2.2, poses: [back({ t: 200, n: 214, a: [-70, 168], l: [-122, 8], L: [-14, -12] }), back({ t: 203, n: 216, a: [-88, 160], l: [-14, -12], L: [-122, 8] })] },
  Crunches: { secs: 2.6, poses: [back({ a: [-80, 160], l: [136, 120, -1], f: [0, 0] }), back({ t: 206, bend: 5, n: 218, a: [-68, 172], l: [136, 120, -1], f: [0, 0] })] },
  Russian_Twist: { secs: 2.2, poses: [{ hip: [90, 114], t: -120, n: -100, a: [118, 84, 1], l: [142, 119, -1] }, { hip: [90, 114], t: -116, n: -100, a: [80, 112, 1], l: [142, 119, -1] }] },
  Bodyweight_Squat: { secs: 2.8, poses: squat([80, 55], [5, -5]) },
  Goblet_Squat: { secs: 3, props: ["bell"], poses: squat([68, -48], [80, -40]) },
  Freehand_Jump_Squat: { secs: 1.9, poses: [squat([110, 60], [20, -10])[1], { hip: [92, 38], t: -90, a: [110, 95], l: [92, 103.8, -1], f: [55, 55] }] },
  Bodyweight_Walking_Lunge: { secs: 4.4, poses: [still({ a: [62, 140] }), { ...LUNGE, a: [62, 140] }, still({ a: [62, 140] }), { ...LUNGE, a: [62, 140], l: LUNGE.L, L: LUNGE.l, f: [60, 0] }] },
  Split_Squats: { secs: 2.8, poses: [{ ...LUNGE, hip: [98, 66], a: [62, 140] }, { ...LUNGE, a: [62, 140] }] },
  Dumbbell_Lunges: { secs: 3, props: ["bells"], poses: [still({ a: DOWN, L: STAND, f: [0, 0] }), { ...LUNGE, a: DOWN }] },
  "Incline_Push-Up": { secs: 2.6, props: ["bench"], poses: [{ hip: [89, 80], t: -33, a: [150, 88, 1], l: [34, 116, -1], f: [70, 70] }, { hip: [94, 95], t: -20, a: [150, 88, 1], l: [34, 116, -1], f: [70, 70] }] },
  Pushups: { secs: 2.6, poses: [HIGH, { ...HIGH, hip: [111, 109], t: -5 }] },
  Bench_Dips: { secs: 2.6, props: ["dips"], poses: [{ hip: [84, 80], t: -92, a: [70, 82, 1], l: [138, 120, -1] }, { hip: [88, 106], t: -96, a: [70, 82, 1], l: [138, 120, -1] }] },
  Mountain_Climbers: { secs: 1.1, poses: [{ ...HIGH, l: [98, 110, -1], L: [46, 114, -1] }, { ...HIGH, l: [46, 114, -1], L: [98, 110, -1] }] },
  Star_Jump: { secs: 1.8, front: true, poses: [front({ hip: [100, 84], k: 0.92, a: [70, 105] }), front({ hip: [100, 46], a: [-38, -38], l: [142, 98, -1], f: [60, 120] })] },
  Jumping_Jacks: { secs: 1.2, front: true, poses: [front({ a: [82, 90] }), front({ hip: [100, 58], a: [-60, -78], l: [130, 119, -1] })] },
  High_Knees: { secs: 0.9, poses: [{ hip: [100, 53], t: -86, a: [130, 40], A: [55, -55], l: [-5, 95], L: [90, 92] }, { hip: [100, 53], t: -86, a: [55, -55], A: [130, 40], l: [90, 92], L: [-5, 95] }] },
  Butt_Kicks: { secs: 0.9, poses: [{ hip: [100, 53], t: -86, a: [55, -55], A: [130, 40], l: [85, 205], L: [90, 92], f: [120, 0] }, { hip: [100, 53], t: -86, a: [130, 40], A: [55, -55], l: [90, 92], L: [85, 205], f: [0, 120] }] },
  Shadow_Boxing: { secs: 2, poses: [["g", "g"], ["p", "g"], ["g", "g"], ["g", "p"]].map(([a, A]): Pose => ({ hip: [98, 61], t: a === "p" ? -82 : -86, a: a === "p" ? [-4, -4] : GUARD, A: A === "p" ? [-4, -4] : GUARD, l: [80, 120, -1], L: [120, 120, -1] })) },
  Plie_Dumbbell_Squat: { secs: 3, front: true, props: ["bell"], poses: [front({ hip: [100, 62], a: [101, 97], l: [132, 120, -1] }), front({ hip: [100, 88], a: [101, 97], l: [132, 120, -1] })] },
  "Stiff-Legged_Dumbbell_Deadlift": { secs: 3.2, props: ["bells"], poses: [{ hip: [96, 56], t: -90, a: [84, 86], l: [96, 120, -1] }, { hip: [78, 63], t: -6, a: DOWN, l: [96, 120, -1] }] },
  "Bent_Over_Two-Dumbbell_Row": { secs: 2.6, props: ["bells"], poses: [{ hip: [80, 64], t: -20, a: DOWN, l: [96, 120, -1] }, { hip: [80, 64], t: -20, a: [168, 85], l: [96, 120, -1] }] },
  "One-Arm_Dumbbell_Row": { secs: 2.6, props: ["bench", "bells"], poses: [{ hip: [84, 57], t: -8, a: DOWN, A: [130, 84, -1], l: [72, 120, -1], L: [48, 178], f: [0, 180] }, { hip: [84, 57], t: -8, a: [168, 85], A: [130, 84, -1], l: [72, 120, -1], L: [48, 178], f: [0, 180] }] },
  Dumbbell_Bench_Press: { secs: 2.8, props: ["lowbench", "bells"], poses: [{ hip: [104, 81], t: 180, a: [22, -92], l: [140, 120, -1] }, { hip: [104, 81], t: 180, a: [-88, -90], l: [140, 120, -1] }] },
  Standing_Dumbbell_Press: { secs: 2.6, front: true, props: ["bells"], poses: [front({ a: [48, -80] }), front({ a: [-78, -94] })] },
  Side_Lateral_Raise: { secs: 2.8, front: true, props: ["bells"], poses: [front({ a: [80, 86] }), front({ a: [2, 6] })] },
  Dumbbell_Bicep_Curl: { secs: 2.6, props: ["bells"], poses: [still({ a: [94, 84] }), still({ a: [88, -62] })] },
  Standing_Dumbbell_Triceps_Extension: { secs: 2.8, props: ["bell"], poses: [still({ a: [-82, -92] }), still({ a: [-88, -212] })] },
};

type Pt = [number, number];
const RAD = Math.PI / 180, STEPS = 6;
const go = ([x, y]: Pt, deg: number, len: number): Pt => [x + len * Math.cos(deg * RAD), y + len * Math.sin(deg * RAD)];
const r = (n: number) => Math.round(n * 10) / 10;
const path = (...p: Pt[]) => "M" + p.map(([x, y]) => `${r(x)} ${r(y)}`).join("L");

function limb(from: Pt, way: Limb, a: number, b: number): [Pt, Pt] {
  if (way.length === 2) { const mid = go(from, way[0], a); return [mid, go(mid, way[1], b)]; }
  const [x, y, side] = way, angle = Math.atan2(y - from[1], x - from[0]) / RAD;
  const d = Math.min(a + b - 0.1, Math.max(Math.abs(a - b) + 0.1, Math.hypot(x - from[0], y - from[1])));
  return [go(from, angle + (side * Math.acos((a * a + d * d - b * b) / (2 * a * d))) / RAD, a), go(from, angle, d)];
}
const mirror = (w: Limb): Limb => (w.length === 2 ? [180 - w[0], 180 - w[1]] : [200 - w[0], w[1], -w[2]]);

/** Every limb filled in, so any two poses can be blended number by number. */
function full(p: Pose, isFront?: boolean) {
  const [near, far] = p.f ?? [0, 0];
  return { hip: p.hip, t: p.t, bend: p.bend ?? 0, n: p.n ?? p.t, a: p.a, A: p.A ?? (isFront ? mirror(p.a) : p.a), l: p.l, L: p.L ?? (isFront ? mirror(p.l) : p.l), f: isFront && !p.f ? [35, 145] : [near, far], k: p.k ?? 1, lift: p.lift ?? 0 };
}
type Full = ReturnType<typeof full>;
const blend = <V,>(a: V, b: V, x: number): V =>
  (typeof a === "number" ? a + ((b as number) - a) * x : Array.isArray(a) ? a.map((v, i) => blend(v, (b as unknown[])[i], x)) : Object.fromEntries(Object.entries(a as object).map(([k, v]) => [k, blend(v, (b as Record<string, unknown>)[k], x)]))) as V;

function draw(p: Full, isFront?: boolean) {
  const chest = go(p.hip, p.t, 44 * p.k), side = isFront ? 1 : 0, across = p.t + 90;
  const lifted: Pt = [chest[0], chest[1] - p.lift];
  const sNear = go(lifted, across, 13 * side), sFar = side ? go(lifted, across, -13) : ([chest[0] + 4, chest[1]] as Pt);
  const hNear = go(p.hip, across, 7 * side), hFar = side ? go(p.hip, across, -7) : ([p.hip[0] + 4, p.hip[1]] as Pt);
  const nearArm = limb(sNear, p.a, 24, 24), farArm = limb(sFar, p.A, 24, 24), nearLeg = limb(hNear, p.l, 34, 32), farLeg = limb(hFar, p.L, 34, 32);
  const mid: Pt = [(p.hip[0] + chest[0]) / 2 + 2 * p.bend * Math.sin(p.t * RAD), (p.hip[1] + chest[1]) / 2 - 2 * p.bend * Math.cos(p.t * RAD)];
  const head = go(chest, p.n, 23);
  return {
    torso: `M${r(p.hip[0])} ${r(p.hip[1])}Q${r(mid[0])} ${r(mid[1])} ${r(chest[0])} ${r(chest[1])}`, shoulders: path(sFar, sNear), neck: path(chest, head),
    nearArm: path(sNear, ...nearArm), farArm: path(sFar, ...farArm), nearLeg: path(hNear, ...nearLeg, go(nearLeg[1], p.f[0], 10)), farLeg: path(hFar, ...farLeg, go(farLeg[1], p.f[1], 10)),
    head: `${r(head[0])} ${r(head[1])}`, turn: `${r(p.n + 90)}`, nearHand: nearArm[1].map(r).join(" "), farHand: farArm[1].map(r).join(" "),
    hands: [(nearArm[1][0] + farArm[1][0]) / 2, (nearArm[1][1] + farArm[1][1]) / 2].map(r).join(" "),
  };
}
export type Frame = ReturnType<typeof draw>;

/** One full loop: each pose is held for a moment, then eases into the next. `times` runs from 0 to 1. */
export function framesOf(m: Move): { frames: Frame[]; times: number[]; view: string } {
  const poses = m.poses.map((p) => full(p, m.front)), frames: Frame[] = [], times: number[] = [], part = 1 / poses.length, hold = 0.22;
  poses.forEach((p, i) => {
    const next = poses[(i + 1) % poses.length];
    frames.push(draw(p, m.front)); times.push(i * part);
    for (let s = 0; s < STEPS; s++) { const x = s / STEPS; frames.push(draw(blend(p, next, (1 - Math.cos(Math.PI * x)) / 2), m.front)); times.push((i + hold + (1 - hold) * x) * part); }
  });
  frames.push(frames[0]); times.push(1);
  // Zoom to the whole movement, floor included, in a 3:2 frame.
  const xs: number[] = [], ys: number[] = [];
  for (const f of frames) for (const p of [f.head, f.nearHand, f.farHand, f.nearLeg, f.farLeg]) p.match(/-?[\d.]+/g)!.forEach((n, i) => (i % 2 ? ys : xs).push(+n));
  const left = Math.min(...xs) - 22, right = Math.max(...xs) + 22, h = Math.max(112, 142 - Math.min(...ys) + 26, (right - left) / 1.5);
  const view = [(left + right) / 2 - h * 0.75, 142 - h, h * 1.5, h].map(r).join(" ");
  return { frames, view, times: times.map((n) => Math.round(n * 1000) / 1000) };
}
