/* SSAT Climb — Math section content.
   Nine question types, taken from the quantitative questions missed on Practice Tests 1 and 2.
   Each type has a generator that makes a fresh, original problem every time (no calculator needed, like the SSAT).
   A generator returns { q, ch: [5 choice strings], a: index of the right choice, why }. */
(() => {
'use strict';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const M = '−'; // real minus sign
function num(n) { // 7750 → "7,750", −2 → "−2", 7.75 → "7.75"
  const r = Math.round(n * 10000) / 10000;
  return (r < 0 ? M : '') + Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: 4 });
}
const ord = n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] || 'th'));
const sgn = c => c < 0 ? `${M} ${-c}` : `+ ${c}`;            // "+ 4" / "− 4" after a term
const par = n => n < 0 ? `(${M}${-n})` : String(n);           // (−3) in substitutions
const roundSig2 = x => { if (x === 0) return 0; const p = Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 1); return Math.round(x / p) * p; };
const SUP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷' };
function factor(n) { const f = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) f.push([p, e]); } if (n > 1) f.push([n, 1]); return f; }
const fstrP = n => factor(n).map(([p, e]) => p + (e > 1 ? SUP[e] : '')).join(' × ');
const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };

// fractions for slope questions
function F(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
const fneg = a => F(-a.n, a.d);
const finv = a => F(a.d, a.n);
const fint = n => F(n, 1);
const fval = a => a.n / a.d;
const fstr = a => a.d === 1 ? num(a.n) : `${a.n < 0 ? M : ''}${Math.abs(a.n)}/${a.d}`;
const fpar = a => a.n < 0 ? `(${fstr(a)})` : fstr(a);
const coef = m => m.d === 1 ? (m.n === 1 ? '' : m.n === -1 ? M : num(m.n)) : `${m.n < 0 ? M : ''}(${Math.abs(m.n)}/${m.d})`;
const lineStr = (m, b) => `y = ${coef(m)}x${b === 0 ? '' : ' ' + sgn(b)}`;

// correct answer + wrong answers built from common mistakes → 5 different choices.
// Number choices are listed smallest to largest, like the SSAT.
function choices(correct, wrongs, o = {}) {
  const fmt = o.fmt || num, val = o.val || (v => v);
  const ok = v => v != null && isFinite(val(v)) && (o.min == null || val(v) >= o.min) && (!o.int || Number.isInteger(val(v)));
  const seen = new Set([fmt(correct)]), w = [];
  const add = v => { if (w.length < 4 && ok(v) && !seen.has(fmt(v))) { seen.add(fmt(v)); w.push(v); } };
  wrongs.forEach(add);
  for (let i = 1; w.length < 4 && i < 80; i++) add(o.fill ? o.fill(i) : val(correct) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (o.step || 1));
  if (w.length < 4) return null;
  let list = [correct, ...w];
  if (o.sort !== false) list.sort((x, y) => val(x) - val(y)); else if (o.order) list.sort((x, y) => o.order(x) - o.order(y));
  return { ch: list.map(fmt), a: list.indexOf(correct) };
}
const Q = (q, c, why) => c && Object.assign({ q, why }, c);

// ======================= 1. Unit conversions =======================
function genUnits() {
  const v = R(0, 4);
  if (v === 0) {
    const [one, many, lo, hi] = pick([['glass bead', 'glass beads', 24, 96], ['grain of rice', 'grains of rice', 21, 29], ['sunflower seed', 'sunflower seeds', 45, 75], ['paper clip', 'paper clips', 310, 990]]);
    const x = R(lo, hi), n = pick([40, 80, 125, 200, 250, 400, 500, 800]);
    const mg = x * n, g = mg / 1000;
    return Q(`One ${one} weighs ${x} milligrams. How many grams do ${n} ${many} weigh?`,
      choices(g, [g * 10, g / 10, mg, g * 100, g / 100], { min: 0.0001 }),
      `${n} × ${x} mg = ${num(mg)} mg. A gram is 1,000 milligrams, so divide by 1,000 (move the decimal point 3 places left): ${num(mg)} mg = ${num(g)} g. Check: grams should be a much smaller number than milligrams.`);
  }
  if (v === 1) {
    const x = pick([250, 300, 350, 400, 450, 500, 600, 750]), n = pick([12, 16, 18, 24, 30, 36, 40]);
    const ml = x * n, l = ml / 1000;
    return Q(`A water bottle holds ${x} milliliters. How many liters of water are in ${n} full bottles?`,
      choices(l, [l * 10, l / 10, ml, l * 100], { min: 0.0001 }),
      `${n} × ${x} mL = ${num(ml)} mL. A liter is 1,000 milliliters: ${num(ml)} ÷ 1,000 = ${num(l)} liters.`);
  }
  if (v === 2) {
    const x = R(55, 85), n = pick([200, 400, 500, 600, 800, 1000, 1200]);
    const cm = x * n, m = cm / 100;
    return Q(`Each of Maya's steps is ${x} centimeters long. How many meters does she walk in ${num(n)} steps?`,
      choices(m, [m * 10, m / 10, cm, m / 1000], { min: 0.0001 }),
      `${num(n)} × ${x} cm = ${num(cm)} cm. A meter is 100 centimeters: ${num(cm)} ÷ 100 = ${num(m)} meters.`);
  }
  if (v === 3) {
    const G = pick([200, 250, 300, 400, 500, 600, 750]), c = pick([12, 20, 24, 26, 28, 30, 36]);
    const [what, where] = pick([['orange juice', 'A juice factory has'], ['apple cider', 'A cider mill has'], ['iced tea', 'A tea company has']]);
    const exact = G * 128 / c, best = roundSig2(exact);
    return Q(`${where} ${G} gallons of ${what}. Of the following, which is the best approximation for the number of ${c}-fluid-ounce bottles that can be filled? (1 gallon = 128 fluid ounces)`,
      choices(best, [roundSig2(G * 128), roundSig2(G * 32 / c), roundSig2(G * 16 / c), roundSig2(G * 8 / c), roundSig2(G * 4 / c)], { min: 1 }),
      `First change gallons to fluid ounces: ${G} × 128 = ${num(G * 128)} fluid ounces. Then divide by ${c} ounces per bottle: ${num(G * 128)} ÷ ${c} ≈ ${num(Math.round(exact))}. The closest choice is ${num(best)}. Estimate fast: round ${c} to a friendly number and divide.`);
  }
  const p = pick([8, 12, 15, 18, 24, 25]), h = R(1, 3), m = pick([10, 15, 20, 30, 45]);
  const mins = 60 * h + m, tot = p * mins;
  return Q(`A printer prints ${p} pages per minute. How many pages does it print in ${h} hour${h > 1 ? 's' : ''} and ${m} minutes?`,
    choices(tot, [p * (100 * h + m), p * 60 * h, p * (h + m), p * 60 * h + m], { min: 1 }),
    `Change everything to minutes: ${h} hour${h > 1 ? 's' : ''} and ${m} minutes = ${h} × 60 + ${m} = ${mins} minutes. Then ${mins} × ${p} = ${num(tot)} pages. (Careful: ${h} hour${h > 1 ? 's' : ''} ${m} minutes is not ${h}${m} minutes.)`);
}

// ======================= 2. Cube puzzles =======================
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const key = (x, y, z) => `${x},${y},${z}`;
function cubeSet(n) { const s = new Set(); for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) s.add(key(x, y, z)); return s; }
function surface(s) { let a = 0; s.forEach(k => { const [x, y, z] = k.split(',').map(Number); DIRS.forEach(([dx, dy, dz]) => { if (!s.has(key(x + dx, y + dy, z + dz))) a++; }); }); return a; }
// painted faces of each small cube: which outside faces of the big cube it touches
function paintOf(n, x, y, z) { const f = []; if (x === 0) f.push('L'); if (x === n - 1) f.push('R'); if (y === 0) f.push('F'); if (y === n - 1) f.push('B'); if (z === 0) f.push('D'); if (z === n - 1) f.push('U'); return f; }
function genCubes() {
  const v = R(0, 2);
  if (v === 0) {
    const n = pick([3, 4, 4, 5]); const cnt = [0, 0, 0, 0];
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) cnt[paintOf(n, x, y, z).length]++;
    const k = pick([0, 1, 1, 2, 2]);
    const ask = k === 0 ? 'have no paint on any face' : `have paint on exactly ${k} face${k > 1 ? 's' : ''}`;
    return Q(`A large cube is made of ${n ** 3} small cubes (${n} × ${n} × ${n}). All six outside faces of the large cube are painted. How many of the small cubes ${ask}?`,
      choices(cnt[k], [...cnt.filter((_, i) => i !== k), n * n, 6 * n * n, 4 * (n - 2), 6 * (n - 2)], { min: 0 }),
      `Sort the small cubes by where they sit. Corners touch 3 painted faces: 8 cubes. Edge cubes (not corners) touch 2: 12 edges × ${n - 2} = ${cnt[2]}. Face-center cubes touch 1: 6 faces × ${(n - 2) ** 2} = ${cnt[1]}. Hidden inside, no paint: ${n - 2}³ = ${cnt[0]}. Check: ${cnt[3]} + ${cnt[2]} + ${cnt[1]} + ${cnt[0]} = ${n ** 3}.`);
  }
  if (v === 1) {
    const n = pick([3, 3, 4]);
    const c = { one: 0, both: 0, red: 0, blue: 0, none: 0 };
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
      const f = paintOf(n, x, y, z), r = f.some(s => s === 'U' || s === 'D'), b = f.some(s => 'LRFB'.includes(s));
      if (r && b) c.both++; else if (r) c.red++; else if (b) c.blue++; else c.none++;
    }
    c.one = c.red + c.blue;
    const [ask, ans, sum] = pick([['are painted with only one color', c.one, `Only one color = red only + blue only = ${c.red} + ${c.blue} = ${c.one}.`], ['are painted with both colors', c.both, `Both colors = ${c.both}.`], ['are painted red only', c.red, `Red only = ${c.red}.`], ['are painted blue only', c.blue, `Blue only = ${c.blue}.`], ['have no paint at all', c.none, `No paint = ${c.none}.`]]);
    const rim = 4 * (n - 1), mid = (n - 2) * (n - 2);
    return Q(`A large cube is made of ${n ** 3} small cubes (${n} × ${n} × ${n}). The top and bottom faces of the large cube are painted red, and the other four faces are painted blue. How many of the small cubes ${ask}?`,
      choices(ans, [c.one, c.both, c.red, c.blue, c.none, c.red + c.both, c.blue + c.both, 2 * n * n].filter(x => x !== ans), { min: 0 }),
      `Go layer by layer. Top and bottom layers: the ${rim} cubes around the edge of each layer also touch a side, so they have both colors (${c.both} in all); the ${mid} center cube${mid > 1 ? 's' : ''} of each layer ${mid > 1 ? 'are' : 'is'} red only (${c.red}). ${n === 3 ? 'The middle layer' : `Each of the ${n - 2} middle layers`}: the ${rim} outside cubes are blue only (${c.blue}${n > 3 ? ' in all' : ''}); the ${mid} inside ${mid > 1 ? 'are' : 'is'} unpainted (${c.none}${n > 3 ? ' in all' : ''}). ${sum}`);
  }
  const n = 3, top = n - 1;
  const opts = [
    ['one corner cube', [[0, 0, top]]],
    ['one cube from the middle of a top edge (not a corner)', [[1, 0, top]]],
    ['the center cube of the top face', [[1, 1, top]]],
    ['the 3 cubes along one top edge', [[0, 0, top], [1, 0, top], [2, 0, top]]],
    ['the 3 cubes in the center column, running from the center of the top face straight down to the center of the bottom face', [[1, 1, 0], [1, 1, 1], [1, 1, 2]]],
    ['the 2 cubes at the top corners of the front face', [[0, 0, top], [2, 0, top]]],
    ['the whole top layer of 9 cubes', [0, 1, 2].flatMap(x => [0, 1, 2].map(y => [x, y, top]))],
  ];
  const [desc, rem] = pick(opts);
  const full = cubeSet(n), after = new Set(full); rem.forEach(c => after.delete(key(...c)));
  const A0 = surface(full), A1 = surface(after), d = A1 - A0;
  let lost = 0, gained = 0;
  rem.forEach(([x, y, z]) => DIRS.forEach(([dx, dy, dz]) => { const k2 = key(x + dx, y + dy, z + dz); if (!full.has(k2)) lost++; else if (after.has(k2)) gained++; }));
  const why = `Each small cube face has area 1. Taking the cube${rem.length > 1 ? 's' : ''} out removes ${lost} outside face${lost === 1 ? '' : 's'}, but uncovers ${gained} face${gained === 1 ? '' : 's'} of the cubes that were touching ${rem.length > 1 ? 'them' : 'it'}. Change: ${gained} − ${lost} = ${d < 0 ? M + -d : d}. Original: 6 faces × 9 = 54, so the new figure has ${A1}.`;
  const lead = `A large cube is made of 27 small cubes, each with edges of 1 unit (3 × 3 × 3). Suppose ${desc} ${rem.length > 1 ? 'are' : 'is'} removed.`;
  if (Math.random() < 0.5) {
    const txt = x => x === 0 ? 'It stays the same' : x < 0 ? `It is ${-x} square unit${x === -1 ? '' : 's'} less` : `It is ${x} square unit${x === 1 ? '' : 's'} greater`;
    return Q(`${lead} How does the surface area of the new figure compare with the surface area of the original cube?`,
      choices(d, [-lost, gained, -rem.length, 0, -6 * rem.length, 2, -2, 4], { fmt: txt }), why);
  }
  return Q(`${lead} What is the surface area of the new figure, in square units?`,
    choices(A1, [A0 - lost, A0, A0 + gained, A0 - rem.length, A0 - 6 * rem.length], { min: 1 }), why);
}

