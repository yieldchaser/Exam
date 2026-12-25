/* Procedural Quant Speed Generator for SEBI Phase 1 Paper 1
 * Zero-dependency UMD/IIFE exposing window.P1_QUANT_GEN (browser) and module.exports (Node).
 * Schema per question:
 *   { id, sec: 'Quant', cat, q, options: [5 unique strings], answer: 0..4, why, ctx, table }
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.P1_QUANT_GEN = factory();
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var _callSeq = 0;

  // --- RNG (seed-free Math.random() by default; optional Mulberry32 when seed passed) ---
  function makeRng(seed) {
    if (seed === undefined || seed === null) {
      return Math.random;
    }
    var s = (Number(seed) >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rInt(rng, lo, hi) {
    return lo + Math.floor(rng() * (hi - lo + 1));
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b !== 0) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Indian comma formatting without locale quirks (e.g., 125000 -> "1,25,000")
  function fmtIN(n) {
    var neg = n < 0;
    var val = Math.abs(n);
    var parts = (Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)))).split('.');
    var intPart = parts[0];
    if (intPart.length > 3) {
      var last3 = intPart.slice(-3);
      var rest = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      intPart = rest + ',' + last3;
    }
    return (neg ? '−' : '') + intPart + (parts.length > 1 ? '.' + parts[1] : '');
  }

  function fmtCleanNum(n, maxDec) {
    var d = maxDec === undefined ? 2 : maxDec;
    var rounded = Number(n.toFixed(d));
    if (Math.abs(rounded) === 0) rounded = 0;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }

  function fmtRs(n) {
    return '₹' + fmtIN(Number.isInteger(n) ? n : Number(n.toFixed(2)));
  }

  function fmtPct(n) {
    return fmtCleanNum(n, 2) + '%';
  }

  function fmtUnit(unit) {
    return function (n) {
      return fmtIN(Number.isInteger(n) ? n : Number(n.toFixed(2))) + (unit ? ' ' + unit : '');
    };
  }

  // Build 5 strictly unique clean numeric options with answer placed at targetIdx (0..4).
  // When enough valid values >= minVal exist below trueVal, emits authentic ascending order.
  function buildNumericOptions(rng, trueVal, step, fmt, targetIdx, opts) {
    opts = opts || {};
    var minVal = opts.minVal !== undefined ? opts.minVal : 0;
    var maxVal = opts.maxVal !== undefined ? opts.maxVal : Infinity;
    var isInt = opts.isInt !== false;
    var cleanStep = Math.max(isInt ? 1 : 0.5, isInt ? Math.round(step) : Number(step.toFixed(2)));
    var trueStr = fmt(trueVal);

    // Try clean arithmetic progression centered with trueVal at targetIdx (ascending!)
    function tryProgression(s) {
      var vals = [];
      var strs = [];
      var seen = {};
      for (var i = 0; i < 5; i++) {
        var v = isInt ? Math.round(trueVal + (i - targetIdx) * s) : Number((trueVal + (i - targetIdx) * s).toFixed(2));
        if (v < minVal || v > maxVal || !isFinite(v)) return null;
        var st = fmt(v);
        if (seen[st]) return null;
        seen[st] = true;
        vals.push(v);
        strs.push(st);
      }
      if (strs[targetIdx] !== trueStr) return null;
      return { options: strs, answer: targetIdx, vals: vals };
    }

    var res = tryProgression(cleanStep);
    if (res) return res;

    // Try smaller step if progression fell below minVal
    if (isInt && cleanStep > 1) {
      var candSteps = [Math.max(1, Math.floor(cleanStep / 2)), 2, 1];
      for (var c = 0; c < candSteps.length; c++) {
        res = tryProgression(candSteps[c]);
        if (res) return res;
      }
    } else if (!isInt && cleanStep > 0.5) {
      res = tryProgression(Number((cleanStep / 2).toFixed(2)));
      if (res) return res;
      res = tryProgression(0.5);
      if (res) return res;
    }

    // Fallback: gather 4 valid unique distractors near trueVal and place trueVal at targetIdx
    var seenStr = {};
    seenStr[trueStr] = true;
    var dists = [];
    var mult = 1;
    while (dists.length < 4 && mult < 100) {
      var candidates = [
        isInt ? Math.round(trueVal + mult * cleanStep) : Number((trueVal + mult * cleanStep).toFixed(2)),
        isInt ? Math.round(trueVal - mult * cleanStep) : Number((trueVal - mult * cleanStep).toFixed(2)),
        isInt ? Math.round(trueVal + mult) : Number((trueVal + mult * 0.5).toFixed(2)),
        isInt ? Math.round(trueVal - mult) : Number((trueVal - mult * 0.5).toFixed(2))
      ];
      for (var k = 0; k < candidates.length && dists.length < 4; k++) {
        var cv = candidates[k];
        if (cv < minVal || cv > maxVal || !isFinite(cv) || cv === trueVal) continue;
        var cs = fmt(cv);
        if (!seenStr[cs]) {
          seenStr[cs] = true;
          dists.push({ v: cv, s: cs });
        }
      }
      mult++;
    }
    // Sort distractors ascending so option layout stays neat (still pinning trueVal at targetIdx)
    dists.sort(function (a, b) { return a.v - b.v; });
    var out = [];
    var di = 0;
    for (var idx = 0; idx < 5; idx++) {
      if (idx === targetIdx) {
        out.push(trueStr);
      } else {
        out.push(dists[di++].s);
      }
    }
    return { options: out, answer: targetIdx };
  }

  // Finalize any question descriptor into the exact output schema with answer placed at targetIdx.
  function finalizeQuestion(rng, spec, targetIdx, id) {
    var built;
    if (typeof spec.buildOptions === 'function') {
      built = spec.buildOptions(rng, targetIdx);
    } else {
      built = buildNumericOptions(rng, spec.trueVal, spec.step, spec.fmt, targetIdx, spec.optCfg);
    }
    return {
      id: id,
      sec: 'Quant',
      cat: spec.cat,
      q: spec.q,
      options: built.options,
      answer: built.answer,
      why: spec.why,
      ctx: spec.ctx || '',
      table: spec.table || null
    };
  }

  // Check whether a sequence contains all strictly unique positive integers.
  function isCleanUniqueSeq(seq, maxVal) {
    var seen = {};
    for (var i = 0; i < seq.length; i++) {
      var v = seq[i];
      if (!isFinite(v) || !Number.isInteger(v) || v <= 0 || v > (maxVal || 1500)) return false;
      if (seen[v]) return false;
      seen[v] = true;
    }
    return true;
  }

  // =========================================================================
  // 1. NUMBER SERIES (Wrong-number & Missing-number)
  // =========================================================================
  function makeSeriesSpec(rng, mode) {
    var patterns = [
      // Pattern 0: Difference of difference (constant 2nd diff)
      function () {
        var asc = rng() < 0.72;
        var k = pick(rng, [2, 3, 4, 5, 6, 8]);
        var d0 = rInt(rng, 2, 10);
        var start = asc ? rInt(rng, 5, 40) : rInt(rng, 320, 560);
        var seq = [start];
        for (var i = 0; i < 6; i++) {
          var d = d0 + i * k;
          seq.push(asc ? seq[i] + d : seq[i] - d);
        }
        var dList = [];
        for (var j = 0; j < 4; j++) dList.push((asc ? '+' : '−') + (d0 + j * k));
        return {
          seq: seq,
          rule: 'Differences change by ' + (asc ? '+' : '−') + k + ' each step (' + dList.join(', ') + '…).',
          stepHint: Math.max(2, Math.round(k * 1.5))
        };
      },
      // Pattern 1: ×m ± c (constant multiplier + constant offset)
      function () {
        var m = rng() < 0.72 ? 2 : 3;
        var c = pick(rng, m === 2 ? [-3, -2, -1, 1, 2, 3, 4, 5] : [-2, -1, 1, 2, 3]);
        var start = m === 2 ? rInt(rng, 4, 15) : rInt(rng, 3, 7);
        var len = m === 2 ? 7 : 6;
        var seq = [start];
        for (var i = 1; i < len; i++) {
          seq.push(seq[i - 1] * m + c);
        }
        var op = c > 0 ? ' + ' + c : ' − ' + Math.abs(c);
        return {
          seq: seq,
          rule: 'Each term is previous × ' + m + op + '.',
          stepHint: m === 2 ? 4 : 6
        };
      },
      // Pattern 2: ×i ± i (progressive multiplier)
      function () {
        var s = rng() < 0.65 ? 1 : -1;
        var start = s === 1 ? rInt(rng, 2, 9) : rInt(rng, 5, 14);
        var seq = [start];
        for (var i = 1; i <= 5; i++) {
          seq.push(seq[i - 1] * i + s * i);
        }
        return {
          seq: seq,
          rule: s === 1 ? 'Pattern: ×1 + 1, ×2 + 2, ×3 + 3, ×4 + 4…' : 'Pattern: ×1 − 1, ×2 − 2, ×3 − 3, ×4 − 4…',
          stepHint: 5
        };
      },
      // Pattern 3: Square shifts +(i² ± c)
      function () {
        var off = pick(rng, [1, 2, 3]);
        var c = pick(rng, [0, 0, 1, -1, 2]);
        var asc = rng() < 0.8;
        var start = asc ? rInt(rng, 5, 35) : rInt(rng, 240, 420);
        var seq = [start];
        for (var i = 0; i < 6; i++) {
          var n = i + off;
          var diff = n * n + c;
          if (diff <= 0) return null;
          seq.push(asc ? seq[i] + diff : seq[i] - diff);
        }
        var cTxt = c === 0 ? '' : (c > 0 ? ' + ' + c : ' − ' + Math.abs(c));
        return {
          seq: seq,
          rule: (asc ? 'Add' : 'Subtract') + ' n²' + cTxt + ' starting from n = ' + off + '.',
          stepHint: 4
        };
      },
      // Pattern 4: Cube shifts +i³ (± c)
      function () {
        var c = pick(rng, [0, 1, -1]);
        var start = rInt(rng, 4, 40);
        var seq = [start];
        for (var i = 1; i <= 6; i++) {
          var diff = i * i * i + c;
          if (diff <= 0) return null;
          seq.push(seq[i - 1] + diff);
        }
        var cTxt = c === 0 ? '' : (c > 0 ? ' + ' + c : ' − ' + Math.abs(c));
        return {
          seq: seq,
          rule: 'Add i³' + cTxt + ' for i = 1, 2, 3, 4, 5, 6 (+1, +8, +27, +64…).',
          stepHint: 8
        };
      },
      // Pattern 5: Consecutive prime differences
      function () {
        var primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
        var off = rInt(rng, 0, 4);
        var asc = rng() < 0.78;
        var start = asc ? rInt(rng, 10, 60) : rInt(rng, 160, 260);
        var seq = [start];
        var used = [];
        for (var i = 0; i < 6; i++) {
          var p = primes[off + i];
          used.push((asc ? '+' : '−') + p);
          seq.push(asc ? seq[i] + p : seq[i] - p);
        }
        return {
          seq: seq,
          rule: (asc ? 'Add' : 'Subtract') + ' consecutive primes: ' + used.join(', ') + '.',
          stepHint: 2
        };
      },
      // Pattern 6: Pronic differences n(n+1)
      function () {
        var off = pick(rng, [1, 2]);
        var start = rInt(rng, 6, 35);
        var seq = [start];
        var used = [];
        for (var i = 0; i < 6; i++) {
          var n = i + off;
          var diff = n * (n + 1);
          used.push(n + '×' + (n + 1) + '=' + diff);
          seq.push(seq[i] + diff);
        }
        return {
          seq: seq,
          rule: 'Add consecutive products n(n+1): ' + used.slice(0, 4).join(', ') + '…',
          stepHint: 4
        };
      },
      // Pattern 7: Half-step multiplier (×0.5, ×1, ×1.5, ×2, ×2.5, ×3)
      function () {
        var start = pick(rng, [8, 12, 16, 20, 24, 32, 40, 48, 56]);
        var seq = [start];
        for (var i = 1; i <= 5; i++) {
          var nxt = seq[i - 1] * (i * 0.5);
          if (!Number.isInteger(nxt)) return null;
          seq.push(nxt);
        }
        return {
          seq: seq,
          rule: 'Multiply successively by 0.5, 1, 1.5, 2, 2.5…',
          stepHint: Math.max(4, Math.round(start * 0.25))
        };
      }
    ];

    var gen = null;
    for (var tries = 0; tries < 40; tries++) {
      var cand = pick(rng, patterns)();
      if (cand && isCleanUniqueSeq(cand.seq, 1800)) {
        gen = cand;
        break;
      }
    }
    // Ultra-safe deterministic fallback
    if (!gen) {
      gen = {
        seq: [5, 7, 11, 17, 25, 35, 47],
        rule: 'Differences increase by +2 each step (+2, +4, +6, +8, +10, +12).',
        stepHint: 3
      };
    }

    var seq = gen.seq.slice();
    var len = seq.length;

    if (mode === 'wrong') {
      var wrongIdx = rInt(rng, 2, len - 2);
      var trueVal = seq[wrongIdx];
      var deltaPool = trueVal < 25 ? [1, -1, 2, -2, 3, -3, 4] : (trueVal < 120 ? [1, -1, 2, -2, 3, -3, 4, -4, 5, -5] : [2, -2, 4, -4, 5, -5, 6, -6, 8, -8, 10, -10]);
      var wrongVal = trueVal;
      for (var dTry = 0; dTry < 30; dTry++) {
        var dv = pick(rng, deltaPool);
        var wv = trueVal + dv;
        if (wv > 0 && wv !== trueVal && seq.indexOf(wv) === -1) {
          wrongVal = wv;
          break;
        }
      }
      if (wrongVal === trueVal) {
        wrongVal = trueVal + 1;
        while (seq.indexOf(wrongVal) !== -1) wrongVal++;
      }
      seq[wrongIdx] = wrongVal;
      var otherTerms = [];
      for (var t = 0; t < len; t++) {
        if (t !== wrongIdx) otherTerms.push(seq[t]);
      }

      return {
        cat: 'Wrong Number',
        q: 'Find the wrong number in the following series:\n' + seq.join(', '),
        why: wrongVal + ' is wrong — it should be ' + trueVal + '. ' + gen.rule,
        buildOptions: function (r, targetIdx) {
          var chosen = shuffle(r, otherTerms).slice(0, 4);
          var opts = [];
          var ci = 0;
          for (var i = 0; i < 5; i++) {
            opts.push(String(i === targetIdx ? wrongVal : chosen[ci++]));
          }
          return { options: opts, answer: targetIdx };
        }
      };
    }

    // Missing number mode
    var missIdx = rInt(rng, 2, len - 1);
    var ans = seq[missIdx];
    var display = seq.slice();
    display[missIdx] = '?';
    var step = Math.max(2, Math.min(gen.stepHint, Math.floor(ans / 5) || 2));
    if (ans > 200) step = Math.max(step, pick(rng, [4, 5, 6, 8, 10]));
    else if (ans > 80) step = Math.max(step, pick(rng, [2, 3, 4, 5]));

    return {
      cat: 'Missing Number',
      q: 'What should come in place of the question mark (?) in the following series?\n' + display.join(', '),
      trueVal: ans,
      step: step,
      fmt: function (n) { return String(Math.round(n)); },
      optCfg: { minVal: 1, isInt: true },
      why: 'Missing term is ' + ans + '. ' + gen.rule
    };
  }

  // =========================================================================
  // 2. APPROXIMATION / SIMPLIFICATION
  // =========================================================================
  function perturbSmall(rng, n, mag) {
    var d = (rInt(rng, 1, 3) / 100) * (mag || 1);
    return Number((n + (rng() < 0.5 ? d : -d)).toFixed(2));
  }

  function makeApproxSpec(rng) {
    var templates = [
      // Template 0: P% of A + B × C
      function () {
        var pcts = [
          { p: 10, div: 10 }, { p: 15, div: 20 }, { p: 20, div: 5 },
          { p: 25, div: 4 }, { p: 30, div: 10 }, { p: 35, div: 20 },
          { p: 40, div: 5 }, { p: 45, div: 20 }, { p: 50, div: 2 },
          { p: 60, div: 5 }, { p: 75, div: 4 }, { p: 80, div: 5 }
        ];
        var pc = pick(rng, pcts);
        var mult = rInt(rng, 8, Math.floor(900 / pc.div));
        var a = pc.div * mult;
        var part1 = Math.round((pc.p * a) / 100);
        var b = rInt(rng, 11, 29);
        var c = rInt(rng, 4, 18);
        var part2 = b * c;
        var ans = part1 + part2;
        var pa = perturbSmall(rng, pc.p, 1);
        var aa = Number((a + (rng() < 0.5 ? -0.2 : 0.2)).toFixed(2));
        var ba = perturbSmall(rng, b, 1);
        var ca = perturbSmall(rng, c, 1);
        // Verify exact unrounded expression stays well within ±0.8 of ans
        var exact = (pa / 100) * aa + ba * ca;
        if (Math.abs(exact - ans) > 1.2) return null;
        return {
          expr: pa + '% of ' + aa + ' + ' + ba + ' × ' + ca + ' = ?',
          ans: ans,
          step: pick(rng, [5, 10, 12, 15]),
          why: 'Round to ' + pc.p + '% of ' + a + ' + ' + b + ' × ' + c + ' = ' + part1 + ' + ' + part2 + ' = ' + ans + '.'
        };
      },
      // Template 1: √S × B ÷ C
      function () {
        var roots = [12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 28, 30, 32, 35, 36, 40, 42, 45, 48];
        var r = pick(rng, roots);
        var s = r * r;
        var c = pick(rng, [4, 5, 6, 8, 9, 10, 12]);
        var b = 0;
        for (var bt = 0; bt < 20; bt++) {
          var candB = rInt(rng, 4, 24);
          if (candB !== c && (r * candB) % c === 0) {
            b = candB;
            break;
          }
        }
        if (!b) return null;
        var ans = (r * b) / c;
        if (ans < 15 || ans > 350) return null;
        var sa = Number((s + (rng() < 0.5 ? -0.2 : 0.2)).toFixed(1));
        var ba = perturbSmall(rng, b, 1);
        var ca = perturbSmall(rng, c, 1);
        var exact = Math.sqrt(sa) * ba / ca;
        if (Math.abs(exact - ans) > 1.2) return null;
        return {
          expr: '√' + sa + ' × ' + ba + ' ÷ ' + ca + ' = ?',
          ans: ans,
          step: ans < 60 ? pick(rng, [4, 5, 6]) : pick(rng, [5, 6, 8, 10]),
          why: 'Round to √' + s + ' = ' + r + '; then ' + r + ' × ' + b + ' ÷ ' + c + ' = ' + ans + '.'
        };
      },
      // Template 2: A² − B² + C
      function () {
        var a = rInt(rng, 16, 35);
        var b = rInt(rng, 7, a - 5);
        var c = rInt(rng, 12, 95);
        var ans = a * a - b * b + c;
        var aa = perturbSmall(rng, a, 1);
        var ba = perturbSmall(rng, b, 1);
        var ca = Number((c + (rng() < 0.5 ? -0.1 : 0.1)).toFixed(1));
        var exact = aa * aa - ba * ba + ca;
        if (Math.abs(exact - ans) > 1.5) return null;
        return {
          expr: aa + '² − ' + ba + '² + ' + ca + ' = ?',
          ans: ans,
          step: pick(rng, [10, 15, 20, 25]),
          why: 'Use a² − b² = (a+b)(a−b): ' + a + '² − ' + b + '² = ' + (a + b) + ' × ' + (a - b) + ' = ' + (a * a - b * b) + '; + ' + c + ' = ' + ans + '.'
        };
      },
      // Template 3: ∛K × B + P% of A
      function () {
        var r = rInt(rng, 5, 14);
        var k = r * r * r;
        var b = rInt(rng, 5, 16);
        var pc = pick(rng, [{ p: 20, div: 5 }, { p: 25, div: 4 }, { p: 40, div: 5 }, { p: 50, div: 2 }, { p: 60, div: 5 }, { p: 75, div: 4 }]);
        var a = pc.div * rInt(rng, 10, 48);
        var part1 = r * b;
        var part2 = Math.round((pc.p * a) / 100);
        var ans = part1 + part2;
        var ka = Number((k + (rng() < 0.5 ? -0.3 : 0.3)).toFixed(1));
        var ba = perturbSmall(rng, b, 1);
        var pa = perturbSmall(rng, pc.p, 1);
        var aa = Number((a + (rng() < 0.5 ? -0.1 : 0.1)).toFixed(1));
        var exact = Math.cbrt(ka) * ba + (pa / 100) * aa;
        if (Math.abs(exact - ans) > 1.2) return null;
        return {
          expr: '∛' + ka + ' × ' + ba + ' + ' + pa + '% of ' + aa + ' = ?',
          ans: ans,
          step: pick(rng, [5, 8, 10, 12]),
          why: 'Round to ∛' + k + ' = ' + r + '; ' + r + ' × ' + b + ' = ' + part1 + ', plus ' + pc.p + '% of ' + a + ' = ' + part2 + ' → ' + ans + '.'
        };
      },
      // Template 4: A ÷ B + P% of C − D
      function () {
        var b = rInt(rng, 6, 22);
        var q = rInt(rng, 10, 42);
        var a = b * q;
        var pc = pick(rng, [{ p: 20, div: 5 }, { p: 25, div: 4 }, { p: 30, div: 10 }, { p: 40, div: 5 }, { p: 50, div: 2 }, { p: 75, div: 4 }]);
        var c = pc.div * rInt(rng, 12, 60);
        var part2 = Math.round((pc.p * c) / 100);
        var d = rInt(rng, 10, Math.min(80, q + part2 - 20));
        if (d < 10) return null;
        var ans = q + part2 - d;
        var aa = Number((a + (rng() < 0.5 ? -0.2 : 0.2)).toFixed(1));
        var ba = perturbSmall(rng, b, 1);
        var pa = perturbSmall(rng, pc.p, 1);
        var ca = Number((c + (rng() < 0.5 ? -0.15 : 0.15)).toFixed(2));
        var da = perturbSmall(rng, d, 1);
        var exact = aa / ba + (pa / 100) * ca - da;
        if (Math.abs(exact - ans) > 1.2) return null;
        return {
          expr: aa + ' ÷ ' + ba + ' + ' + pa + '% of ' + ca + ' − ' + da + ' = ?',
          ans: ans,
          step: pick(rng, [5, 8, 10, 12]),
          why: 'Round to (' + a + ' ÷ ' + b + ') + ' + pc.p + '% of ' + c + ' − ' + d + ' = ' + q + ' + ' + part2 + ' − ' + d + ' = ' + ans + '.'
        };
      },
      // Template 5: (A + B) ÷ C + √S
      function () {
        var c = rInt(rng, 5, 16);
        var q = rInt(rng, 12, 48);
        var sum = c * q;
        var a = rInt(rng, Math.floor(sum * 0.25), Math.floor(sum * 0.75));
        var b = sum - a;
        var r = pick(rng, [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 25, 27, 29, 31, 32]);
        var s = r * r;
        var ans = q + r;
        var aa = perturbSmall(rng, a, 1);
        var ba = perturbSmall(rng, b, 1);
        var ca = perturbSmall(rng, c, 1);
        var sa = Number((s + (rng() < 0.5 ? -0.2 : 0.2)).toFixed(1));
        var exact = (aa + ba) / ca + Math.sqrt(sa);
        if (Math.abs(exact - ans) > 1.2) return null;
        return {
          expr: '(' + aa + ' + ' + ba + ') ÷ ' + ca + ' + √' + sa + ' = ?',
          ans: ans,
          step: pick(rng, [4, 5, 6, 8]),
          why: 'Round to (' + a + ' + ' + b + ') ÷ ' + c + ' + √' + s + ' = ' + q + ' + ' + r + ' = ' + ans + '.'
        };
      }
    ];

    var chosen = null;
    for (var i = 0; i < 40; i++) {
      var cand = pick(rng, templates)();
      if (cand && cand.ans >= 15) {
        chosen = cand;
        break;
      }
    }
    if (!chosen) {
      chosen = {
        expr: '24.98% of 640.1 + 18.02 × 4.99 = ?',
        ans: 250,
        step: 15,
        why: 'Round to 25% of 640 + 18 × 5 = 160 + 90 = 250.'
      };
    }

    return {
      cat: 'Approximation',
      q: 'What approximate value should come in place of the question mark (?)?\n' + chosen.expr,
      trueVal: chosen.ans,
      step: chosen.step,
      fmt: function (n) { return fmtIN(Math.round(n)); },
      optCfg: { minVal: 1, isInt: true },
      why: chosen.why
    };
  }

  // =========================================================================
  // 3. CLASS-10 ARITHMETIC (9 distinct topics)
  // =========================================================================
  var ARITH_MAKERS = [
    // 0. Profit & Loss
    function profitAndLoss(rng) {
      if (rng() < 0.55) {
        var pairs = [
          [20, 10], [25, 8], [25, 12], [25, 16], [30, 10], [35, 20],
          [40, 15], [40, 20], [40, 25], [45, 20], [50, 10], [50, 12],
          [50, 16], [50, 20], [55, 20], [60, 15], [60, 20], [60, 25],
          [75, 16], [75, 20], [80, 25]
        ];
        var pair = pick(rng, pairs);
        var m = pair[0], d = pair[1];
        var net = m - d - Math.round((m * d) / 100);
        return {
          cat: 'Profit & Loss',
          q: 'A trader marks goods ' + m + '% above cost price and allows a ' + d + '% discount. What is the net profit percentage?',
          trueVal: net,
          step: net >= 20 ? 3 : 2,
          fmt: fmtPct,
          optCfg: { minVal: 1, isInt: true },
          why: 'Shortcut: m − d − (m × d ÷ 100) = ' + m + ' − ' + d + ' − ' + ((m * d) / 100) + ' = ' + net + '%.'
        };
      }
      // Given SP & profit%, find CP
      var p = pick(rng, [10, 15, 20, 25, 30, 40, 50]);
      var cp = pick(rng, [400, 500, 600, 800, 900, 1000, 1200, 1400, 1500, 1600, 1800, 2000, 2400, 2500]);
      var sp = Math.round(cp * (100 + p) / 100);
      return {
        cat: 'Profit & Loss',
        q: 'By selling an article for ' + fmtRs(sp) + ', a shopkeeper earns a profit of ' + p + '%. What is the cost price of the article?',
        trueVal: cp,
        step: cp >= 1200 ? 100 : 50,
        fmt: fmtRs,
        optCfg: { minVal: 100, isInt: true },
        why: 'CP = SP × 100 ÷ (100 + ' + p + ') = ' + sp + ' × 100 ÷ ' + (100 + p) + ' = ' + fmtRs(cp) + '.'
      };
    },

    // 1. Percentage
    function percentage(rng) {
      var kind = rInt(rng, 0, 2);
      if (kind === 0) {
        // Price-consumption invariance with exact clean percentages
        var cases = [
          { dir: 'rises', p: 25, act: 'reduce', ans: 20, frac: '1/4 rise needs 1/5 cut' },
          { dir: 'rises', p: 100, act: 'reduce', ans: 50, frac: '1/1 rise needs 1/2 cut' },
          { dir: 'rises', p: 60, act: 'reduce', ans: 37.5, frac: '60 ÷ 160 = 3/8 = 37.5%' },
          { dir: 'falls', p: 20, act: 'increase', ans: 25, frac: '1/5 drop allows 1/4 rise' },
          { dir: 'falls', p: 50, act: 'increase', ans: 100, frac: '1/2 drop allows 1/1 rise' },
          { dir: 'falls', p: 60, act: 'increase', ans: 150, frac: '60 ÷ 40 = 3/2 = 150%' }
        ];
        var c = pick(rng, cases);
        var item = pick(rng, ['sugar', 'diesel', 'cooking oil', 'wheat', 'coffee']);
        var isInt = Number.isInteger(c.ans);
        return {
          cat: 'Percentage',
          q: 'The price of ' + item + ' ' + c.dir + ' by ' + c.p + '%. By what % should a household ' + c.act + ' its consumption so that total expenditure remains unchanged?',
          trueVal: c.ans,
          step: c.ans >= 50 ? 10 : (isInt ? 5 : 2.5),
          fmt: fmtPct,
          optCfg: { minVal: 5, isInt: isInt },
          why: 'Formula: p ÷ (100 ' + (c.dir === 'rises' ? '+' : '−') + ' p) × 100 → ' + c.frac + ' = ' + fmtPct(c.ans) + '.'
        };
      }
      if (kind === 1) {
        // Successive % increase
        var spairs = [
          [10, 10], [10, 20], [10, 30], [10, 40], [10, 50],
          [20, 20], [20, 25], [20, 30], [20, 40], [20, 50],
          [25, 20], [30, 30], [30, 40], [40, 25], [40, 50]
        ];
        var sp = pick(rng, spairs);
        var a = sp[0], b = sp[1];
        var net = a + b + Math.round((a * b) / 100);
        return {
          cat: 'Percentage',
          q: 'A monthly salary is increased successively by ' + a + '% and ' + b + '%. What is the single equivalent percentage increase?',
          trueVal: net,
          step: 4,
          fmt: fmtPct,
          optCfg: { minVal: 5, isInt: true },
          why: 'Successive formula: a + b + (a×b÷100) = ' + a + ' + ' + b + ' + ' + ((a * b) / 100) + ' = ' + net + '%.'
        };
      }
      // Marks / passing percentage
      var pctPairs = [
        { s: 30, pass: 40 }, { s: 25, pass: 40 }, { s: 35, pass: 45 },
        { s: 28, pass: 40 }, { s: 30, pass: 50 }, { s: 25, pass: 35 },
        { s: 32, pass: 40 }, { s: 20, pass: 35 }, { s: 30, pass: 45 }
      ];
      var pp = pick(rng, pctPairs);
      var maxMarks = pick(rng, [200, 300, 400, 500, 600, 800]);
      var diffPct = pp.pass - pp.s;
      var failBy = Math.round((diffPct * maxMarks) / 100);
      return {
        cat: 'Percentage',
        q: 'In an exam, a candidate scores ' + pp.s + '% marks and fails by ' + failBy + ' marks. If the passing mark is ' + pp.pass + '%, what are the maximum marks?',
        trueVal: maxMarks,
        step: maxMarks >= 500 ? 100 : 50,
        fmt: function (n) { return String(Math.round(n)); },
        optCfg: { minVal: 100, isInt: true },
        why: 'Gap of (' + pp.pass + '% − ' + pp.s + '%) = ' + diffPct + '% equals ' + failBy + ' marks. So 100% = ' + failBy + ' × 100 ÷ ' + diffPct + ' = ' + maxMarks + '.'
      };
    },

    // 2. Ratio & Mixture
    function ratioAndMixture(rng) {
      if (rng() < 0.55) {
        // Milk & water: add water so ratio shifts from a:b to a:c
        var a = rInt(rng, 2, 7);
        var b = rInt(rng, 1, a - 1);
        var g = gcd(a, b);
        a /= g; b /= g;
        var addRatio = rInt(rng, 1, 3);
        var c = b + addRatio;
        var g2 = gcd(a, c);
        var cDispA = a / g2;
        var cDispC = c / g2;
        var unit = rInt(rng, 4, 15);
        var vol = (a + b) * unit;
        var ans = addRatio * unit;
        return {
          cat: 'Ratio & Mixture',
          q: 'A ' + vol + '-litre mixture contains milk and water in the ratio ' + a + ' : ' + b + '. How many litres of water must be added so that the ratio becomes ' + cDispA + ' : ' + cDispC + '?',
          trueVal: ans,
          step: ans >= 20 ? 5 : 4,
          fmt: fmtUnit('L'),
          optCfg: { minVal: 1, isInt: true },
          why: 'Milk stays constant at ' + (a * unit) + ' L (ratio ' + a + ' parts, so 1 part = ' + unit + ' L). Water rises from ' + b + ' to ' + c + ' parts → add ' + addRatio + ' × ' + unit + ' = ' + ans + ' L.'
        };
      }
      // Divide amount in ratio a:b:c
      var r1 = rInt(rng, 2, 5);
      var r2 = rInt(rng, r1 + 1, 7);
      var r3 = rInt(rng, r2 + 1, 9);
      var sumR = r1 + r2 + r3;
      var part = pick(rng, [100, 150, 200, 250, 300, 400, 500, 600]);
      var total = sumR * part;
      var askDiff = rng() < 0.5;
      var ans = askDiff ? (r3 - r1) * part : r2 * part;
      return {
        cat: 'Ratio & Mixture',
        q: fmtRs(total) + ' is divided among A, B, and C in the ratio ' + r1 + ' : ' + r2 + ' : ' + r3 + '. What is ' + (askDiff ? 'the difference between the largest and smallest shares?' : "B's share?"),
        trueVal: ans,
        step: part >= 300 ? part : 100,
        fmt: fmtRs,
        optCfg: { minVal: 100, isInt: true },
        why: 'Total parts = ' + r1 + ' + ' + r2 + ' + ' + r3 + ' = ' + sumR + '. One part = ' + fmtRs(part) + '. Answer = ' + (askDiff ? '(' + r3 + ' − ' + r1 + ')' : r2) + ' × ' + fmtRs(part) + ' = ' + fmtRs(ans) + '.'
      };
    },

    // 3. Time & Work / Pipes
    function timeAndWork(rng) {
      if (rng() < 0.55) {
        // A & B work together for t days, then A leaves
        var pairs = [
          [12, 18], [10, 15], [12, 24], [15, 20], [16, 24],
          [18, 24], [20, 30], [15, 30], [12, 20], [18, 27],
          [24, 36], [10, 20], [14, 21], [12, 36]
        ];
        var p = pick(rng, pairs);
        var aDays = p[0], bDays = p[1];
        if (rng() < 0.5) { var tmp = aDays; aDays = bDays; bDays = tmp; }
        var total = (aDays * bDays) / gcd(aDays, bDays);
        var rA = total / aDays;
        var rB = total / bDays;
        var valid = [];
        for (var t = 2; t <= 8; t++) {
          var rem = total - t * (rA + rB);
          if (rem > 0 && rem % rB === 0) {
            valid.push({ t: t, rem: rem, ans: rem / rB });
          }
        }
        if (valid.length > 0) {
          var v = pick(rng, valid);
          return {
            cat: 'Time & Work',
            q: 'A can complete a job in ' + aDays + ' days and B in ' + bDays + ' days. They work together for ' + v.t + ' days, after which A leaves. In how many more days will B finish the remaining work?',
            trueVal: v.ans,
            step: v.ans >= 10 ? 2 : 1,
            fmt: fmtUnit('days'),
            optCfg: { minVal: 1, isInt: true },
            why: 'Assume total work = LCM(' + aDays + ', ' + bDays + ') = ' + total + ' units. A = ' + rA + '/day, B = ' + rB + '/day. In ' + v.t + ' days they finish ' + (v.t * (rA + rB)) + ' units; remaining ' + v.rem + ' ÷ ' + rB + ' = ' + v.ans + ' days.'
          };
        }
      }
      // Two pipes filling together
      var pipePairs = [
        [10, 15, 6], [12, 24, 8], [12, 36, 9], [15, 30, 10],
        [12, 60, 10], [16, 48, 12], [20, 30, 12], [21, 28, 12],
        [18, 36, 12], [20, 60, 15], [24, 40, 15], [24, 48, 16],
        [30, 45, 18], [36, 45, 20], [40, 60, 24]
      ];
      var pp = pick(rng, pipePairs);
      return {
        cat: 'Time & Work',
        q: 'Pipe A can fill a tank in ' + pp[0] + ' hours and Pipe B can fill it in ' + pp[1] + ' hours. If both pipes are opened together, how many hours will they take to fill the empty tank?',
        trueVal: pp[2],
        step: pp[2] >= 12 ? 2 : 1,
        fmt: fmtUnit('hours'),
        optCfg: { minVal: 2, isInt: true },
        why: 'Shortcut: (A × B) ÷ (A + B) = (' + pp[0] + ' × ' + pp[1] + ') ÷ ' + (pp[0] + pp[1]) + ' = ' + pp[2] + ' hours.'
      };
    },

    // 4. SI & CI
    function siAndCi(rng) {
      var kind = rInt(rng, 0, 2);
      if (kind === 0) {
        // 2-year CI - SI difference = P * (r/100)^2
        var cfg = pick(rng, [
          { r: 5, base: 4000 }, { r: 8, base: 2500 }, { r: 10, base: 1000 },
          { r: 12, base: 2500 }, { r: 15, base: 4000 }, { r: 20, base: 1000 },
          { r: 25, base: 1600 }
        ]);
        var mult = rInt(rng, 2, 5);
        var P = cfg.base * mult;
        var diff = Math.round(P * cfg.r * cfg.r / 10000);
        if (rng() < 0.5) {
          return {
            cat: 'SI & CI',
            q: 'What is the difference between compound interest (compounded annually) and simple interest on ' + fmtRs(P) + ' at ' + cfg.r + '% per annum for 2 years?',
            trueVal: diff,
            step: diff >= 100 ? 20 : (diff >= 40 ? 10 : 5),
            fmt: fmtRs,
            optCfg: { minVal: 5, isInt: true },
            why: '2-year shortcut: CI − SI = P × (r ÷ 100)² = ' + P + ' × (' + cfg.r + ' ÷ 100)² = ' + fmtRs(diff) + '.'
          };
        }
        return {
          cat: 'SI & CI',
          q: 'If the difference between compound interest and simple interest on a sum for 2 years at ' + cfg.r + '% per annum is ' + fmtRs(diff) + ', what is the principal sum?',
          trueVal: P,
          step: P >= 10000 ? 2000 : 1000,
          fmt: fmtRs,
          optCfg: { minVal: 1000, isInt: true },
          why: 'P = (CI − SI) × (100 ÷ r)² = ' + diff + ' × ' + (10000 / (cfg.r * cfg.r)) + ' = ' + fmtRs(P) + '.'
        };
      }
      if (kind === 1) {
        // Simple interest
        var P2 = pick(rng, [4000, 5000, 6000, 7500, 8000, 10000, 12000, 15000]);
        var R = pick(rng, [6, 8, 9, 10, 12, 15]);
        var T = pick(rng, [2, 3, 4, 5]);
        var si = Math.round((P2 * R * T) / 100);
        return {
          cat: 'SI & CI',
          q: 'What simple interest is earned on ' + fmtRs(P2) + ' invested at ' + R + '% per annum for ' + T + ' years?',
          trueVal: si,
          step: si >= 3000 ? 400 : 200,
          fmt: fmtRs,
          optCfg: { minVal: 100, isInt: true },
          why: 'SI = (P × R × T) ÷ 100 = (' + P2 + ' × ' + R + ' × ' + T + ') ÷ 100 = ' + fmtRs(si) + '.'
        };
      }
      // 2-year CI
      var r = pick(rng, [5, 10, 20, 25]);
      var effPct = 2 * r + (r * r) / 100; // exact for 5 (10.25), 10 (21), 20 (44), 25 (56.25)
      var P3 = pick(rng, [4000, 8000, 12000, 16000, 20000]);
      var ci = Math.round((P3 * effPct) / 100);
      return {
        cat: 'SI & CI',
        q: 'Find the compound interest (compounded annually) on ' + fmtRs(P3) + ' at ' + r + '% per annum for 2 years.',
        trueVal: ci,
        step: ci >= 5000 ? 400 : (ci >= 1500 ? 150 : 80),
        fmt: fmtRs,
        optCfg: { minVal: 100, isInt: true },
        why: '2-year effective rate = 2r + r²/100 = ' + effPct + '%. CI = ' + effPct + '% of ' + fmtRs(P3) + ' = ' + fmtRs(ci) + '.'
      };
    },

    // 5. Boats & Streams
    function boatsAndStreams(rng) {
      var s = rInt(rng, 2, 6);
      var b = rInt(rng, s + 6, 26);
      var down = b + s;
      var up = b - s;
      var t1 = rInt(rng, 2, 5);
      var t2 = rInt(rng, 2, 5);
      var dDown = down * t1;
      var dUp = up * t2;
      var askStream = rng() < 0.45;
      var ans = askStream ? s : b;
      return {
        cat: 'Boats & Streams',
        q: 'A boat travels ' + dDown + ' km downstream in ' + t1 + ' hours and ' + dUp + ' km upstream in ' + t2 + ' hours. What is the speed of the ' + (askStream ? 'stream' : 'boat in still water') + '?',
        trueVal: ans,
        step: askStream ? 1 : 2,
        fmt: fmtUnit('km/h'),
        optCfg: { minVal: 1, isInt: true },
        why: 'Downstream speed (D) = ' + dDown + ' ÷ ' + t1 + ' = ' + down + ' km/h; Upstream (U) = ' + dUp + ' ÷ ' + t2 + ' = ' + up + ' km/h. ' + (askStream ? 'Stream = (D − U) ÷ 2 = ' : 'Boat = (D + U) ÷ 2 = ') + ans + ' km/h.'
      };
    },

    // 6. Trains & Average Speed
    function trainsAndSpeed(rng) {
      var kind = rInt(rng, 0, 2);
      if (kind === 0) {
        // Train crossing platform
        var vKmph = pick(rng, [36, 54, 72, 90, 108]);
        var vMs = (vKmph * 5) / 18;
        var L = pick(rng, [120, 150, 180, 200, 240, 250, 300]);
        var t = rInt(rng, 16, 36);
        var totalDist = vMs * t;
        var plat = totalDist - L;
        if (plat >= 80 && plat <= 600) {
          return {
            cat: 'Trains & Speed',
            q: 'A ' + L + ' m long train running at ' + vKmph + ' km/h crosses a platform of length ' + plat + ' m. How many seconds does it take to cross the platform completely?',
            trueVal: t,
            step: 3,
            fmt: fmtUnit('s'),
            optCfg: { minVal: 4, isInt: true },
            why: 'Speed = ' + vKmph + ' × 5/18 = ' + vMs + ' m/s. Total distance = ' + L + ' + ' + plat + ' = ' + totalDist + ' m. Time = ' + totalDist + ' ÷ ' + vMs + ' = ' + t + ' s.'
          };
        }
      }
      if (kind === 1) {
        // Two trains crossing in opposite directions
        var sumKmph = pick(rng, [72, 90, 108, 126, 144]);
        var v1 = pick(rng, [36, 42, 45, 54, 60, 66, 72]);
        var v2 = sumKmph - v1;
        if (v2 >= 24 && v2 <= 90) {
          var relMs = (sumKmph * 5) / 18;
          var tCross = rInt(rng, 8, 22);
          var totLen = relMs * tCross;
          var l1 = Math.round(totLen * pick(rng, [0.4, 0.45, 0.5, 0.55]));
          var l2 = totLen - l1;
          return {
            cat: 'Trains & Speed',
            q: 'Two trains of lengths ' + l1 + ' m and ' + l2 + ' m run towards each other on parallel tracks at ' + v1 + ' km/h and ' + v2 + ' km/h. In how many seconds will they cross each other completely?',
            trueVal: tCross,
            step: 2,
            fmt: fmtUnit('s'),
            optCfg: { minVal: 3, isInt: true },
            why: 'Relative speed = ' + v1 + ' + ' + v2 + ' = ' + sumKmph + ' km/h = ' + relMs + ' m/s. Distance = ' + l1 + ' + ' + l2 + ' = ' + totLen + ' m. Time = ' + totLen + ' ÷ ' + relMs + ' = ' + tCross + ' s.'
          };
        }
      }
      // Average speed for equal distances
      var avgPairs = [
        [20, 30, 24], [30, 60, 40], [40, 60, 48], [24, 40, 30],
        [30, 45, 36], [20, 80, 32], [40, 120, 60], [50, 75, 60], [60, 100, 75]
      ];
      var ap = pick(rng, avgPairs);
      return {
        cat: 'Trains & Speed',
        q: 'A car covers a journey from A to B at ' + ap[0] + ' km/h and returns from B to A at ' + ap[1] + ' km/h. What is its average speed for the entire round trip?',
        trueVal: ap[2],
        step: 3,
        fmt: fmtUnit('km/h'),
        optCfg: { minVal: 10, isInt: true },
        why: 'Harmonic mean: 2xy ÷ (x + y) = (2 × ' + ap[0] + ' × ' + ap[1] + ') ÷ ' + (ap[0] + ap[1]) + ' = ' + ap[2] + ' km/h.'
      };
    },

    // 7. Averages
    function averages(rng) {
      if (rng() < 0.5) {
        // Member replaced
        var n = rInt(rng, 6, 15);
        var d = rInt(rng, 2, 5);
        var inc = rng() < 0.6;
        var oldVal = rInt(rng, 28, 62);
        var newVal = inc ? oldVal + n * d : oldVal - n * d;
        if (newVal >= 12 && newVal <= 110) {
          return {
            cat: 'Averages',
            q: 'The average weight of ' + n + ' persons ' + (inc ? 'increases' : 'decreases') + ' by ' + d + ' kg when one person weighing ' + oldVal + ' kg is replaced by a new person. What is the weight of the new person?',
            trueVal: newVal,
            step: Math.max(4, d * 2),
            fmt: fmtUnit('kg'),
            optCfg: { minVal: 10, isInt: true },
            why: 'Shortcut: New = Old ' + (inc ? '+' : '−') + ' (N × change) = ' + oldVal + ' ' + (inc ? '+' : '−') + ' (' + n + ' × ' + d + ') = ' + newVal + ' kg.'
          };
        }
      }
      // Teacher joins class
      var students = rInt(rng, 10, 30);
      var avg = rInt(rng, 12, 22);
      var dYear = pick(rng, [1, 1.5, 2]);
      var teacherAge = avg + (students + 1) * dYear;
      if (!Number.isInteger(teacherAge) || teacherAge > 75) {
        dYear = 1;
        teacherAge = avg + students + 1;
      }
      return {
        cat: 'Averages',
        q: 'The average age of ' + students + ' students in a class is ' + avg + ' years. When the teacher’s age is included, the average increases by ' + dYear + (dYear === 1 ? ' year.' : ' years.') + ' What is the teacher’s age?',
        trueVal: teacherAge,
        step: 3,
        fmt: fmtUnit('years'),
        optCfg: { minVal: 20, isInt: true },
        why: 'Teacher = old avg + (new count × rise) = ' + avg + ' + (' + (students + 1) + ' × ' + dYear + ') = ' + teacherAge + ' years.'
      };
    },

    // 8. Ages
    function ages(rng) {
      for (var tries = 0; tries < 30; tries++) {
        var a = rInt(rng, 2, 7);
        var b = rInt(rng, a + 1, 9);
        if (gcd(a, b) !== 1) continue;
        var k = rInt(rng, 3, 9);
        var t = pick(rng, [4, 5, 6, 8, 10, 12]);
        var fa = a * k + t;
        var fb = b * k + t;
        var g = gcd(fa, fb);
        var c = fa / g;
        var d = fb / g;
        if (c <= 12 && d <= 12 && c !== d && a * d !== b * c && fb <= 75) {
          var askSum = rng() < 0.4;
          var askOlder = rng() < 0.5;
          var ans = askSum ? (a + b) * k : (askOlder ? b * k : a * k);
          var label = askSum ? 'the sum of their present ages' : (askOlder ? "B's present age" : "A's present age");
          return {
            cat: 'Ages',
            q: 'The present ages of A and B are in the ratio ' + a + ' : ' + b + '. After ' + t + ' years, their ages will be in the ratio ' + c + ' : ' + d + '. What is ' + label + '?',
            trueVal: ans,
            step: ans >= 40 ? 6 : 4,
            fmt: fmtUnit('years'),
            optCfg: { minVal: 6, isInt: true },
            why: 'Cross-multiply (' + a + 'k + ' + t + ') ÷ (' + b + 'k + ' + t + ') = ' + c + ' ÷ ' + d + ' → k = ' + k + '. Present ages: A = ' + (a * k) + ', B = ' + (b * k) + ' → ' + ans + ' years.'
          };
        }
      }
      return {
        cat: 'Ages',
        q: 'The present ages of A and B are in the ratio 3 : 4. After 6 years, their ages will be in the ratio 4 : 5. What is A’s present age?',
        trueVal: 18,
        step: 3,
        fmt: fmtUnit('years'),
        optCfg: { minVal: 6, isInt: true },
        why: 'Each ratio term increases by 1 unit in 6 years → 1 unit = 6 years → A = 3 × 6 = 18 years.'
      };
    }
  ];

  // =========================================================================
  // 4. DATA TABLE DI (Dynamic 4×4 or 5×4 integer table + 5 exact computed Qs)
  // =========================================================================
  var DI_THEMES = [
    {
      title: 'Quarterly Loan Disbursements by Bank Branch',
      unit: '₹ crore',
      rowLabel: 'Branch',
      rows: ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Pune'],
      cols: ['Q1', 'Q2', 'Q3', 'Q4'],
      lo: 60, hi: 260
    },
    {
      title: 'Annual Mutual Fund Equity Inflows by Zone',
      unit: '₹ crore',
      rowLabel: 'Zone',
      rows: ['North', 'South', 'East', 'West', 'Central'],
      cols: ['2023', '2024', '2025', '2026'],
      lo: 80, hi: 300
    },
    {
      title: 'Quarterly Export Units Across Manufacturing Plants',
      unit: 'hundred units',
      rowLabel: 'Plant',
      rows: ['Plant A', 'Plant B', 'Plant C', 'Plant D', 'Plant E'],
      cols: ['Q1', 'Q2', 'Q3', 'Q4'],
      lo: 50, hi: 240
    },
    {
      title: 'New Demat Accounts Opened by Brokers',
      unit: 'thousands',
      rowLabel: 'Broker',
      rows: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Sigma'],
      cols: ['Jan', 'Feb', 'Mar', 'Apr'],
      lo: 40, hi: 200
    },
    {
      title: 'Quarterly Revenue Across Retail Stores',
      unit: '₹ lakh',
      rowLabel: 'Store',
      rows: ['Hyderabad', 'Ahmedabad', 'Kolkata', 'Jaipur', 'Kochi'],
      cols: ['Q1', 'Q2', 'Q3', 'Q4'],
      lo: 70, hi: 280
    },
    {
      title: 'Annual Admissions by University Department',
      unit: 'students',
      rowLabel: 'Department',
      rows: ['Finance', 'Economics', 'Commerce', 'Law', 'Analytics'],
      cols: ['2023', '2024', '2025', '2026'],
      lo: 60, hi: 220
    },
    {
      title: 'Quarterly Cargo Handled by Ports',
      unit: 'thousand tonnes',
      rowLabel: 'Port',
      rows: ['Kandla', 'Mundra', 'JNPT', 'Paradip', 'Tuticorin'],
      cols: ['Q1', 'Q2', 'Q3', 'Q4'],
      lo: 80, hi: 320
    },
    {
      title: 'Quarterly Insurance Policies Issued by Region',
      unit: 'hundreds',
      rowLabel: 'Region',
      rows: ['Metro', 'Urban', 'Semi-Urban', 'Rural', 'Coastal'],
      cols: ['Q1', 'Q2', 'Q3', 'Q4'],
      lo: 50, hi: 250
    }
  ];

  function buildTableHtml(tbl) {
    var html = '<p style="font-size:14px;margin:0 0 8px;"><strong>' + escHtml(tbl.title) + '</strong> (' + escHtml(tbl.unit) + ')</p>';
    html += '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">';
    html += '<table class="keep"><thead><tr>';
    for (var c = 0; c < tbl.cols.length; c++) {
      html += '<th>' + escHtml(tbl.cols[c]) + '</th>';
    }
    html += '</tr></thead><tbody>';
    for (var r = 0; r < tbl.rows.length; r++) {
      html += '<tr>';
      for (var k = 0; k < tbl.rows[r].length; k++) {
        html += '<td>' + escHtml(tbl.rows[r][k]) + '</td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    return html;
  }

  function buildRatioOptions(rng, a, b, targetIdx) {
    var g = gcd(a, b);
    var ra = a / g;
    var rb = b / g;
    var trueStr = ra + ' : ' + rb;
    var seen = {};
    seen[trueStr] = true;
    var distractors = [];
    // Include flipped ratio only if distinct and reasonable
    var candidates = [
      [rb, ra],
      [ra + 1, rb],
      [ra, rb + 1],
      [ra + 1, Math.max(1, rb - 1)],
      [Math.max(1, ra - 1), rb + 1],
      [ra + 2, rb],
      [ra, rb + 2],
      [Math.max(1, ra - 1), rb],
      [ra, Math.max(1, rb - 1)],
      [ra + 2, rb + 1],
      [ra + 1, rb + 2],
      [ra + 3, rb + 1],
      [ra + 1, rb + 3]
    ];
    candidates = shuffle(rng, candidates);
    for (var i = 0; i < candidates.length && distractors.length < 4; i++) {
      var cg = gcd(candidates[i][0], candidates[i][1]);
      var ca = candidates[i][0] / cg;
      var cb = candidates[i][1] / cg;
      var s = ca + ' : ' + cb;
      if (!seen[s]) {
        seen[s] = true;
        distractors.push(s);
      }
    }
    var n = 2;
    while (distractors.length < 4) {
      var s2 = (ra + n) + ' : ' + (rb + 1);
      if (!seen[s2]) { seen[s2] = true; distractors.push(s2); }
      n++;
    }
    var opts = [];
    var di = 0;
    for (var j = 0; j < 5; j++) {
      opts.push(j === targetIdx ? trueStr : distractors[di++]);
    }
    return { options: opts, answer: targetIdx };
  }

  function makeDISpecs(rng) {
    var theme = pick(rng, DI_THEMES);
    var nRows = rng() < 0.5 ? 4 : 5;
    var rowNames = theme.rows.slice(0, nRows);
    var colHeaders = theme.cols.slice(0, 4);
    var nCols = colHeaders.length;

    // Generate clean multiples of 5 or 10 (keeps ratios, averages & % super crisp!)
    var multBase = rng() < 0.5 ? 10 : 5;
    var grid = [];
    for (var r = 0; r < nRows; r++) {
      var vals = [];
      for (var c = 0; c < nCols; c++) {
        var lo = Math.ceil(theme.lo / multBase);
        var hi = Math.floor(theme.hi / multBase);
        vals.push(rInt(rng, lo, hi) * multBase);
      }
      grid.push(vals);
    }

    // Ensure at least one chosen row has an exact integer average (divisible by nCols=4)
    var avgRow = rInt(rng, 0, nRows - 1);
    var rSumTmp = grid[avgRow][0] + grid[avgRow][1] + grid[avgRow][2] + grid[avgRow][3];
    var rem = rSumTmp % nCols;
    if (rem !== 0) {
      // Adjust by adding (nCols - rem), keeping it an exact integer!
      grid[avgRow][nCols - 1] += (nCols - rem);
    }

    // Helper totals
    function rowSum(i) {
      var s = 0;
      for (var j = 0; j < nCols; j++) s += grid[i][j];
      return s;
    }
    function colSum(j) {
      var s = 0;
      for (var i = 0; i < nRows; i++) s += grid[i][j];
      return s;
    }

    var rowTotals = [];
    for (var ri = 0; ri < nRows; ri++) rowTotals.push(rowSum(ri));
    var colTotals = [];
    for (var ci = 0; ci < nCols; ci++) colTotals.push(colSum(ci));

    var table = {
      title: theme.title,
      unit: theme.unit,
      cols: [theme.rowLabel].concat(colHeaders),
      rows: rowNames.map(function (name, i) { return [name].concat(grid[i]); })
    };
    var ctx = buildTableHtml(table);

    // Q1: Total / Sum (choose a row or column)
    var q1UseRow = rng() < 0.55;
    var q1Spec;
    if (q1UseRow) {
      var tr = rInt(rng, 0, nRows - 1);
      var rt = rowTotals[tr];
      q1Spec = {
        cat: 'Data Interpretation',
        q: 'What is the total for ' + rowNames[tr] + ' across all ' + nCols + ' periods (' + theme.unit + ')?',
        trueVal: rt,
        step: pick(rng, [10, 15, 20, 25]),
        fmt: function (n) { return fmtIN(Math.round(n)); },
        optCfg: { minVal: 10, isInt: true },
        why: grid[tr].join(' + ') + ' = ' + fmtIN(rt) + ' (' + theme.unit + ').',
        ctx: ctx,
        table: table
      };
    } else {
      var tc = rInt(rng, 0, nCols - 1);
      var ct = colTotals[tc];
      var colVals = grid.map(function (row) { return row[tc]; });
      q1Spec = {
        cat: 'Data Interpretation',
        q: 'What is the combined total for all ' + nRows + ' entries in ' + colHeaders[tc] + ' (' + theme.unit + ')?',
        trueVal: ct,
        step: pick(rng, [15, 20, 25, 30]),
        fmt: function (n) { return fmtIN(Math.round(n)); },
        optCfg: { minVal: 10, isInt: true },
        why: colVals.join(' + ') + ' = ' + fmtIN(ct) + ' (' + theme.unit + ').',
        ctx: ctx,
        table: table
      };
    }

    // Q2: Difference (between two distinct rows with non-zero difference)
    var diffPairs = [];
    for (var i1 = 0; i1 < nRows; i1++) {
      for (var i2 = i1 + 1; i2 < nRows; i2++) {
        if (rowTotals[i1] !== rowTotals[i2]) diffPairs.push([i1, i2]);
      }
    }
    var dp = pick(rng, diffPairs);
    var dA = dp[0], dB = dp[1];
    var diffVal = Math.abs(rowTotals[dA] - rowTotals[dB]);
    var q2Spec = {
      cat: 'Data Interpretation',
      q: 'What is the difference between the total of ' + rowNames[dA] + ' and the total of ' + rowNames[dB] + ' (' + theme.unit + ')?',
      trueVal: diffVal,
      step: diffVal >= 100 ? pick(rng, [10, 15, 20]) : (diffVal >= 40 ? pick(rng, [5, 10]) : Math.max(2, Math.floor(diffVal / 4))),
      fmt: function (n) { return fmtIN(Math.round(n)); },
      optCfg: { minVal: 1, isInt: true },
      why: rowNames[dA] + ' total = ' + rowTotals[dA] + '; ' + rowNames[dB] + ' total = ' + rowTotals[dB] + '. Difference = |' + rowTotals[dA] + ' − ' + rowTotals[dB] + '| = ' + fmtIN(diffVal) + '.',
      ctx: ctx,
      table: table
    };

    // Q3: Exact integer Average (avgRow was ensured divisible by nCols)
    var avgVal = rowTotals[avgRow] / nCols;
    var q3Spec = {
      cat: 'Data Interpretation',
      q: 'What is the average for ' + rowNames[avgRow] + ' across the ' + nCols + ' periods (' + theme.unit + ')?',
      trueVal: avgVal,
      step: pick(rng, [4, 5, 6, 8, 10]),
      fmt: function (n) { return fmtIN(Math.round(n)); },
      optCfg: { minVal: 10, isInt: true },
      why: 'Sum = ' + grid[avgRow].join(' + ') + ' = ' + rowTotals[avgRow] + '. Average = ' + rowTotals[avgRow] + ' ÷ ' + nCols + ' = ' + fmtIN(avgVal) + '.',
      ctx: ctx,
      table: table
    };

    // Q4: Exact reduced Ratio (between two distinct cells in a chosen column)
    var ratioCol = rInt(rng, 0, nCols - 1);
    var ratioPairs = [];
    for (var ra1 = 0; ra1 < nRows; ra1++) {
      for (var ra2 = ra1 + 1; ra2 < nRows; ra2++) {
        if (grid[ra1][ratioCol] !== grid[ra2][ratioCol]) {
          var gR = gcd(grid[ra1][ratioCol], grid[ra2][ratioCol]);
          if (grid[ra1][ratioCol] / gR <= 35 && grid[ra2][ratioCol] / gR <= 35) {
            ratioPairs.push([ra1, ra2]);
          }
        }
      }
    }
    if (ratioPairs.length === 0) ratioPairs.push([0, 1]);
    var rp = pick(rng, ratioPairs);
    var rA = rp[0], rB = rp[1];
    var vA = grid[rA][ratioCol], vB = grid[rB][ratioCol];
    var rg = gcd(vA, vB);
    var q4Spec = {
      cat: 'Data Interpretation',
      q: 'In ' + colHeaders[ratioCol] + ', what is the ratio of ' + rowNames[rA] + ' to ' + rowNames[rB] + '?',
      why: vA + ' : ' + vB + '. Divide both by HCF ' + rg + ' → ' + (vA / rg) + ' : ' + (vB / rg) + '.',
      ctx: ctx,
      table: table,
      buildOptions: function (r, targetIdx) {
        return buildRatioOptions(r, vA, vB, targetIdx);
      }
    };

    // Q5: Percentage (% more/less than between two cells — prefer exact integer %!)
    var exactPctPairs = [];
    var halfPctPairs = [];
    var anyPctPairs = [];
    for (var pr1 = 0; pr1 < nRows; pr1++) {
      for (var pr2 = 0; pr2 < nRows; pr2++) {
        if (pr1 === pr2) continue;
        for (var pc = 0; pc < nCols; pc++) {
          var x = grid[pr1][pc], y = grid[pr2][pc];
          if (x === y || y <= 0) continue;
          var pct = ((x - y) / y) * 100;
          var absPct = Math.abs(pct);
          if (absPct < 5 || absPct > 200) continue;
          var entry = { r1: pr1, r2: pr2, c: pc, x: x, y: y, pct: absPct, more: x > y };
          if (Math.abs(absPct - Math.round(absPct)) < 1e-9) {
            exactPctPairs.push(entry);
          } else if (Math.abs(absPct * 2 - Math.round(absPct * 2)) < 1e-9) {
            halfPctPairs.push(entry);
          } else {
            anyPctPairs.push(entry);
          }
        }
      }
    }
    var chosenPct;
    var isApproxPct = false;
    if (exactPctPairs.length > 0) {
      chosenPct = pick(rng, exactPctPairs);
    } else if (halfPctPairs.length > 0) {
      chosenPct = pick(rng, halfPctPairs);
    } else {
      chosenPct = anyPctPairs.length > 0 ? pick(rng, anyPctPairs) : { r1: 0, r2: 1, c: 0, x: grid[0][0], y: grid[1][0], pct: Math.abs((grid[0][0] - grid[1][0]) / grid[1][0]) * 100, more: grid[0][0] > grid[1][0] };
      isApproxPct = true;
    }
    var pctAns = isApproxPct ? Math.round(chosenPct.pct) : Number(chosenPct.pct.toFixed(1));
    var pctIsInt = Number.isInteger(pctAns);
    var q5Spec = {
      cat: 'Data Interpretation',
      q: 'In ' + colHeaders[chosenPct.c] + ', ' + rowNames[chosenPct.r1] + ' is ' + (isApproxPct ? 'approximately ' : '') + 'what % ' + (chosenPct.more ? 'more' : 'less') + ' than ' + rowNames[chosenPct.r2] + '?',
      trueVal: pctAns,
      step: pctIsInt ? (pctAns >= 40 ? 5 : 4) : 2.5,
      fmt: fmtPct,
      optCfg: { minVal: 1, isInt: pctIsInt },
      why: 'Difference = |' + chosenPct.x + ' − ' + chosenPct.y + '| = ' + Math.abs(chosenPct.x - chosenPct.y) + ' on base ' + chosenPct.y + ' → (' + Math.abs(chosenPct.x - chosenPct.y) + ' ÷ ' + chosenPct.y + ') × 100 = ' + fmtCleanNum(chosenPct.pct, 2) + '%' + (isApproxPct ? ' ≈ ' + pctAns + '%.' : '.'),
      ctx: ctx,
      table: table
    };

    return [q1Spec, q2Spec, q3Spec, q4Spec, q5Spec];
  }

  // =========================================================================
  // 5. MAIN SET GENERATOR (10 or 20 Qs, exact key balance across 0..4)
  // =========================================================================
  function generateSet(count, seed) {
    var n = (count === 10 || count === '10') ? 10 : 20;
    var rng = makeRng(seed);
    _callSeq += 1;
    var tag = (seed !== undefined && seed !== null)
      ? 'S' + String(seed)
      : Date.now().toString(36).slice(-4).toUpperCase() + _callSeq.toString(36).toUpperCase() + rInt(rng, 16, 255).toString(16).toUpperCase();

    var specs = [];

    if (n === 20) {
      // 5 Series (mix of wrong & missing)
      var wrongCount = rng() < 0.5 ? 2 : 3;
      var sModes = [];
      for (var sm = 0; sm < wrongCount; sm++) sModes.push('wrong');
      for (var sm2 = wrongCount; sm2 < 5; sm2++) sModes.push('missing');
      sModes = shuffle(rng, sModes);
      for (var si = 0; si < 5; si++) specs.push(makeSeriesSpec(rng, sModes[si]));

      // 5 Approximations
      for (var ai = 0; ai < 5; ai++) specs.push(makeApproxSpec(rng));

      // 5 Class-10 Arithmetic (5 distinct topics!)
      var arithIdx = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5);
      for (var ari = 0; ari < 5; ari++) specs.push(ARITH_MAKERS[arithIdx[ari]](rng));

      // 5 Data Table DI
      var diSpecs20 = makeDISpecs(rng);
      for (var d20 = 0; d20 < diSpecs20.length; d20++) specs.push(diSpecs20[d20]);
    } else {
      // 10 Qs: 2 Series (1 wrong + 1 missing) + 1 Approx + 2 Arithmetic + 5 DI
      var modes10 = shuffle(rng, ['wrong', 'missing']);
      specs.push(makeSeriesSpec(rng, modes10[0]));
      specs.push(makeSeriesSpec(rng, modes10[1]));
      specs.push(makeApproxSpec(rng));
      var arith10 = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2);
      specs.push(ARITH_MAKERS[arith10[0]](rng));
      specs.push(ARITH_MAKERS[arith10[1]](rng));
      var diSpecs10 = makeDISpecs(rng);
      for (var d10 = 0; d10 < diSpecs10.length; d10++) specs.push(diSpecs10[d10]);
    }

    // Build exact balanced target answer slots: count/5 occurrences of each 0..4
    var perSlot = n / 5;
    var slots = [];
    for (var k = 0; k < 5; k++) {
      for (var rep = 0; rep < perSlot; rep++) slots.push(k);
    }
    slots = shuffle(rng, slots);

    var out = [];
    for (var idx = 0; idx < specs.length; idx++) {
      var qId = 'P1G-' + tag + '-' + (idx + 1 < 10 ? '0' : '') + (idx + 1);
      out.push(finalizeQuestion(rng, specs[idx], slots[idx], qId));
    }
    return out;
  }

  return {
    version: '1.0.0',
    generateSet: generateSet
  };
});
