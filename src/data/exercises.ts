type X = { m: string[]; h: string[] };
const x = (m: string, h = ''): X => ({ m: m.split(' '), h: h ? h.split(' ') : [] });
/** m = muscles that do the main work, h = helpers */
export const EX: Record<string, X> = {
  'Bench press': x('chest', 'triceps shoulders'), 'Incline dumbbell press': x('chest', 'shoulders triceps'), 'Dumbbell press': x('chest', 'triceps shoulders'), 'Push-up': x('chest', 'triceps shoulders abs'), 'Cable fly': x('chest', 'shoulders'), 'Dips': x('triceps chest', 'shoulders'),
  'Overhead press': x('shoulders', 'triceps traps'), 'Dumbbell shoulder press': x('shoulders', 'triceps'), 'Lateral raise': x('shoulders', 'traps'), 'Rear delt fly': x('shoulders midback', 'traps'), 'Face pull': x('midback shoulders', 'traps'), 'Shrug': x('traps', 'forearms'),
  'Deadlift': x('hamstrings glutes lowerback', 'traps quads forearms lats'), 'Romanian deadlift': x('hamstrings glutes', 'lowerback forearms'), 'Back extension': x('lowerback', 'glutes hamstrings'), 'Pull-up': x('lats', 'biceps midback forearms'), 'Lat pulldown': x('lats', 'biceps midback'), 'Barbell row': x('midback lats', 'biceps lowerback'), 'Dumbbell row': x('lats midback', 'biceps forearms'), 'Seated cable row': x('midback lats', 'biceps'),
  'Barbell curl': x('biceps', 'forearms'), 'Dumbbell curl': x('biceps', 'forearms'), 'Hammer curl': x('biceps forearms'), 'Skull crusher': x('triceps', 'forearms'), 'Rope pushdown': x('triceps'), 'Overhead triceps extension': x('triceps'), 'Wrist curl': x('forearms'), 'Farmer’s carry': x('forearms traps', 'abs obliques'),
  'Back squat': x('quads glutes', 'hamstrings lowerback adductors'), 'Front squat': x('quads', 'glutes abs'), 'Goblet squat': x('quads glutes', 'adductors'), 'Leg press': x('quads', 'glutes adductors'), 'Lunge': x('quads glutes', 'hamstrings adductors'), 'Bulgarian split squat': x('quads glutes', 'adductors'), 'Leg extension': x('quads'), 'Leg curl': x('hamstrings', 'calves'), 'Hip thrust': x('glutes', 'hamstrings'), 'Adductor machine': x('adductors'), 'Calf raise': x('calves'),
  'Plank': x('abs', 'obliques lowerback'), 'Hanging leg raise': x('abs', 'obliques'), 'Cable crunch': x('abs'), 'Russian twist': x('obliques', 'abs'), 'Side plank': x('obliques', 'abs'),
};
export const TIMED = new Set(['Plank', 'Side plank']);
/** Swaps that hit the same main muscle, closest match first. */
export const swaps = (n: string) => { const a = EX[n]; if (!a) return []; return Object.keys(EX).filter(k => k !== n && EX[k].m.some(m => a.m.includes(m))).sort((p, q) => s(q) - s(p)); function s(k: string) { return EX[k].m.filter(m => a.m.includes(m)).length * 2 + EX[k].h.filter(m => a.h.includes(m)).length; } };