// ======================= 3. Functions & negative numbers =======================
function genFunctions() {
  const v = R(0, 5), a = R(1, 3), x = -a;
  let c = R(-5, 6); if (c === 0) c = 1;
  if (v === 0) {
    const ans = a ** 3 + c;
    return Q(`The function g is defined by g(x) = (${M}x)³ ${sgn(c)}. What is the value of g(${M}${a})?`,
      choices(ans, [-(a ** 3) + c, a ** 3 - c, -(a ** 3) - c, 3 * a + c, c]),
      `Replace x with (${M}${a}): g(${M}${a}) = (${M}(${M}${a}))³ ${sgn(c)} = (${a})³ ${sgn(c)} = ${a ** 3} ${sgn(c)} = ${num(ans)}. Two minus signs make a plus before you cube.`);
  }
  if (v === 1) {
    const ans = -(a * a) + c;
    return Q(`If f(x) = ${M}x² ${sgn(c)}, what is the value of f(${M}${a})?`,
      choices(ans, [a * a + c, -(a * a) - c, a * a - c, 2 * a + c, -2 * a + c]),
      `${M}x² means "square x first, then make it negative." f(${M}${a}) = ${M}(${M}${a})² ${sgn(c)} = ${M}(${a * a}) ${sgn(c)} = ${num(ans)}. Only (${M}x)² would be positive.`);
  }
  if (v === 2) {
    const b = R(2, 5), ans = a * a + a * b;
    return Q(`If h(x) = x² ${M} ${b}x, what is the value of h(${M}${a})?`,
      choices(ans, [a * a - a * b, -(a * a) + a * b, -(a * a) - a * b, -2 * a + a * b, 2 * a - a * b]),
      `h(${M}${a}) = (${M}${a})² ${M} ${b}(${M}${a}) = ${a * a} + ${a * b} = ${ans}. Subtracting a negative is adding.`);
  }
  if (v === 3) {
    const ans = -2 * a ** 3 + a;
    return Q(`If f(x) = 2x³ ${M} x, what is the value of f(${M}${a})?`,
      choices(ans, [2 * a ** 3 - a, -2 * a ** 3 - a, -8 * a ** 3 + a, 2 * a ** 3 + a, -6 * a + a]),
      `f(${M}${a}) = 2(${M}${a})³ ${M} (${M}${a}) = 2(${M}${a ** 3}) + ${a} = ${M}${2 * a ** 3} + ${a} = ${num(ans)}. A negative number cubed stays negative. Only x is cubed, not the 2.`);
  }
  if (v === 4) {
    const k = R(2, 3), p = R(2, 4), q = R(1, 4), ans = p * p + k * q;
    return Q(`For all numbers x and y, let x ◆ y be defined as x² ${M} ${k}y. What is the value of (${M}${p}) ◆ (${M}${q})?`,
      choices(ans, [p * p - k * q, -(p * p) + k * q, -(p * p) - k * q, -2 * p + k * q, 2 * p + k * q]),
      `Put (${M}${p}) where x is and (${M}${q}) where y is: (${M}${p})² ${M} ${k}(${M}${q}) = ${p * p} + ${k * q} = ${ans}.`);
  }
  const d = R(3, 6), s = R(0, d - 1), c1 = R(1, 5), g = s - d, ans = g * g + c1;
  return Q(`If f(x) = x² + ${c1} and g(x) = x ${M} ${d}, what is the value of f(g(${s}))?`,
    choices(ans, [s * s + c1 - d, -(g * g) + c1, 2 * g + c1, -2 * g + c1, g * g - c1]),
    `Work from the inside out. g(${s}) = ${s} ${M} ${d} = ${num(g)}. Then f(${num(g)}) = (${num(g)})² + ${c1} = ${g * g} + ${c1} = ${ans}. (Doing f first gives g(f(${s})), a different number.)`);
}

// ======================= 4. Prime factors & divisibility =======================
function genFactors() {
  const v = R(0, 3);
  if (v === 0) {
    for (let t = 0; t < 200; t++) {
      const K = pick([36, 45, 72, 75, 90, 100, 150, 180, 200, 225, 300, 360, 450]);
      const fk = factor(K); let A = 1, partial = false, shares = false;
      fk.forEach(([p, e]) => { const f = R(0, e); if (f < e) partial = true; if (f > 0) shares = true; A *= p ** f; });
      A *= pick([2, 3, 4, 7, 8, 9, 11, 13].filter(x => gcd(x, K) === 1) .concat([1]));
      if (!partial || !shares || A < 12 || A > 400 || A % K === 0 || K % A === 0) continue;
      const ans = K / gcd(K, A);
      if (ans < 3) continue;
      const pr = fk.map(([p]) => p);
      const wr = [gcd(K, A), ...pr.map(p => ans * p), ...pr.map(p => ans / p), K, ...divisors(K)].filter(x => Number.isInteger(x) && x > 1 && x !== ans);
      return Q(pick([`If m is a positive integer, what is the least value of m for which ${K} is a factor of ${A}m?`, `What is the smallest positive integer m such that ${A} × m is divisible by ${K}?`]),
        choices(ans, wr, { min: 2, int: true }),
        `Break both into primes. ${K} = ${fstrP(K)}. ${A} = ${fstrP(A)}. ${A} already supplies ${fstrP(gcd(K, A))} of what ${K} needs, so m must supply the rest: ${fstrP(ans) === String(ans) ? ans : `${fstrP(ans)} = ${ans}`}. Check: ${A} × ${ans} = ${num(A * ans)}, and ${num(A * ans)} ÷ ${K} = ${num(A * ans / K)}.`);
    }
  }
  if (v === 1) {
    const A = pick([12, 18, 20, 24, 28, 45, 50, 54, 72, 75, 80, 96, 98, 108, 150]);
    const ans = factor(A).filter(([, e]) => e % 2).reduce((x, [p]) => x * p, 1);
    const wr = [A, ans * 2, ans * 3, ans * 4, A / ans, ...factor(A).map(([p]) => p)].filter(x => x > 1 && x !== ans && Number.isInteger(x));
    return Q(`What is the smallest positive integer n such that ${A}n is a perfect square?`,
      choices(ans, wr, { min: 2, int: true }),
      `${A} = ${fstrP(A)}. A perfect square has every prime an even number of times. The primes with an odd count need one more each: n = ${fstrP(ans) === String(ans) ? ans : `${fstrP(ans)} = ${ans}`}. Check: ${A} × ${ans} = ${A * ans} = ${Math.round(Math.sqrt(A * ans))}².`);
  }
  if (v === 2) {
    const [a, b] = pick([[6, 8], [12, 18], [10, 15], [9, 12], [14, 21], [16, 24], [20, 30], [8, 12], [15, 25]]);
    const L = lcm(a, b);
    return Q(`One light blinks every ${a} seconds and another blinks every ${b} seconds. They just blinked at the same time. In how many seconds will they next blink at the same time?`,
      choices(L, [a * b, gcd(a, b), a + b, 2 * L, L / 2], { min: 1, int: true }),
      `You need the least common multiple. Multiples of ${a}: ${[1, 2, 3, 4, 5].map(i => a * i).join(', ')}… Multiples of ${b}: ${[1, 2, 3, 4].map(i => b * i).join(', ')}… The first one in both lists is ${L}. (${a} × ${b} = ${a * b} works too, but it isn't the next time.)`);
  }
  const g = pick([4, 6, 8, 9, 12, 14]), [p, q] = pick([[3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [5, 6]]);
  const a = g * p, b = g * q;
  return Q(`Ms. Lee has ${a} pencils and ${b} erasers. She wants to make identical supply kits, using all of the pencils and all of the erasers. What is the greatest number of kits she can make?`,
    choices(g, [lcm(a, b), p, q, g / 2, a + b, g * 2], { min: 1, int: true }),
    `The number of kits has to divide both ${a} and ${b} evenly, and you want the biggest one: the greatest common factor. ${a} = ${fstrP(a)}, ${b} = ${fstrP(b)}; shared part = ${g}. Each kit gets ${p} pencils and ${q} erasers.`);
}

// ======================= 5. Slopes & lines =======================
const SLOPES = [[2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2], [2, 3], [-3, 2], [4, 1], [-1, 4], [3, 4], [-1, 3]];
function genLines() {
  const v = R(0, 3), m = F(...pick(SLOPES)), b = R(-4, 5);
  let x1 = R(-3, 5), x2 = R(-4, 4); if (x2 === x1) x2 = x1 - 5;
  const y1 = R(-3, 5), dx = fint(x2 - x1), y = fint(y1);
  const opt = { fmt: fstr, val: fval };
  if (v === 0 || v === 1) {
    const perp = v === 0, p = fneg(finv(m)), use = perp ? p : m, other = perp ? m : p;
    const k = fadd(y, fmul(use, dx));
    const wr = [fadd(y, fmul(other, dx)), fadd(y, fmul(finv(m), dx)), fadd(y, fmul(fneg(m), dx)), fadd(y, fmul(use, fneg(dx))), fadd(fneg(y), fmul(use, dx))];
    return Q(`In the xy-plane, the points (${num(x1)}, ${num(y1)}) and (${num(x2)}, k) lie on a line that is ${perp ? 'perpendicular' : 'parallel'} to the line ${lineStr(m, b)}. What is the value of k?`,
      choices(k, wr, Object.assign({ fill: i => fadd(k, fint(i % 2 ? Math.ceil(i / 2) : -Math.ceil(i / 2))) }, opt)),
      `The line ${lineStr(m, b)} has slope ${fstr(m)}. ${perp ? `A perpendicular line has the negative reciprocal slope: flip it and change the sign → ${fstr(p)}.` : `A parallel line has the same slope, ${fstr(m)}.`} Slope = (k ${M} ${par(y1)}) ÷ (${num(x2)} ${M} ${par(x1)}) = ${fstr(use)}. So k ${M} ${par(y1)} = ${fstr(use)} × ${fpar(dx)} = ${fstr(fmul(use, dx))}, and k = ${fstr(k)}.`);
  }
  if (v === 2) {
    let y2 = R(-4, 6); if (y2 === y1) y2 = y1 + 3;
    const s = F(y2 - y1, x2 - x1);
    return Q(`What is the slope of the line that passes through the points (${num(x1)}, ${num(y1)}) and (${num(x2)}, ${num(y2)})?`,
      choices(s, [finv(s), fneg(s), fneg(finv(s)), x2 + x1 !== 0 ? F(y2 + y1, x2 + x1) : null], Object.assign({ fill: i => fadd(s, fint(i % 2 ? Math.ceil(i / 2) : -Math.ceil(i / 2))) }, opt)),
      `Slope = change in y ÷ change in x = (${num(y2)} ${M} ${par(y1)}) ÷ (${num(x2)} ${M} ${par(x1)}) = ${num(y2 - y1)} ÷ ${num(x2 - x1)} = ${fstr(s)}. Keep the same point first on top and bottom.`);
  }
  const bb = fadd(y, fneg(fmul(m, fint(x1))));
  return Q(`A line with slope ${fstr(m)} passes through the point (${num(x1)}, ${num(y1)}). What is the y-coordinate of the point where the line crosses the y-axis?`,
    choices(bb, [fadd(y, fmul(m, fint(x1))), fneg(bb), fint(y1), fadd(y, fneg(m)), m], Object.assign({ fill: i => fadd(bb, fint(i % 2 ? Math.ceil(i / 2) : -Math.ceil(i / 2))) }, opt)),
    `Use y = mx + b with the point: ${num(y1)} = ${fstr(m)} × ${par(x1)} + b, so ${num(y1)} = ${fstr(fmul(m, fint(x1)))} + b and b = ${fstr(bb)}. The line crosses the y-axis at (0, ${fstr(bb)}).`);
}

// ======================= 6. Word problems: answer what's asked =======================
function genWords() {
  const v = R(0, 3);
  if (v === 0) {
    for (let t = 0; t < 100; t++) {
      const k = R(3, 8), p = R(6, 18), L = k * p + R(1, p - 1);
      if (L > 150) continue; const left = L - k * p;
      const [thing, unit] = pick([['rope', 'inches'], ['ribbon', 'inches'], ['board', 'centimeters'], ['pipe', 'inches']]);
      return Q(`${k} equal pieces, each ${p} ${unit} long, are cut from a ${thing} that is ${L} ${unit} long. What is the length, in ${unit}, of the piece that is left over?`,
        choices(left, [L - (k - 1) * p, Math.floor(L / k), p, k * p, left + p, Math.abs(p - left)], { min: 1, int: true }),
        `The ${k} pieces use ${k} × ${p} = ${k * p} ${unit}. Left over: ${L} ${M} ${k * p} = ${left} ${unit}. Check by adding back: ${k * p} + ${left} = ${L} ✓.`);
    }
  }
  if (v === 1) {
    const ft = R(4, 9), inch = pick([5, 7, 8, 9, 10, 11]), tot = ft * 12, pieces = Math.floor(tot / inch), left = tot - pieces * inch;
    if (left === 0) return genWords();
    return Q(`A ribbon is ${ft} feet long. Jada cuts as many ${inch}-inch pieces as she can. How many inches of ribbon are left over? (1 foot = 12 inches)`,
      choices(left, [ft * 10 % inch, Math.floor(ft * 10 / inch), pieces, inch - left, tot % (inch + 1)], { min: 0, int: true }),
      `Change to inches first: ${ft} × 12 = ${tot} inches. ${tot} ÷ ${inch} = ${pieces} pieces (${pieces} × ${inch} = ${pieces * inch}), with ${tot} ${M} ${pieces * inch} = ${left} inches left over. The question asks for the leftover, not the number of pieces.`);
  }
  if (v === 2) {
    const D = pick([10, 20, 25, 30, 40]), price = pick([1.25, 1.75, 2.35, 2.45, 3.15, 3.65, 4.25]), k = R(3, 6);
    if (price * k >= D) return genWords();
    const left = Math.round((D - price * k) * 100) / 100, fm = x => '$' + x.toFixed(2);
    return Q(`Leo has ${fm(D)}. He buys ${k} notebooks that cost ${fm(price)} each. How much money does he have left?`,
      choices(left, [D - price, Math.round((D - price * (k - 1)) * 100) / 100, Math.round(price * k * 100) / 100, Math.round((D - price * (k + 1)) * 100) / 100, Math.round((left + 1) * 100) / 100], { fmt: fm, min: 0.01, step: 0.5 }),
      `${k} × ${fm(price)} = ${fm(price * k)}. ${fm(D)} ${M} ${fm(price * k)} = ${fm(left)}. Line up the decimal points when you subtract.`);
  }
  const s = pick([7, 8, 9, 12, 14, 15]), t = R(40, 130);
  if (t % s === 0) return genWords();
  const need = Math.ceil(t / s);
  return Q(`${t} students are going on a field trip. Each van holds ${s} students. What is the least number of vans needed so that every student has a seat?`,
    choices(need, [need - 1, need + 1, s, t - s * (need - 1)], { min: 1, int: true }),
    `${t} ÷ ${s} = ${Math.floor(t / s)} remainder ${t % s}. ${Math.floor(t / s)} vans leave ${t % s} students without a seat, so you need one more: ${need}. When the question is "how many are needed," round up.`);
}

// ======================= 7. Patterns & sequences =======================
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function genSequences() {
  const v = R(0, 3);
  if (v === 0) {
    const km = Math.random() < 0.6;
    const a = km ? pick([50, 60, 70, 75, 80, 90, 100]) : R(8, 15), d = km ? pick([5, 10, 15, 20, 25]) : pick([2, 3, 4, 5]), T = km ? pick([3, 4, 5, 6, 8]) * 100 : pick([40, 50, 60, 75, 80]);
    const strict = Math.random() < 0.6;
    let n = 1; while (strict ? !(a + (n - 1) * d > T) : !(a + (n - 1) * d >= T)) n++;
    const f = x => km ? num(x / 100) : String(x), u = km ? 'km' : 'pages';
    const val = j => a + (j - 1) * d;
    const q = km ? `Ana begins training for a race by running ${f(a)} km on the first day, ${f(a + d)} km on the second day, and ${f(a + 2 * d)} km on the third day. If she keeps adding the same amount each day, on which day will she first run ${strict ? 'more than' : 'at least'} ${f(T)} km?`
      : `Sam reads ${a} pages on the first day, ${a + d} pages on the second day, and ${a + 2 * d} pages on the third day. If he keeps adding the same number of pages each day, on which day will he first read ${strict ? 'more than' : 'at least'} ${T} pages?`;
    return Q(q, choices(n, [n - 1, n + 1, Math.ceil(T / d), Math.floor((T - a) / d), n + 10, n - 2], { fmt: x => `The ${ord(x)} day`, min: 2, int: true }),
      `Each day adds ${f(d)} ${u}. Day n: ${f(a)} + (n ${M} 1) × ${f(d)}. Check around your answer: day ${n - 1} = ${f(val(n - 1))} ${u} (${strict ? 'not more than' : 'less than'} ${f(T)}), day ${n} = ${f(val(n))} ${u} ✓. Always test the day before — "${strict ? 'more than' : 'at least'}" can change the answer by one.`);
  }
  if (v === 1) {
    const a = R(3, 12), d = R(3, 8), n = pick([20, 25, 30, 40, 50]), ans = a + (n - 1) * d;
    return Q(`The first term of a sequence is ${a}, and each term after the first is ${d} more than the term before it. What is the ${ord(n)} term?`,
      choices(ans, [a + n * d, n * d, a * n, ans - 2 * d, a + (n - 2) * d], { min: 1, int: true }),
      `From the 1st term to the ${ord(n)} term you add ${d} only ${n - 1} times (not ${n}). ${a} + ${n - 1} × ${d} = ${a} + ${(n - 1) * d} = ${ans}.`);
  }
  if (v === 2) {
    const s = R(0, 6), N = R(30, 120), ansI = (s + N - 1) % 7;
    const day = i => DAYS[((i % 7) + 7) % 7];
    return Q(`The 1st day of a summer program is a ${DAYS[s]}. On what day of the week is the ${ord(N)} day of the program?`,
      choices(ansI, [(s + N) % 7, (s + N - 2) % 7, (N % 7), (s + N + 1) % 7, (s + N - 3) % 7], { fmt: day, sort: false, order: i => i }),
      `Days repeat every 7. Day ${N} is ${N - 1} days after day 1. ${N - 1} ÷ 7 = ${Math.floor((N - 1) / 7)} weeks with remainder ${(N - 1) % 7}, so count ${(N - 1) % 7} day${(N - 1) % 7 === 1 ? '' : 's'} forward from ${DAYS[s]}: ${day(ansI)}.`);
  }
  const a = R(2, 20), d = R(3, 7), cnt = R(18, 40), L = a + (cnt - 1) * d;
  return Q(`How many numbers are in the list ${a}, ${a + d}, ${a + 2 * d}, …, ${L}?`,
    choices(cnt, [cnt - 1, cnt + 1, Math.floor(L / d), cnt + 2], { min: 1, int: true }),
    `The numbers go up by ${d}. From ${a} to ${L} is ${L - a}, which is ${(L - a) / d} steps of ${d}. Steps count the gaps; add 1 for the first number: ${(L - a) / d} + 1 = ${cnt}.`);
}

// ======================= 8. Mean, median & mode =======================
function stats(list) {
  const s = [...list].sort((a, b) => a - b), n = s.length;
  const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  const cnt = {}; s.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const top = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter(k => cnt[k] === top).map(Number);
  return { s, med, mode: modes.length === 1 && top > 1 ? modes[0] : null, mean: s.reduce((a, b) => a + b, 0) / n };
}
function genStats() {
  const v = R(0, 3);
  if (v === 0) {
    const conds = [['the median of the list greater than the mode', st => st.med > st.mode], ['the mode of the list greater than the median', st => st.mode > st.med], ['the median of the list equal to the mode', st => st.med === st.mode]];
    for (let t = 0; t < 400; t++) {
      const [ctext, test] = pick(conds);
      const vals = new Set(); while (vals.size < 6) vals.add(5 * R(1, 9));
      const arr = [...vals].sort((a, b) => a - b); const dup = pick(arr); const base = [...arr, dup].sort((a, b) => a - b);
      const pool = [...new Set([...base, 5 * R(1, 10), 5 * R(1, 10), 5 * R(1, 10)])];
      const pairs = new Map(); for (let i = 0; i < 30 && pairs.size < 12; i++) { const p = [pick(pool), pick(pool)].sort((a, b) => a - b); pairs.set(p.join(','), p); }
      const ev = [...pairs.values()].map(p => ({ p, st: stats([...base, ...p]) })).filter(x => x.st.mode != null);
      const good = ev.filter(x => test(x.st)), bad = ev.filter(x => !test(x.st));
      if (good.length < 1 || bad.length < 4) continue;
      const right = good[0], wrong = bad.slice(0, 4), all = [right, ...wrong].sort((x, y) => x.p[0] - y.p[0] || x.p[1] - y.p[1]);
      return { q: `${base.join(', ')}\n\nWhich pair of numbers, when added to the list above, will make ${ctext}?`, ch: all.map(x => x.p.join(', ')), a: all.indexOf(right),
        why: `Add each pair, put the list in order, then find the middle number (median) and the most common number (mode). ${all.map(x => `${x.p.join(' and ')} → median ${num(x.st.med)}, mode ${x.st.mode}${x === right ? ' ✓' : ''}`).join('; ')}.` };
    }
  }
  if (v === 1) {
    const avg = R(12, 30), four = [R(5, 40), R(5, 40), R(5, 40), R(5, 40)], fifth = 5 * avg - four.reduce((a, b) => a + b, 0);
    if (fifth < 1 || fifth > 80) return genStats();
    const sum4 = four.reduce((a, b) => a + b, 0);
    return Q(`The average (arithmetic mean) of five numbers is ${avg}. Four of the numbers are ${four.join(', ')}. What is the fifth number?`,
      choices(fifth, [avg, Math.round(sum4 / 4), 4 * avg - sum4 > 0 ? 4 * avg - sum4 : null, fifth + 5, fifth - 5, Math.round(sum4 / 5)], { min: 1, int: true }),
      `Average × count = total: ${avg} × 5 = ${5 * avg}. The four numbers add to ${sum4}. Fifth = ${5 * avg} ${M} ${sum4} = ${fifth}.`);
  }
  if (v === 2) {
    const list = []; while (list.length < 6) { const x = R(2, 40); if (!list.includes(x)) list.push(x); }
    const st = stats(list), s = st.s;
    if (!Number.isInteger(st.med * 2)) return genStats();
    return Q(`What is the median of the numbers ${list.join(', ')}?`,
      choices(st.med, [s[2], s[3], (list[2] + list[3]) / 2, Math.round(st.mean * 2) / 2, (s[0] + s[5]) / 2], { min: 0, step: 0.5 }),
      `Put them in order first: ${s.join(', ')}. With 6 numbers there are two middle ones, ${s[2]} and ${s[3]}. The median is their average: (${s[2]} + ${s[3]}) ÷ 2 = ${num(st.med)}.`);
  }
  const k = pick([3, 4]), X = R(78, 86), Y = X + R(1, 3), need = (k + 1) * Y - k * X;
  if (need > 100) return genStats();
  return Q(`Priya's average score on her first ${k} tests is ${X}. What score does she need on test ${k + 1} to raise her average to ${Y}?`,
    choices(need, [Y, Y + (Y - X), need - (Y - X), need + 2, 2 * Y - X + 1], { min: 1, int: true }),
    `Total points so far: ${k} × ${X} = ${k * X}. To average ${Y} on ${k + 1} tests she needs ${k + 1} × ${Y} = ${(k + 1) * Y} points. ${(k + 1) * Y} ${M} ${k * X} = ${need}.`);
}

// ======================= 9. Counting & combinations =======================
function genCounting() {
  const v = R(0, 3);
  if (v === 0) {
    const names = pick([['red', 'yellow', 'green'], ['blue', 'white', 'purple'], ['black', 'orange', 'pink']]);
    const counts = pick([[4, 2, 1], [3, 1, 2], [2, 2, 1], [3, 3, 1], [1, 2, 4], [2, 1, 1], [3, 2, 2]]);
    const k = pick([2, 3, 3]);
    const combos = [];
    for (let a = 0; a <= counts[0]; a++) for (let b = 0; b <= counts[1]; b++) { const c = k - a - b; if (c >= 0 && c <= counts[2]) combos.push([a, b, c]); }
    const total = counts.reduce((x, y) => x + y, 0); if (total < k + 1) return genCounting();
    const ans = combos.length, free = C(3 + k - 1, k);
    const L = names.map(s => s[0].toUpperCase());
    const show = combos.map(([a, b, c]) => L[0].repeat(a) + L[1].repeat(b) + L[2].repeat(c)).join(', ');
    return Q(`A bag contains ${total} marbles: ${counts.map((n, i) => `${n} ${names[i]}`).join(', ')}. ${k === 2 ? 'Two' : 'Three'} marbles are taken from the bag without replacement. If the order does not matter, how many different color combinations are possible?`,
      choices(ans, [ans + 1, ans - 1, free, C(total, k), ans + 2, 3 * k], { min: 1, int: true }),
      `Make an organized list, starting with the most ${names[0]}: ${show}. That's ${ans}. ${free !== ans ? `Some combinations (${free} if the bag had plenty of every color) can't happen here, because there aren't enough marbles of some colors.` : ''} ${L.join(', ')} = ${names.join(', ')}.`);
  }
  if (v === 1) {
    const s = R(3, 6), p = R(2, 5), h = R(2, 4);
    return Q(`Jordan has ${s} shirts, ${p} pairs of pants, and ${h} hats. An outfit is 1 shirt, 1 pair of pants, and 1 hat. How many different outfits can he make?`,
      choices(s * p * h, [s + p + h, s * p, s * p + h, (s + p) * h, s * p * h * 2], { min: 1, int: true }),
      `For each of the ${s} shirts there are ${p} pants, and for each of those, ${h} hats: ${s} × ${p} × ${h} = ${s * p * h}. Multiply when you choose one from each group.`);
  }
  if (v === 2) {
    const n = R(5, 10), ans = n * (n - 1) / 2;
    return Q(pick([`In a league of ${n} teams, each team plays every other team exactly once. How many games are played in all?`, `${n} people meet, and each person shakes hands with every other person exactly once. How many handshakes are there?`]),
      choices(ans, [n * (n - 1), n * n, ans + n, n * (n + 1) / 2, ans - 1], { min: 1, int: true }),
      `Each of the ${n} meets the ${n - 1} others: ${n} × ${n - 1} = ${n * (n - 1)}. But that counts every pair twice (A with B and B with A), so divide by 2: ${ans}.`);
  }
  const k = R(4, 6), digs = []; while (digs.length < k) { const d = R(1, 9); if (!digs.includes(d)) digs.push(d); }
  digs.sort((a, b) => a - b); const ans = k * (k - 1) * (k - 2);
  return Q(`How many different 3-digit numbers can be made from the digits ${digs.join(', ')} if no digit is used more than once in a number?`,
    choices(ans, [k ** 3, C(k, 3), 3 * k, k * (k - 1), ans / 2], { min: 1, int: true }),
    `Fill the places one at a time: ${k} choices for the hundreds digit, then ${k - 1} left for the tens, then ${k - 2} for the ones: ${k} × ${k - 1} × ${k - 2} = ${ans}. Here order matters (123 and 321 are different numbers).`);
}

// ======================= the nine types =======================
const TYPES = [
  { id: 'units', short: 'Units', name: 'Unit conversions', from: 'Tests 1 & 2', gen: genUnits,
    how: 'Do the multiplying first, then convert once. Write the conversion (1 g = 1,000 mg, 1 gallon = 128 fl oz) and decide: should the new number be bigger or smaller? For "best approximation," round to friendly numbers before dividing.' },
  { id: 'cubes', short: 'Cubes', name: 'Cube puzzles', from: 'Tests 1 & 2', gen: genCubes,
    how: 'Sort the small cubes by position: corners touch 3 outside faces, edge cubes 2, face centers 1, inside cubes 0. Going layer by layer (top, middle, bottom) also works. For surface area, count faces you remove AND faces you uncover — a hole can add area.' },
  { id: 'functions', short: 'Functions', name: 'Functions & negatives', from: 'Test 1', gen: genFunctions,
    how: 'Replace x with the number in parentheses everywhere: g(−1) → (−(−1))³. A negative number to an even power is positive; to an odd power it stays negative. −x² means −(x²); (−x)² is positive. For f(g(x)), work from the inside out.' },
  { id: 'factors', short: 'Factors', name: 'Prime factors', from: 'Test 1', gen: genFactors,
    how: 'Break every number into primes (225 = 3² × 5²). For "least m so that K is a factor of A·m," cross out the primes A already has and multiply what K still needs. Common multiples → least common multiple; equal groups → greatest common factor.' },
  { id: 'lines', short: 'Slopes', name: 'Slopes & lines', from: 'Test 1', gen: genLines,
    how: 'Slope = (y₂ − y₁) ÷ (x₂ − x₁). Parallel lines have the same slope. Perpendicular slopes are negative reciprocals: flip and change the sign (2 → −1/2). Then set (k − y₁) ÷ (x₂ − x₁) equal to the slope and solve.' },
  { id: 'words', short: 'Word problems', name: 'Word problems: what’s asked', from: 'Test 2', gen: genWords,
    how: 'Before calculating, underline exactly what the question asks for — the leftover? the total? how many are needed? After you answer, plug it back in (6 × 14 + 4 = 88 ✓). Most misses here are careless, not hard.' },
  { id: 'sequences', short: 'Sequences', name: 'Patterns & sequences', from: 'Test 2', gen: genSequences,
    how: 'Write the rule: term n = first + (n − 1) × step. Then check the answer AND the one before it. "More than" and "at least" can change the answer by one. For repeating patterns, use the remainder.' },
  { id: 'stats', short: 'Median & mode', name: 'Mean, median & mode', from: 'Test 2', gen: genStats,
    how: 'Always put the numbers in order first. Median = the middle (average of the two middles if there is an even count). Mode = the most common number. Mean × count = total. When numbers are added, re-sort and recount.' },
  { id: 'counting', short: 'Counting', name: 'Counting & combinations', from: 'Test 2', gen: genCounting,
    how: 'Make an organized list (RRR, RRY, RRG, RYY…) and cross out what the bag can’t make. One from each group → multiply. Pairs where order doesn’t matter → n × (n − 1) ÷ 2. If order matters (numbers, rankings), don’t divide.' },
];
// Make a valid problem: 5 different choices, one right answer.
function make(typeId) {
  const t = TYPES.find(x => x.id === typeId);
  for (let i = 0; i < 30; i++) {
    try { const p = t.gen(); if (p && p.ch && p.ch.length === 5 && new Set(p.ch).size === 5 && p.a >= 0 && p.a < 5 && p.q && p.why) return p; } catch (e) { /* try again */ }
  }
  return null;
}
window.MATH = { types: TYPES.map(({ gen, ...rest }) => rest), make, _test: { stats, surface, cubeSet, factor } };
})();
