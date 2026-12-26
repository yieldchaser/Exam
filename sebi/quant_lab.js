/* SEBI Grade A — Tab 8: Financial & Quant Lab (Shared Reactive Engine)
 * Institutional muted palette (#1B365D navy, #F8F9FA/#FFFFFF surfaces, #E2E8F0 borders).
 * Zero dependencies, zero external CDNs, live-linked across all 8 modules.
 */
(function (root) {
  'use strict';

  const YEARS = ['FY24A', 'FY25A', 'FY26E', 'FY27E', 'FY28E'];

  const clone = obj => JSON.parse(JSON.stringify(obj));

  function makeDefaults() {
    return {
      // Module 2: 3-Statement Operating Assumptions (Apex Precision Ltd., ₹ Cr)
      baseRev: 1000,
      baseCash: 140,
      basePpe: 400,
      mktSec: 60,
      intangibles: 50,
      accruedPct: [4.0, 4.0, 4.0, 4.0, 4.0],
      defRevPct:  [3.0, 3.0, 3.0, 3.0, 3.0],
      faceValue:  [10.0, 10.0, 10.0, 10.0, 10.0],
      revGrowth: [12.0, 14.0, 15.0, 14.0, 12.0],
      cogsPct:   [58.0, 57.0, 56.0, 55.0, 55.0],
      rndPct:    [5.0, 5.0, 5.0, 5.0, 5.0],
      sgaPct:    [14.0, 13.5, 13.0, 12.5, 12.0],
      deprPct:   [12.0, 12.0, 12.0, 12.0, 12.0],
      intRate:   [8.5, 8.5, 8.5, 8.5, 8.5],
      cashYield: [5.5, 5.5, 5.5, 5.5, 5.5],
      taxRate:   [25.17, 25.17, 25.17, 25.17, 25.17],
      payoutPct: [25.0, 25.0, 25.0, 25.0, 25.0],
      capexPct:  [8.0, 8.0, 8.0, 7.5, 7.0],
      dso:       [45, 44, 42, 40, 40],
      dio:       [55, 55, 55, 55, 55],
      dpo:       [48, 48, 48, 48, 48],
      shares:    [10.0, 10.0, 10.0, 10.0, 10.0],
      stDebt:    [40, 35, 30, 25, 20],
      ltDebt:    [160, 145, 130, 115, 100],

      // Module 4: DCF, WACC, CapBud, Bonds & Derivatives
      sharePrice: 320.0,
      rf: 6.8,
      beta: 1.10,
      erp: 6.5,
      termG: 5.0,
      projCF: [-100, 35, 40, 45, 30],
      hurdle: 12.0,
      bondPar: 1000,
      bondCoupon: 8.0,
      bondYtm: 9.0,
      bondN: 5,
      spotS0: 2000,
      strikeK: 2000,
      derivR: 7.0,
      derivT: 0.5,
      callC: 125.0,

      // Module 5: Cost Sheet, CVP, Leverage, EOQ & Variances
      csMat: 450000,
      csLab: 200000,
      csDexp: 50000,
      csFoh: 150000,
      csAoh: 80000,
      csSdoh: 70000,
      cvpSp: 500,
      cvpVc: 300,
      cvpFc: 400000,
      cvpInt: 50000,
      cvpVol: 3000,
      eoqA: 24000,
      eoqO: 300,
      eoqC: 16,
      varSQ: 1000,
      varSP: 20,
      varAQ: 1050,
      varAP: 19,
      varSH: 500,
      varSR: 40,
      varAH: 520,
      varAR: 38,

      // Module 6: Depr, Inv, TERP & EPS
      depCost: 1000000,
      depSalvage: 100000,
      depLife: 5,
      depWdvRate: 30.0,
      invB1U: 100, invB1C: 50,
      invB2U: 150, invB2C: 60,
      invB3U: 100, invB3C: 70,
      invSold: 200,
      rtOldSh: 4, rtCumP: 400, rtNewSh: 1, rtPrice: 250,
      epsPat: 120, epsBasicSh: 10, epsIntSaved: 6, epsNewSh: 2,

      // Module 7: Companies Act
      r3Pusc: 100,
      r3Fr: 22,
      r3AvgRate: 10.0,
      r3CurLoss: 0,
      divDeclDate: '2026-09-01',
      q11Profit: 30,
      q11PastLoss: 20,
      q11UnprovDepr: 5,
      csrNP3: 120,
      s186Base60: 250,
      s186Base100: 160,
      s197NP: 150,

      // Module 8: Economics & Macro
      mpc: 0.75,
      mmC: 0.15,
      mmR: 0.05,
      mmM0: 48.0,
      budRevRec: 31.0,
      budNdcr: 0.8,
      budRevExp: 37.0,
      budCapExp: 11.1,
      budIntPay: 11.6,
      elP1: 100, elP2: 110, elQ1: 500, elQ2: 420
    };
  }

  // --- Formatting helpers ---
  const fin = n => Number.isFinite(n) ? n : 0;
  const safeDiv = (a, b) => (Math.abs(b) > 1e-12 && Number.isFinite(a / b)) ? a / b : 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fmtInr(v, dec) {
    if (!Number.isFinite(v)) return '—';
    const d = dec === undefined ? 2 : dec;
    const neg = v < -1e-9;
    const abs = Math.abs(v) < 1e-9 ? 0 : Math.abs(v);
    return (neg ? '−' : '') + '₹' + abs.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtPct(v, dec) {
    if (!Number.isFinite(v)) return '—';
    const d = dec === undefined ? 1 : dec;
    const z = Math.abs(v) < 1e-9 ? 0 : v;
    return z.toFixed(d) + '%';
  }
  function fmtX(v, dec) {
    if (!Number.isFinite(v)) return '—';
    return v.toFixed(dec === undefined ? 2 : dec) + 'x';
  }
  function fmtNum(v, dec) {
    if (!Number.isFinite(v)) return '—';
    const d = dec === undefined ? 2 : dec;
    const z = Math.abs(v) < 1e-9 ? 0 : v;
    return z.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][dt.getUTCMonth()];
    return `${String(dt.getUTCDate()).padStart(2, '0')}-${mon}-${dt.getUTCFullYear()}`;
  }
  function addDaysIso(iso, days) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return dt.toISOString().slice(0, 10);
  }
  function addYearsIso(iso, yrs) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y + yrs, m - 1, d));
    return dt.toISOString().slice(0, 10);
  }

  // --- Financial math helpers ---
  function npv(rate, cfs) {
    let s = 0;
    for (let t = 0; t < cfs.length; t++) s += cfs[t] / Math.pow(1 + rate, t);
    return s;
  }
  function calcIrr(cfs) {
    if (!cfs || cfs.length < 2) return NaN;
    let hasPos = false, hasNeg = false;
    for (const c of cfs) { if (c > 0) hasPos = true; if (c < 0) hasNeg = true; }
    if (!hasPos || !hasNeg) return NaN;
    // Newton-Raphson first, fallback to bisection
    let r = 0.12;
    for (let i = 0; i < 60; i++) {
      let f = 0, df = 0;
      for (let t = 0; t < cfs.length; t++) {
        const den = Math.pow(1 + r, t);
        f += cfs[t] / den;
        if (t > 0) df -= t * cfs[t] / (den * (1 + r));
      }
      if (Math.abs(f) < 1e-8) return r;
      if (Math.abs(df) < 1e-12) break;
      const nr = r - f / df;
      if (!Number.isFinite(nr) || nr <= -0.95 || nr > 10) break;
      r = nr;
    }
    let lo = -0.9, hi = 5.0;
    let flo = npv(lo, cfs), fhi = npv(hi, cfs);
    if (flo * fhi > 0) return NaN;
    for (let i = 0; i < 100; i++) {
      const mid = (lo + hi) / 2;
      const fm = npv(mid, cfs);
      if (Math.abs(fm) < 1e-8 || (hi - lo) < 1e-9) return mid;
      if (flo * fm <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
    }
    return (lo + hi) / 2;
  }
  function bondPv(ytm, n, couponAmt, par) {
    if (n <= 0) return par;
    if (Math.abs(ytm) < 1e-10) return couponAmt * n + par;
    return couponAmt * (1 - Math.pow(1 + ytm, -n)) / ytm + par / Math.pow(1 + ytm, n);
  }

  // --- Shared Reactive Compute Engine (Pure) ---
  function compute(S) {
    const rev = [], yoy = [], cogs = [], gp = [], gm = [], rnd = [], sga = [], da = [];
    const ebit = [], ebitda = [], om = [], intExp = [], intInc = [], ebt = [], tax = [], pat = [], eps = [];
    const cash = [], mktSec = [], ar = [], inv = [], ca = [], ppe = [], intang = [], totalAssets = [];
    const ap = [], accrued = [], defRev = [], stDebt = [], cl = [], ltDebt = [], totalLiab = [];
    const pusc = [], re = [], equity = [], tangBv = [], totalLE = [], bsCheck = [];
    const wcChg = [], cfo = [], capex = [], cfi = [], netDebtChg = [], divPaid = [], cff = [], netCashChg = [], endCash = [], fcf = [];

    for (let i = 0; i < 5; i++) {
      const g = fin(S.revGrowth[i]) / 100;
      rev[i] = i === 0 ? fin(S.baseRev) : rev[i - 1] * (1 + g);
      yoy[i] = i === 0 ? g * 100 : (safeDiv(rev[i], rev[i - 1]) - 1) * 100;
      cogs[i] = rev[i] * (fin(S.cogsPct[i]) / 100);
      gp[i] = rev[i] - cogs[i];
      gm[i] = safeDiv(gp[i], rev[i]) * 100;
      rnd[i] = rev[i] * (fin(S.rndPct[i]) / 100);
      sga[i] = rev[i] * (fin(S.sgaPct[i]) / 100);
      const begPpe = i === 0 ? fin(S.basePpe) : ppe[i - 1];
      da[i] = begPpe * (fin(S.deprPct[i]) / 100);
      ebit[i] = gp[i] - rnd[i] - sga[i] - da[i];
      ebitda[i] = ebit[i] + da[i];
      om[i] = safeDiv(ebit[i], rev[i]) * 100;

      stDebt[i] = fin(S.stDebt[i]);
      ltDebt[i] = fin(S.ltDebt[i]);
      const begDebt = i === 0 ? (stDebt[0] + ltDebt[0]) : (stDebt[i - 1] + ltDebt[i - 1]);
      mktSec[i] = fin(S.mktSec);
      const begCashAll = i === 0 ? (fin(S.baseCash) + mktSec[0]) : (cash[i - 1] + mktSec[i - 1]);

      intExp[i] = begDebt * (fin(S.intRate[i]) / 100);
      intInc[i] = begCashAll * (fin(S.cashYield[i]) / 100);
      ebt[i] = ebit[i] - intExp[i] + intInc[i];
      tax[i] = Math.max(0, ebt[i] * (fin(S.taxRate[i]) / 100));
      pat[i] = ebt[i] - tax[i];
      eps[i] = safeDiv(pat[i], fin(S.shares[i]));

      ar[i] = rev[i] * fin(S.dso[i]) / 365;
      inv[i] = cogs[i] * fin(S.dio[i]) / 365;
      ap[i] = cogs[i] * fin(S.dpo[i]) / 365;
      accrued[i] = rev[i] * (fin(Array.isArray(S.accruedPct) ? S.accruedPct[i] : S.accruedPct) / 100);
      defRev[i] = rev[i] * (fin(Array.isArray(S.defRevPct) ? S.defRevPct[i] : S.defRevPct) / 100);
      intang[i] = fin(S.intangibles);

      capex[i] = -rev[i] * (fin(S.capexPct[i]) / 100);
      cfi[i] = capex[i];
      divPaid[i] = -Math.max(0, pat[i] * (fin(S.payoutPct[i]) / 100));

      if (i === 0) {
        wcChg[i] = 0;
        netDebtChg[i] = 0;
        cfo[i] = pat[i] + da[i] + wcChg[i];
        cff[i] = netDebtChg[i] + divPaid[i];
        netCashChg[i] = 0;
        cash[i] = fin(S.baseCash);
        endCash[i] = cash[i];
        ppe[i] = fin(S.basePpe);
      } else {
        wcChg[i] = -(ar[i] - ar[i - 1]) - (inv[i] - inv[i - 1]) + (ap[i] - ap[i - 1]) + (accrued[i] - accrued[i - 1]) + (defRev[i] - defRev[i - 1]);
        cfo[i] = pat[i] + da[i] + wcChg[i];
        netDebtChg[i] = (stDebt[i] - stDebt[i - 1]) + (ltDebt[i] - ltDebt[i - 1]);
        cff[i] = netDebtChg[i] + divPaid[i];
        netCashChg[i] = cfo[i] + cfi[i] + cff[i];
        endCash[i] = endCash[i - 1] + netCashChg[i];
        cash[i] = endCash[i];
        ppe[i] = ppe[i - 1] - capex[i] - da[i];
      }
      fcf[i] = cfo[i] + capex[i];

      ca[i] = cash[i] + mktSec[i] + ar[i] + inv[i];
      totalAssets[i] = ca[i] + ppe[i] + intang[i];
      cl[i] = ap[i] + accrued[i] + defRev[i] + stDebt[i];
      totalLiab[i] = cl[i] + ltDebt[i];
      pusc[i] = fin(S.shares[i]) * fin(Array.isArray(S.faceValue) ? S.faceValue[i] : S.faceValue);
      re[i] = i === 0 ? (totalAssets[0] - totalLiab[0] - pusc[0]) : (re[i - 1] + pat[i] + divPaid[i] - (pusc[i] - pusc[i - 1]));
      equity[i] = pusc[i] + re[i];
      tangBv[i] = equity[i] - intang[i];
      totalLE[i] = totalLiab[i] + equity[i];
      bsCheck[i] = Math.round((totalAssets[i] - totalLE[i]) * 10000) / 10000;
    }

    const bsCheckSum = bsCheck.reduce((a, b) => a + Math.abs(b), 0);

    // Module 4: EV, CAPM/WACC, DCF (FY26E index=2, FY27E=3, FY28E=4)
    const fy26Shares = fin(S.shares[2]);
    const sharePrice = fin(S.sharePrice);
    const mktCap = sharePrice * fy26Shares;
    const totalDebt26 = stDebt[2] + ltDebt[2];
    const totalCash26 = cash[2] + mktSec[2];
    const ev26 = mktCap + totalDebt26 - totalCash26;
    const ke = fin(S.rf) + fin(S.beta) * fin(S.erp); // %
    const kd = fin(S.intRate[2]) * (1 - fin(S.taxRate[2]) / 100); // %
    const wCap = mktCap + totalDebt26;
    const waccPct = safeDiv(mktCap, wCap) * ke + safeDiv(totalDebt26, wCap) * kd;
    const wacc = waccPct / 100;
    const g = fin(S.termG) / 100;
    const dcfFcf = [fcf[2], fcf[3], fcf[4]];
    const dcfSumFcf = dcfFcf[0] + dcfFcf[1] + dcfFcf[2];
    const waccValid = wacc > g + 0.0005;
    const tv = waccValid ? dcfFcf[2] * (1 + g) / (wacc - g) : NaN;
    const df = [1 / Math.pow(1 + wacc, 1), 1 / Math.pow(1 + wacc, 2), 1 / Math.pow(1 + wacc, 3)];
    const pvFcf = [dcfFcf[0] * df[0], dcfFcf[1] * df[1], dcfFcf[2] * df[2]];
    const pvTv = waccValid ? tv * df[2] : NaN;
    const dcfEv = waccValid ? pvFcf[0] + pvFcf[1] + pvFcf[2] + pvTv : NaN;
    const dcfEq = waccValid ? dcfEv - totalDebt26 + totalCash26 : NaN;
    const intrinsic = waccValid ? safeDiv(dcfEq, fy26Shares) : NaN;
    const upsidePct = waccValid ? (safeDiv(intrinsic, sharePrice) - 1) * 100 : NaN;

    // Module 3: 16+ Ratios & DuPont
    const ratios = {
      current: [], quick: [], cashR: [], de: [], icr: [], prop: [],
      invTurn: [], arTurn: [], apTurn: [], ccc: [],
      gm: [], om: [], nm: [], roa: [], roe: [], roce: [],
      pe: [], evEbitda: [], pb: [],
      assetTurn: [], eqMult: [], dupontRoe: [], dupontCheck: []
    };
    for (let i = 0; i < 5; i++) {
      ratios.current[i] = safeDiv(ca[i], cl[i]);
      ratios.quick[i] = safeDiv(ca[i] - inv[i], cl[i]);
      ratios.cashR[i] = safeDiv(cash[i] + mktSec[i], cl[i]);
      ratios.de[i] = safeDiv(stDebt[i] + ltDebt[i], equity[i]);
      ratios.icr[i] = safeDiv(ebit[i], intExp[i]);
      ratios.prop[i] = safeDiv(equity[i], totalAssets[i]) * 100;
      ratios.invTurn[i] = safeDiv(cogs[i], inv[i]);
      ratios.arTurn[i] = safeDiv(rev[i], ar[i]);
      ratios.apTurn[i] = safeDiv(cogs[i], ap[i]);
      ratios.ccc[i] = safeDiv(365, ratios.invTurn[i]) + safeDiv(365, ratios.arTurn[i]) - safeDiv(365, ratios.apTurn[i]);
      ratios.gm[i] = gm[i];
      ratios.om[i] = om[i];
      ratios.nm[i] = safeDiv(pat[i], rev[i]) * 100;
      ratios.roa[i] = safeDiv(pat[i], totalAssets[i]) * 100;
      ratios.roe[i] = safeDiv(pat[i], equity[i]) * 100;
      ratios.roce[i] = safeDiv(ebit[i], equity[i] + ltDebt[i]) * 100;
      ratios.pe[i] = safeDiv(sharePrice, eps[i]);
      ratios.evEbitda[i] = safeDiv(mktCap + stDebt[i] + ltDebt[i] - cash[i] - mktSec[i], ebitda[i]);
      ratios.pb[i] = safeDiv(mktCap, equity[i]);
      ratios.assetTurn[i] = safeDiv(rev[i], totalAssets[i]);
      ratios.eqMult[i] = safeDiv(totalAssets[i], equity[i]);
      ratios.dupontRoe[i] = (ratios.nm[i] / 100) * ratios.assetTurn[i] * ratios.eqMult[i] * 100;
      ratios.dupontCheck[i] = Math.round((ratios.dupontRoe[i] - ratios.roe[i]) * 10000) / 10000;
    }
    const dupontCheckMax = ratios.dupontCheck.reduce((a, b) => Math.max(a, Math.abs(b)), 0);

    // Module 4B: Capital Budgeting
    const hurdle = fin(S.hurdle) / 100;
    const cfs = S.projCF.map(fin);
    const pvInflows = cfs.slice(1).reduce((s, c, idx) => s + c / Math.pow(1 + hurdle, idx + 1), 0);
    const projNpv = pvInflows + cfs[0];
    const projIrr = calcIrr(cfs) * 100;
    const projPi = cfs[0] < 0 ? safeDiv(pvInflows, Math.abs(cfs[0])) : NaN;

    // Module 4C: Bonds & Derivatives
    const ytm = fin(S.bondYtm) / 100;
    const cAmt = fin(S.bondPar) * (fin(S.bondCoupon) / 100);
    const bPrice = bondPv(ytm, fin(S.bondN), cAmt, fin(S.bondPar));
    const bUp = bondPv(ytm + 0.01, fin(S.bondN), cAmt, fin(S.bondPar));
    const bDn = bondPv(Math.max(0.0001, ytm - 0.01), fin(S.bondN), cAmt, fin(S.bondPar));
    const modDur = safeDiv(bDn - bUp, 2 * bPrice * 0.01);
    const dr = fin(S.derivR) / 100, dT = fin(S.derivT);
    const futPrice = fin(S.spotS0) * Math.exp(dr * dT);
    const pvK = fin(S.strikeK) * Math.exp(-dr * dT);
    const putPrice = fin(S.callC) + pvK - fin(S.spotS0);

    // Module 5: Costing & Leverage
    const prime = fin(S.csMat) + fin(S.csLab) + fin(S.csDexp);
    const works = prime + fin(S.csFoh);
    const cop = works + fin(S.csAoh);
    const cos = cop + fin(S.csSdoh);

    const contribU = fin(S.cvpSp) - fin(S.cvpVc);
    const pvRatio = safeDiv(contribU, fin(S.cvpSp)) * 100;
    const bepU = contribU > 0 ? safeDiv(fin(S.cvpFc), contribU) : NaN;
    const bepRs = pvRatio > 0 ? safeDiv(fin(S.cvpFc), pvRatio / 100) : NaN;
    const totContrib = fin(S.cvpVol) * contribU;
    const cvpEbit = totContrib - fin(S.cvpFc);
    const actSales = fin(S.cvpVol) * fin(S.cvpSp);
    const mosPct = Number.isFinite(bepRs) ? safeDiv(actSales - bepRs, actSales) * 100 : NaN;
    const dol = cvpEbit !== 0 ? safeDiv(totContrib, cvpEbit) : NaN;
    const cvpEbt = cvpEbit - fin(S.cvpInt);
    const dfl = cvpEbt !== 0 ? safeDiv(cvpEbit, cvpEbt) : NaN;
    const dcl = (Number.isFinite(dol) && Number.isFinite(dfl)) ? dol * dfl : NaN;

    const eoq = (fin(S.eoqC) > 0 && fin(S.eoqA) >= 0 && fin(S.eoqO) >= 0) ? Math.sqrt((2 * fin(S.eoqA) * fin(S.eoqO)) / fin(S.eoqC)) : NaN;
    const mpv = fin(S.varAQ) * (fin(S.varSP) - fin(S.varAP));
    const muv = fin(S.varSP) * (fin(S.varSQ) - fin(S.varAQ));
    const mcv = mpv + muv;
    const lrv = fin(S.varAH) * (fin(S.varSR) - fin(S.varAR));
    const lev = fin(S.varSR) * (fin(S.varSH) - fin(S.varAH));
    const lcv = lrv + lev;

    // Module 6: Depr, Inv, TERP & EPS
    const life = Math.max(1, Math.round(fin(S.depLife)));
    const slmAnn = (fin(S.depCost) - fin(S.depSalvage)) / life;
    const depRows = [];
    let sOpen = fin(S.depCost), wOpen = fin(S.depCost), sTot = 0, wTot = 0;
    for (let y = 1; y <= 5; y++) {
      const sd = y <= life ? slmAnn : 0;
      const sClose = sOpen - sd;
      const wd = wOpen * (fin(S.depWdvRate) / 100);
      const wClose = wOpen - wd;
      sTot += sd; wTot += wd;
      depRows.push({ y, sOpen, sd, sClose, wOpen, wd, wClose });
      sOpen = sClose; wOpen = wClose;
    }
    const b1u = Math.max(0, fin(S.invB1U)), b2u = Math.max(0, fin(S.invB2U)), b3u = Math.max(0, fin(S.invB3U));
    const b1c = b1u * fin(S.invB1C), b2c = b2u * fin(S.invB2C), b3c = b3u * fin(S.invB3C);
    const invTotU = b1u + b2u + b3u, invTotC = b1c + b2c + b3c;
    const invWavgUnit = safeDiv(invTotC, invTotU);
    const sold = Math.min(invTotU, Math.max(0, fin(S.invSold)));
    const fifoCogs = Math.min(sold, b1u) * fin(S.invB1C)
      + Math.min(Math.max(sold - b1u, 0), b2u) * fin(S.invB2C)
      + Math.max(sold - b1u - b2u, 0) * fin(S.invB3C);
    const wavgCogs = sold * invWavgUnit;
    const invCloseU = invTotU - sold;
    const fifoClose = invTotC - fifoCogs;
    const wavgClose = invTotC - wavgCogs;

    const terp = safeDiv(fin(S.rtOldSh) * fin(S.rtCumP) + fin(S.rtNewSh) * fin(S.rtPrice), fin(S.rtOldSh) + fin(S.rtNewSh));
    const rightVal = fin(S.rtCumP) - terp;
    const basicEps = safeDiv(fin(S.epsPat), fin(S.epsBasicSh));
    const dilEpsRaw = safeDiv(fin(S.epsPat) + fin(S.epsIntSaved), fin(S.epsBasicSh) + fin(S.epsNewSh));
    const isAntiDilutive = dilEpsRaw > basicEps;
    const dilEps = isAntiDilutive ? basicEps : dilEpsRaw;

    // Module 7: Companies Act
    const cap1 = fin(S.r3Pusc) * (fin(S.r3AvgRate) / 100);
    const cap2Gross = 0.10 * (fin(S.r3Pusc) + fin(S.r3Fr));
    const cap2Net = Math.max(0, cap2Gross - fin(S.r3CurLoss));
    const cap4 = Math.max(0, fin(S.r3Fr) - 0.15 * fin(S.r3Pusc) - fin(S.r3CurLoss));
    const r3Max = Math.min(cap1, cap2Net, cap4);
    const r3Binding = r3Max === cap4 ? 'Bound by Rule 3(4): 15% Reserves Floor'
      : (r3Max === cap1 ? 'Bound by Rule 3(1): 3-Yr Avg Rate' : 'Bound by Rule 3(2)/(3): 1/10th Cap Net of Loss');
    const d0 = S.divDeclDate;
    const d5 = addDaysIso(d0, 5);
    const d30 = addDaysIso(d0, 30);
    const d37 = addDaysIso(d30, 7);
    const d127 = addDaysIso(d37, 90);
    const d7yr = addYearsIso(d37, 7);
    const q11Max = Math.max(0, fin(S.q11Profit) - fin(S.q11PastLoss) - fin(S.q11UnprovDepr));
    const csrAmt = 0.02 * fin(S.csrNP3);
    const s186Limit = Math.max(0.60 * fin(S.s186Base60), fin(S.s186Base100));
    const s197Cap = 0.11 * fin(S.s197NP);

    // Module 8: Economics & Macro
    const mpc = Math.min(0.99, Math.max(0.01, fin(S.mpc)));
    const mps = 1 - mpc;
    const kSpend = 1 / mps;
    const kTax = -mpc / mps;
    const kBal = kSpend + kTax;
    const mm = safeDiv(1 + fin(S.mmC), fin(S.mmC) + fin(S.mmR));
    const m3 = mm * fin(S.mmM0);
    const revDef = fin(S.budRevExp) - fin(S.budRevRec);
    const fisDef = (fin(S.budRevExp) + fin(S.budCapExp)) - (fin(S.budRevRec) + fin(S.budNdcr));
    const priDef = fisDef - fin(S.budIntPay);
    const dqPct = safeDiv(fin(S.elQ2) - fin(S.elQ1), (fin(S.elQ2) + fin(S.elQ1)) / 2);
    const dpPct = safeDiv(fin(S.elP2) - fin(S.elP1), (fin(S.elP2) + fin(S.elP1)) / 2);
    const arcEd = Math.abs(safeDiv(dqPct, dpPct));
    const arcTag = Math.abs(arcEd - 1) < 1e-6 ? 'Unitary' : (arcEd > 1 ? 'Elastic' : 'Inelastic');

    return {
      years: YEARS,
      stm: {
        rev, yoy, cogs, gp, gm, rnd, sga, da, ebit, ebitda, om,
        intExp, intInc, ebt, tax, pat, eps,
        cash, mktSec, ar, inv, ca, ppe, intang, totalAssets,
        ap, accrued, defRev, stDebt, cl, ltDebt, totalLiab,
        pusc, re, equity, tangBv, totalLE, bsCheck, bsCheckSum,
        wcChg, cfo, capex, cfi, netDebtChg, divPaid, cff, netCashChg, endCash, fcf
      },
      ratios,
      dupontCheckMax,
      dcf: {
        mktCap, totalDebt26, totalCash26, ev26, fy26Shares, ke, kd, waccPct, waccValid,
        dcfFcf, dcfSumFcf, tv, df, pvFcf, pvTv, dcfEv, dcfEq, intrinsic, upsidePct
      },
      capbud: { projNpv, projIrr, projPi, pvInflows },
      bond: { bPrice, modDur, futPrice, pvK, putPrice },
      cost: { prime, works, cop, cos, contribU, pvRatio, bepU, bepRs, totContrib, cvpEbit, actSales, mosPct, dol, cvpEbt, dfl, dcl, eoq, mpv, muv, mcv, lrv, lev, lcv },
      m6: { depRows, sTot, wTot, b1c, b2c, b3c, invTotU, invTotC, invWavgUnit, fifoCogs, wavgCogs, invCloseU, fifoClose, wavgClose, terp, rightVal, basicEps, dilEpsRaw, dilEps, isAntiDilutive },
      m7: { cap1, cap2Gross, cap2Net, cap4, r3Max, r3Binding, d0, d5, d30, d37, d127, d7yr, q11Max, csrAmt, s186Limit, s197Cap },
      m8: { mpc, mps, kSpend, kTax, kBal, mm, m3, revDef, fisDef, priDef, arcEd, arcTag }
    };
  }

  // --- Clean institutional inline SVG charts (no gradients, no flashy colors) ---
  function svgGroupedBars(title, labels, series, unit) {
    const W = 680, H = 220, L = 58, R = 16, T = 36, B = 32;
    const all = series.flatMap(s => s.vals.map(v => Number.isFinite(v) ? v : 0));
    const maxV = Math.max(1, ...all) * 1.12;
    const minV = Math.min(0, ...all);
    const span = Math.max(1, maxV - minV);
    const y = v => T + (maxV - v) / span * (H - T - B);
    const y0 = y(0);
    const gw = (W - L - R) / labels.length;
    const bw = Math.max(8, Math.min(26, (gw - 16) / series.length));

    let grid = '';
    for (let k = 0; k <= 4; k++) {
      const val = minV + (span * k / 4);
      const yy = y(val);
      grid += `<line x1="${L}" y1="${yy.toFixed(1)}" x2="${W - R}" y2="${yy.toFixed(1)}" stroke="#E2E8F0" stroke-width="1"/>`;
      grid += `<text x="${L - 6}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748B">${val.toFixed(Math.abs(val) < 10 ? 1 : 0)}</text>`;
    }
    let bars = '';
    labels.forEach((lbl, i) => {
      const cx = L + i * gw + gw / 2;
      const totalW = bw * series.length + (series.length - 1) * 3;
      series.forEach((s, si) => {
        const val = Number.isFinite(s.vals[i]) ? s.vals[i] : 0;
        const bx = cx - totalW / 2 + si * (bw + 3);
        const by = Math.min(y(val), y0);
        const bh = Math.max(1, Math.abs(y(val) - y0));
        bars += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${s.color}" rx="1"><title>${esc(lbl)} ${esc(s.name)}: ${val.toFixed(2)}</title></rect>`;
      });
      bars += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">${esc(lbl)}</text>`;
    });
    const leg = series.map((s, si) => {
      const lx = L + si * 118;
      return `<rect x="${lx}" y="12" width="10" height="10" fill="${s.color}" rx="1"/><text x="${lx + 14}" y="20.5" font-size="10.5" fill="#334155">${esc(s.name)}</text>`;
    }).join('');
    return `<svg class="ql-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
      ${leg}${grid}<line x1="${L}" y1="${y0.toFixed(1)}" x2="${W - R}" y2="${y0.toFixed(1)}" stroke="#94A3B8" stroke-width="1"/>${bars}
      <text x="${W - R}" y="20.5" text-anchor="end" font-size="10" fill="#64748B">${esc(unit)}</text>
    </svg>`;
  }

  function svgLineChart(title, labels, series, unit) {
    const W = 680, H = 200, L = 66, R = 18, T = 36, B = 30;
    const all = series.flatMap(s => s.vals.map(v => Number.isFinite(v) ? v : 0));
    const maxV = Math.max(1, ...all) * 1.12;
    const minV = 0;
    const x = i => L + (labels.length > 1 ? i * (W - L - R) / (labels.length - 1) : 0);
    const y = v => T + (maxV - v) / (maxV - minV) * (H - T - B);
    let grid = '';
    for (let k = 0; k <= 4; k++) {
      const val = minV + (maxV - minV) * k / 4;
      const yy = y(val);
      grid += `<line x1="${L}" y1="${yy.toFixed(1)}" x2="${W - R}" y2="${yy.toFixed(1)}" stroke="#E2E8F0" stroke-width="1"/>`;
      grid += `<text x="${L - 6}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748B">${Math.round(val).toLocaleString('en-US')}</text>`;
    }
    const paths = series.map(s => {
      const pts = s.vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      const dots = s.vals.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" fill="${s.color}"><title>${esc(labels[i])} ${esc(s.name)}: ${Math.round(v).toLocaleString('en-US')}</title></circle>`).join('');
      return `<polyline fill="none" stroke="${s.color}" stroke-width="2" ${s.dash ? 'stroke-dasharray="5 4"' : ''} points="${pts}"/>${dots}`;
    }).join('');
    const xLbls = labels.map((l, i) => `<text x="${x(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">${esc(l)}</text>`).join('');
    const leg = series.map((s, si) => `<line x1="${L + si * 135}" y1="16" x2="${L + si * 135 + 18}" y2="16" stroke="${s.color}" stroke-width="2.2" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/><text x="${L + si * 135 + 23}" y="19.5" font-size="10.5" fill="#334155">${esc(s.name)}</text>`).join('');
    return `<svg class="ql-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${leg}${grid}${paths}${xLbls}<text x="${W - R}" y="19.5" text-anchor="end" font-size="10" fill="#64748B">${esc(unit)}</text></svg>`;
  }

  // --- Input helper builders ---
  const inCell = (path, val, step, extra) =>
    `<input type="number" class="ql-in" data-ql-path="${path}" step="${step || 'any'}" value="${val}" ${extra || ''} aria-label="${esc(path)}" />`;
  const dateCell = (path, val) =>
    `<input type="date" class="ql-in ql-date" data-ql-path="${path}" value="${esc(val)}" aria-label="${esc(path)}" />`;
  const outSpan = (key, cls) => `<span class="ql-out ${cls || ''}" data-ql-out="${key}">—</span>`;

  function setByPath(obj, path, val) {
    const m = path.match(/^([a-zA-Z0-9]+)\[(\d+)\]$/);
    if (m) obj[m[1]][Number(m[2])] = val;
    else obj[path] = val;
  }

  // --- Module HTML Builders (shells rendered once per module switch; outputs updated live!) ---
  const MODS = [
    ['m1', '1. Dashboard & Summary'],
    ['m2', '2. 3-Statement Model'],
    ['m3', '3. 16 Ratios & DuPont'],
    ['m4', '4. DCF, WACC, Bonds'],
    ['m5', '5. Costing & Leverage'],
    ['m6', '6. Depr, Inv, TERP & EPS'],
    ['m7', '7. Companies Act'],
    ['m8', '8. Economics & Macro']
  ];

  function renderModShell(mod, S) {
    const yrHd = YEARS.map(y => `<th class="num">${y}</th>`).join('');
    if (mod === 'm1') {
      return `
        <div class="ql-kpis">
          <div class="ql-kpi"><div class="ql-kpi-lbl">FY26E Revenue</div><div class="ql-kpi-val">${outSpan('kpi_rev26')}</div><div class="ql-kpi-sub">3-Statement Top Line</div></div>
          <div class="ql-kpi"><div class="ql-kpi-lbl">Enterprise Value</div><div class="ql-kpi-val">${outSpan('kpi_ev26')}</div><div class="ql-kpi-sub">Mkt Cap + Debt &minus; Cash</div></div>
          <div class="ql-kpi"><div class="ql-kpi-lbl">DCF Intrinsic / Share</div><div class="ql-kpi-val">${outSpan('kpi_intr')}</div><div class="ql-kpi-sub">Live WACC Valuation</div></div>
          <div class="ql-kpi"><div class="ql-kpi-lbl">Rule 3 Max Dividend</div><div class="ql-kpi-val">${outSpan('kpi_r3')}</div><div class="ql-kpi-sub">ACT-06 Q10 Binding Cap</div></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">A. Apex Precision Ltd. — 5-Year Integrated Financial Summary (₹ Crore / %)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Key Metric</th>${yrHd}<th class="num">5Y Change</th><th>Source Module</th></tr></thead>
            <tbody>
              <tr><td>Revenue (Sales)</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan('s_rev_'+i)}</td>`).join('')}<td class="num">${outSpan('s_rev_chg')}</td><td class="ql-form">2. 3-Statement</td></tr>
              <tr><td>Operating Profit (EBIT)</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan('s_ebit_'+i)}</td>`).join('')}<td class="num">${outSpan('s_ebit_chg')}</td><td class="ql-form">2. 3-Statement</td></tr>
              <tr><td>Net Profit (PAT)</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan('s_pat_'+i)}</td>`).join('')}<td class="num">${outSpan('s_pat_chg')}</td><td class="ql-form">2. 3-Statement</td></tr>
              <tr><td>Free Cash Flow (FCF)</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan('s_fcf_'+i)}</td>`).join('')}<td class="num">${outSpan('s_fcf_chg')}</td><td class="ql-form">2. 3-Statement</td></tr>
              <tr><td>Return on Equity (ROE %)</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan('s_roe_'+i)}</td>`).join('')}<td class="num">${outSpan('s_roe_chg')}</td><td class="ql-form">3. Ratios &amp; DuPont</td></tr>
              <tr class="ql-check-row"><td><strong>Balance Sheet Check (Assets &minus; L&amp;E)</strong></td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan('bs_chk_'+i)}</td>`).join('')}<td class="num">${outSpan('bs_chk_sum')}</td><td class="ql-form">Must equal ₹0.00</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. 5-Year Trajectory: Revenue, EBIT, PAT &amp; FCF (₹ Crore)</div>
          <div id="qlChartM1" class="ql-chart-box"></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">C. Complete 8-Module Quantitative Syllabus Map</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>#</th><th>Module</th><th>SEBI Pillar</th><th>Live Calculators &amp; Checks</th></tr></thead>
            <tbody>
              <tr><td>1</td><td><button class="ql-link-btn" data-ql-go="m1">Dashboard &amp; 5-Yr Summary</button></td><td>Executive View</td><td>4 live KPI cards, 5-year summary &amp; trajectory chart.</td></tr>
              <tr><td>2</td><td><button class="ql-link-btn" data-ql-go="m2">3-Statement Model</button></td><td>Accountancy</td><td>5-yr IS, Order-of-Liquidity BS, Tangible BV &amp; AS 3 Indirect CF (Check = ₹0.00).</td></tr>
              <tr><td>3</td><td><button class="ql-link-btn" data-ql-go="m3">16 Ratios &amp; DuPont Proof</button></td><td>Accountancy</td><td>16 ratios + P/E, EV/EBITDA, P/B, CCC &amp; 3-Step DuPont identity check.</td></tr>
              <tr><td>4</td><td><button class="ql-link-btn" data-ql-go="m4">DCF, WACC, Bonds &amp; Derivatives</button></td><td>Finance</td><td>EV snapshot, CAPM/WACC, DCF value, NPV/IRR/PI, Bond Duration, Futures &amp; Put-Call Parity.</td></tr>
              <tr><td>5</td><td><button class="ql-link-btn" data-ql-go="m5">Cost Sheet, CVP, Leverage &amp; Variances</button></td><td>Costing &amp; Fin</td><td>Prime&rarr;Works&rarr;COP&rarr;COS, BEP/MoS, DOL/DFL/DCL, EOQ, Material &amp; Labor Variances.</td></tr>
              <tr><td>6</td><td><button class="ql-link-btn" data-ql-go="m6">Depr, Inv, TERP &amp; Diluted EPS</button></td><td>Accountancy</td><td>5-yr SLM vs WDV, FIFO vs WAVG, Rights TERP &amp; Ind AS 33 Basic/Diluted EPS.</td></tr>
              <tr><td>7</td><td><button class="ql-link-btn" data-ql-go="m7">Companies Act Calculators</button></td><td>Companies Act</td><td>Rule 3 Dividend (Q10), Live Sec 123–127 Date Clock, Q11 Loss Set-Off, CSR, Sec 186 &amp; 197.</td></tr>
              <tr><td>8</td><td><button class="ql-link-btn" data-ql-go="m8">Economics &amp; Macro</button></td><td>Economics</td><td>Keynesian/Tax/Balanced-Budget Multipliers, M0&rarr;M3, Fiscal Deficits &amp; Arc Elasticity.</td></tr>
            </tbody>
          </table></div>
        </div>`;
    }

    if (mod === 'm2') {
      const aRow = (lbl, key, step, note) =>
        `<tr><td>${lbl}</td>${[0,1,2,3,4].map(i=>`<td class="num">${inCell(`${key}[${i}]`, S[key][i], step)}</td>`).join('')}<td class="ql-form">${note}</td></tr>`;
      const oRow = (lbl, prefix, formula, cls) =>
        `<tr class="${cls || ''}"><td>${lbl}</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan(`${prefix}_${i}`)}</td>`).join('')}<td class="ql-form">${formula}</td></tr>`;
      return `
        <div class="ql-panel">
          <div class="ql-sec-hd">A. Operating Assumptions &amp; Working Capital Drivers (Edit Blue Inputs)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Driver / Assumption</th>${yrHd}<th>Formula / SEBI Note</th></tr></thead>
            <tbody>
              ${aRow('Revenue Growth Rate (%)', 'revGrowth', '0.5', 'YoY top-line growth (FY24A base = ₹1,000 Cr)')}
              ${aRow('COGS (% of Revenue)', 'cogsPct', '0.5', 'Gross Margin = 1 &minus; COGS%')}
              ${aRow('R&amp;D Expense (% of Revenue)', 'rndPct', '0.5', 'Engineering &amp; product R&amp;D')}
              ${aRow('SG&amp;A Expense (% of Revenue)', 'sgaPct', '0.5', 'Selling, general &amp; admin')}
              ${aRow('Depreciation (% Beg Net PP&amp;E)', 'deprPct', '0.5', 'Links IS, BS &amp; CF (non-cash)')}
              ${aRow('Interest Rate on Debt (%)', 'intRate', '0.25', 'Applied to Beginning Total Debt')}
              ${aRow('Yield on Cash &amp; Mkt Sec (%)', 'cashYield', '0.25', 'Treasury / FD yield on Beg Cash+MktSec')}
              ${aRow('Effective Tax Rate (%)', 'taxRate', '0.1', 'Sec 115BAA: 22% + 10% surch + 4% cess = 25.17%')}
              ${aRow('Dividend Payout Ratio (% PAT)', 'payoutPct', '1', 'Remainder retained in Reserves')}
              ${aRow('CapEx (% of Revenue)', 'capexPct', '0.5', 'PP&amp;E Investing Outflow')}
              ${aRow('Receivable Days — DSO', 'dso', '1', 'Revenue &times; DSO / 365')}
              ${aRow('Short-Term Debt (₹ Cr)', 'stDebt', '5', 'CP / working-capital borrowings &lt; 12m')}
              ${aRow('Long-Term Debt (₹ Cr)', 'ltDebt', '5', 'Term loans / NCDs')}
              ${aRow('Shares Outstanding (Cr)', 'shares', '0.5', 'FV = ₹10/sh &rarr; PUSC = Shares &times; 10')}
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. Income Statement (Ind AS Statement of Profit &amp; Loss, ₹ Crore)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Line Item</th>${yrHd}<th>Formula / Rule</th></tr></thead>
            <tbody>
              ${oRow('Revenue from Operations', 'is_rev', 'Prior Rev &times; (1 + Growth%)', 'ql-sub-row')}
              ${oRow('YoY Revenue Growth (%)', 'is_yoy', '(Rev_t / Rev_{t-1}) &minus; 1')}
              ${oRow('Less: COGS', 'is_cogs', 'Revenue &times; COGS%')}
              ${oRow('Gross Profit', 'is_gp', 'Revenue &minus; COGS', 'ql-sub-row')}
              ${oRow('Gross Margin (%)', 'is_gm', 'Gross Profit / Revenue')}
              ${oRow('Less: R&amp;D Expense', 'is_rnd', 'Revenue &times; R&amp;D%')}
              ${oRow('Less: SG&amp;A Expense', 'is_sga', 'Revenue &times; SG&amp;A%')}
              ${oRow('Less: Depreciation &amp; Amort. (D&amp;A)', 'is_da', 'Beg Net PP&amp;E &times; Depr%')}
              ${oRow('Operating Profit (EBIT)', 'is_ebit', 'GP &minus; R&amp;D &minus; SG&amp;A &minus; D&amp;A', 'ql-sub-row')}
              ${oRow('EBITDA (EBIT + D&amp;A)', 'is_ebitda', 'Cash operating proxy')}
              ${oRow('Operating Margin (%)', 'is_om', 'EBIT / Revenue')}
              ${oRow('Less: Interest Expense', 'is_intexp', 'Beg Total Debt &times; Int Rate')}
              ${oRow('Add: Interest Income', 'is_intinc', 'Beg (Cash + MktSec) &times; Yield')}
              ${oRow('Profit Before Tax (EBT)', 'is_ebt', 'EBIT &minus; Int Exp + Int Inc', 'ql-sub-row')}
              ${oRow('Less: Corporate Tax', 'is_tax', 'max(0, EBT &times; Tax Rate)')}
              ${oRow('Net Profit / PAT', 'is_pat', 'EBT &minus; Tax (flows to RE &amp; CFO)', 'ql-tot-row')}
              ${oRow('Basic EPS (₹/share)', 'is_eps', 'PAT / Shares (Ind AS 33)')}
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">C. Balance Sheet — Order of Liquidity (Assets = Liabilities + Equity, ₹ Crore)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Balance Sheet Item</th>${yrHd}<th>Formula / Rule</th></tr></thead>
            <tbody>
              ${oRow('Cash &amp; Cash Equivalents', 'bs_cash', 'FY25+ pulls live from CF Ending Cash')}
              ${oRow('Marketable Securities', 'bs_mkt', 'T-Bills / Liquid funds (Cash for EV)')}
              ${oRow('Accounts Receivable', 'bs_ar', 'Revenue &times; DSO / 365')}
              ${oRow('Inventories (Ind AS 2)', 'bs_inv', 'COGS &times; DIO / 365')}
              ${oRow('Total Current Assets', 'bs_ca', 'Cash + MktSec + AR + Inv', 'ql-sub-row')}
              ${oRow('Net PP&amp;E (Ind AS 16)', 'bs_ppe', 'Prior PP&amp;E + CapEx &minus; D&amp;A')}
              ${oRow('Goodwill &amp; Intangibles', 'bs_int', 'Excluded from Tangible BV')}
              ${oRow('TOTAL ASSETS', 'bs_ta', 'Current Assets + Net PP&amp;E + Intang.', 'ql-tot-row')}
              ${oRow('Accounts Payable', 'bs_ap', 'COGS &times; DPO / 365')}
              ${oRow('Accrued Expenses (4% Rev)', 'bs_accr', 'Incurred, unpaid expenses')}
              ${oRow('Deferred Revenue (3% Rev)', 'bs_def', 'Cash received before delivery')}
              ${oRow('Short-Term Debt / CP', 'bs_std', 'Borrowings due &lt; 12m')}
              ${oRow('Total Current Liabilities', 'bs_cl', 'AP + Accrued + DefRev + ST Debt', 'ql-sub-row')}
              ${oRow('Long-Term Debt', 'bs_ltd', 'Term loans / NCDs')}
              ${oRow('Total Liabilities', 'bs_tl', 'CL + LT Debt', 'ql-sub-row')}
              ${oRow('Paid-Up Share Capital', 'bs_pusc', 'Shares &times; ₹10 Face Value')}
              ${oRow('Reserves &amp; Surplus (RE)', 'bs_re', 'Prior RE + PAT &minus; Dividends')}
              ${oRow('Shareholders’ Equity (BV)', 'bs_eq', 'PUSC + Reserves', 'ql-sub-row')}
              ${oRow('Tangible Book Value', 'bs_tbv', 'Equity &minus; Intangibles')}
              ${oRow('TOTAL LIABILITIES &amp; EQUITY', 'bs_tle', 'Total Liab + Equity', 'ql-tot-row')}
              ${oRow('BALANCE SHEET CHECK', 'bs_chk', 'Assets &minus; (L&amp;E) — MUST BE ₹0.00', 'ql-check-row')}
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">D. AS 3 / Ind AS 7 Cash Flow Statement — Indirect Method (₹ Crore)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Cash Flow Item</th>${yrHd}<th>AS 3 / Ind AS 7 Rule</th></tr></thead>
            <tbody>
              ${oRow('Net Profit After Tax (PAT)', 'cf_pat', 'Indirect CFO starting point')}
              ${oRow('Add: Non-Cash D&amp;A', 'cf_da', 'Non-cash expense add-back')}
              ${oRow('Changes in Working Capital', 'cf_wc', '&uarr;CA = &minus;outflow; &uarr;CL = +inflow')}
              ${oRow('Cash Flow from Operations (CFO)', 'cf_cfo', 'PAT + D&amp;A + &Delta;WC', 'ql-sub-row')}
              ${oRow('Capital Expenditure (CapEx)', 'cf_capex', '&minus;Revenue &times; CapEx%')}
              ${oRow('Cash Flow from Investing (CFI)', 'cf_cfi', 'CapEx outflow', 'ql-sub-row')}
              ${oRow('Net Debt Issued / (Repaid)', 'cf_debt', '&Delta;ST Debt + &Delta;LT Debt')}
              ${oRow('Dividends Paid', 'cf_div', 'Financing under AS 3 / Ind AS 7')}
              ${oRow('Cash Flow from Financing (CFF)', 'cf_cff', 'Net Debt + Dividends', 'ql-sub-row')}
              ${oRow('Net Change in Cash', 'cf_chg', 'CFO + CFI + CFF')}
              ${oRow('Ending Cash Balance', 'cf_end', 'Links back to Balance Sheet Cash', 'ql-tot-row')}
              ${oRow('Free Cash Flow (FCF)', 'cf_fcf', 'CFO &minus; CapEx (feeds Module 4 DCF)', 'ql-tot-row')}
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">E. Extended Working Capital &amp; Par-Value Drivers (All Editable Blue Inputs)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Extended Driver</th>${yrHd}<th>Linked Balance Sheet Line</th></tr></thead>
            <tbody>
              ${aRow('Inventory Days — DIO (Days)', 'dio', '1', 'Drives Inventories = COGS &times; DIO / 365 (Ind AS 2)')}
              ${aRow('Payable Days — DPO (Days)', 'dpo', '1', 'Drives Accounts Payable = COGS &times; DPO / 365')}
              ${aRow('Accrued Expenses (% of Revenue)', 'accruedPct', '0.5', 'Drives Accrued Expenses &amp; Provisions')}
              ${aRow('Deferred Revenue (% of Revenue)', 'defRevPct', '0.5', 'Drives Deferred / Unearned Revenue')}
              ${aRow('Equity Face Value / Share (₹)', 'faceValue', '1', 'PUSC = Shares &times; Par (&Delta;Par offsets in Reserves, BS = ₹0)')}
            </tbody>
          </table></div>
        </div>`;
    }

    if (mod === 'm3') {
      const rRow = (lbl, key, formula, cls) =>
        `<tr class="${cls || ''}"><td>${lbl}</td>${[0,1,2,3,4].map(i=>`<td class="num">${outSpan(`${key}_${i}`)}</td>`).join('')}<td class="ql-form">${formula}</td></tr>`;
      return `
        <div class="ql-panel">
          <div class="ql-sec-hd">A. 16 Financial Ratios &amp; Valuation Multiples (Live from Module 2 &amp; Share Price in Module 4)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Ratio / Multiple</th>${yrHd}<th>Formula / Benchmark</th></tr></thead>
            <tbody>
              ${rRow('1. Current Ratio (x)', 'rt_cur', 'CA / CL (Ideal ~2.0x)')}
              ${rRow('2. Quick / Acid-Test Ratio (x)', 'rt_qk', '(CA &minus; Inv) / CL (&ge;1.0x)')}
              ${rRow('3. Cash Ratio (x)', 'rt_cr', '(Cash + MktSec) / CL')}
              ${rRow('4. Debt-to-Equity (x)', 'rt_de', 'Total Debt / Equity')}
              ${rRow('5. Interest Coverage (x)', 'rt_icr', 'EBIT / Interest Expense')}
              ${rRow('6. Proprietary Ratio (%)', 'rt_prop', 'Equity / Total Assets')}
              ${rRow('7. Inventory Turnover (x)', 'rt_invt', 'COGS / Inventory')}
              ${rRow('8. Receivables Turnover (x)', 'rt_art', 'Revenue / Accounts Receivable')}
              ${rRow('9. Payables Turnover (x)', 'rt_apt', 'COGS / Accounts Payable')}
              ${rRow('10. Cash Conversion Cycle (d)', 'rt_ccc', 'DIO + DSO &minus; DPO')}
              ${rRow('11. Gross Profit Margin (%)', 'rt_gm', 'Gross Profit / Revenue')}
              ${rRow('12. Operating Margin — EBIT (%)', 'rt_om', 'EBIT / Revenue')}
              ${rRow('13. Net Profit Margin (%)', 'rt_nm', 'PAT / Revenue')}
              ${rRow('14. Return on Assets — ROA (%)', 'rt_roa', 'PAT / Total Assets')}
              ${rRow('15. Return on Equity — ROE (%)', 'rt_roe', 'PAT / Equity', 'ql-sub-row')}
              ${rRow('16. ROCE (%)', 'rt_roce', 'EBIT / (Equity + LT Debt)')}
              ${rRow('Implied P/E Multiple (x)', 'rt_pe', 'Share Price (Mod 4) / Basic EPS')}
              ${rRow('Implied EV / EBITDA (x)', 'rt_ev', '(MktCap + Debt &minus; Cash) / EBITDA')}
              ${rRow('Price-to-Book — P/B (x)', 'rt_pb', 'Market Cap / Book Value')}
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. 3-Step DuPont ROE Decomposition (Classic SEBI Exam Identity)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>DuPont Component</th>${yrHd}<th>Algebraic Lever</th></tr></thead>
            <tbody>
              ${rRow('1. Net Profit Margin (PAT / Sales)', 'dp_nm', 'Profitability lever')}
              ${rRow('2. Asset Turnover (Sales / Assets)', 'dp_at', 'Operating efficiency lever')}
              ${rRow('3. Equity Multiplier (Assets / Equity)', 'dp_em', 'Financial leverage lever')}
              ${rRow('DuPont ROE = (1) &times; (2) &times; (3)', 'dp_roe', 'Product of all 3 levers', 'ql-sub-row')}
              ${rRow('Identity Check (DuPont &minus; Direct ROE)', 'dp_chk', 'MUST BE 0.0%', 'ql-check-row')}
            </tbody>
          </table></div>
        </div>`;
    }

    if (mod === 'm4') {
      return `
        <div class="ql-panel">
          <div class="ql-sec-hd">A. Shkreli Top-6 EV Snapshot, CAPM &amp; WACC Engine</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Parameter / Output</th><th class="num">Value</th><th>Formula / SEBI Rule</th></tr></thead>
            <tbody>
              <tr><td>Current Market Share Price (₹)</td><td class="num">${inCell('sharePrice', S.sharePrice, '1')}</td><td class="ql-form">Editable stock price (Shkreli Top-6 #1)</td></tr>
              <tr><td>Shares Outstanding — FY26E (Cr)</td><td class="num">${outSpan('d_sh')}</td><td class="ql-form">Linked from Module 2</td></tr>
              <tr><td>Market Capitalization (₹ Cr)</td><td class="num">${outSpan('d_mcap')}</td><td class="ql-form">Share Price &times; Shares</td></tr>
              <tr><td>Total Debt — FY26E (₹ Cr)</td><td class="num">${outSpan('d_debt')}</td><td class="ql-form">ST + LT Debt (Module 2)</td></tr>
              <tr><td>Cash &amp; Mkt Sec — FY26E (₹ Cr)</td><td class="num">${outSpan('d_cash')}</td><td class="ql-form">Cash + Marketable Sec (Module 2)</td></tr>
              <tr class="ql-sub-row"><td><strong>Enterprise Value — EV (₹ Cr)</strong></td><td class="num">${outSpan('d_ev')}</td><td class="ql-form">Mkt Cap + Debt &minus; Cash</td></tr>
              <tr><td>Risk-Free Rate — Rf (10Y G-Sec %)</td><td class="num">${inCell('rf', S.rf, '0.1')}</td><td class="ql-form">India 10Y G-Sec yield</td></tr>
              <tr><td>Equity Beta (&beta;)</td><td class="num">${inCell('beta', S.beta, '0.05')}</td><td class="ql-form">Systematic risk vs Nifty 50</td></tr>
              <tr><td>Equity Risk Premium — ERP (%)</td><td class="num">${inCell('erp', S.erp, '0.1')}</td><td class="ql-form">Rm &minus; Rf</td></tr>
              <tr><td>Cost of Equity — Ke (CAPM %)</td><td class="num">${outSpan('d_ke')}</td><td class="ql-form">Ke = Rf + &beta; &times; ERP</td></tr>
              <tr><td>After-Tax Cost of Debt — Kd (%)</td><td class="num">${outSpan('d_kd')}</td><td class="ql-form">Int Rate &times; (1 &minus; Tax Rate)</td></tr>
              <tr class="ql-tot-row"><td><strong>WACC (%)</strong></td><td class="num">${outSpan('d_wacc')}</td><td class="ql-form">We&middot;Ke + Wd&middot;Kd (Discount Rate)</td></tr>
              <tr><td>Terminal Growth Rate — g (%)</td><td class="num">${inCell('termG', S.termG, '0.1')}</td><td class="ql-form">Must be strictly &lt; WACC</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. DCF Valuation — Present Value of Free Cash Flows (₹ Crore)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>DCF Component</th><th class="num">Total</th><th class="num">Yr 1 (FY26E)</th><th class="num">Yr 2 (FY27E)</th><th class="num">Yr 3 (FY28E)</th><th class="num">Terminal</th><th>Formula</th></tr></thead>
            <tbody>
              <tr><td>Free Cash Flow (₹ Cr)</td><td class="num">${outSpan('d_fcf_sum')}</td><td class="num">${outSpan('d_fcf_0')}</td><td class="num">${outSpan('d_fcf_1')}</td><td class="num">${outSpan('d_fcf_2')}</td><td class="num">${outSpan('d_tv')}</td><td class="ql-form">TV = FCF3(1+g)/(WACC&minus;g)</td></tr>
              <tr><td>Discount Factor</td><td class="num">&mdash;</td><td class="num">${outSpan('d_df_0')}</td><td class="num">${outSpan('d_df_1')}</td><td class="num">${outSpan('d_df_2')}</td><td class="num">${outSpan('d_df_t')}</td><td class="ql-form">1 / (1 + WACC)^t</td></tr>
              <tr class="ql-sub-row"><td><strong>Present Value (₹ Cr)</strong></td><td class="num">${outSpan('d_dcfev')}</td><td class="num">${outSpan('d_pv_0')}</td><td class="num">${outSpan('d_pv_1')}</td><td class="num">${outSpan('d_pv_2')}</td><td class="num">${outSpan('d_pv_t')}</td><td class="ql-form">Sum = Implied EV</td></tr>
            </tbody>
          </table></div>
          <div class="ql-kpis" style="margin-top:10px;margin-bottom:0;">
            <div class="ql-kpi"><div class="ql-kpi-lbl">Implied Equity Value</div><div class="ql-kpi-val">${outSpan('d_eq')}</div><div class="ql-kpi-sub">DCF EV &minus; Debt + Cash</div></div>
            <div class="ql-kpi"><div class="ql-kpi-lbl">Intrinsic Value / Share</div><div class="ql-kpi-val">${outSpan('d_intr')}</div><div class="ql-kpi-sub">Implied Equity / Shares</div></div>
            <div class="ql-kpi"><div class="ql-kpi-lbl">Upside / (Downside)</div><div class="ql-kpi-val">${outSpan('d_up')}</div><div class="ql-kpi-sub">vs Market Price</div></div>
          </div>
          <div id="qlDcfWarn" class="ql-warn" style="display:none;">Terminal growth (g) must be strictly lower than WACC to compute Gordon Growth Terminal Value.</div>
          <div id="qlChartM4" class="ql-chart-box" style="margin-top:10px;"></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">C. Capital Budgeting Engine — NPV, IRR &amp; Profitability Index</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Project Cash Flows (₹ Cr)</th><th class="num">T0 (Outflow)</th><th class="num">Year 1</th><th class="num">Year 2</th><th class="num">Year 3</th><th class="num">Year 4</th><th class="num">Hurdle %</th></tr></thead>
            <tbody>
              <tr><td>Cash Flows / Rate</td>${[0,1,2,3,4].map(i=>`<td class="num">${inCell(`projCF[${i}]`, S.projCF[i], '1')}</td>`).join('')}<td class="num">${inCell('hurdle', S.hurdle, '0.5')}</td></tr>
            </tbody>
          </table></div>
          <div class="ql-kpis" style="margin-top:10px;margin-bottom:0;">
            <div class="ql-kpi"><div class="ql-kpi-lbl">NPV (Accept if &gt; 0)</div><div class="ql-kpi-val">${outSpan('cb_npv')}</div><div class="ql-kpi-sub">PV(Inflows) + T0</div></div>
            <div class="ql-kpi"><div class="ql-kpi-lbl">IRR (vs Hurdle)</div><div class="ql-kpi-val">${outSpan('cb_irr')}</div><div class="ql-kpi-sub">Rate where NPV = 0</div></div>
            <div class="ql-kpi"><div class="ql-kpi-lbl">Profitability Index (PI)</div><div class="ql-kpi-val">${outSpan('cb_pi')}</div><div class="ql-kpi-sub">PV(Inflows) / |T0|</div></div>
          </div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">D. Bond Pricing, Modified Duration &amp; Derivatives (Cost-of-Carry + Put-Call Parity)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Parameter / Output</th><th class="num">Value</th><th>SEBI Finance Formula</th></tr></thead>
            <tbody>
              <tr><td>Bond Face Value (₹)</td><td class="num">${inCell('bondPar', S.bondPar, '100')}</td><td class="ql-form">Standard par value</td></tr>
              <tr><td>Annual Coupon Rate (%)</td><td class="num">${inCell('bondCoupon', S.bondCoupon, '0.25')}</td><td class="ql-form">Fixed annual coupon</td></tr>
              <tr><td>Market YTM (%)</td><td class="num">${inCell('bondYtm', S.bondYtm, '0.25')}</td><td class="ql-form">YTM &gt; Coupon &rarr; Discount bond</td></tr>
              <tr><td>Years to Maturity (n)</td><td class="num">${inCell('bondN', S.bondN, '1')}</td><td class="ql-form">Remaining years</td></tr>
              <tr class="ql-tot-row"><td><strong>Fair Bond Price (₹)</strong></td><td class="num">${outSpan('bn_pv')}</td><td class="ql-form">PV(YTM, n, Coupon, Par)</td></tr>
              <tr><td>Approx. Modified Duration (Yrs)</td><td class="num">${outSpan('bn_dur')}</td><td class="ql-form">(P&minus; &minus; P+) / (2 &times; P &times; 0.01)</td></tr>
              <tr><td>Spot Price S0 (₹)</td><td class="num">${inCell('spotS0', S.spotS0, '50')}</td><td class="ql-form">Underlying spot price</td></tr>
              <tr><td>Strike Price K (₹)</td><td class="num">${inCell('strikeK', S.strikeK, '50')}</td><td class="ql-form">European option strike</td></tr>
              <tr><td>Risk-Free Rate r (%)</td><td class="num">${inCell('derivR', S.derivR, '0.25')}</td><td class="ql-form">Continuous compounding rate</td></tr>
              <tr><td>Time to Expiry T (Years)</td><td class="num">${inCell('derivT', S.derivT, '0.05')}</td><td class="ql-form">0.5 = 6 months</td></tr>
              <tr class="ql-sub-row"><td><strong>Futures Fair Price F</strong></td><td class="num">${outSpan('dv_fut')}</td><td class="ql-form">F = S0 &middot; e^(rT)</td></tr>
              <tr><td>Observed Call Premium C (₹)</td><td class="num">${inCell('callC', S.callC, '1')}</td><td class="ql-form">European Call option price</td></tr>
              <tr class="ql-tot-row"><td><strong>Implied Put Price P (₹)</strong></td><td class="num">${outSpan('dv_put')}</td><td class="ql-form">P = C + K&middot;e^(&minus;rT) &minus; S0</td></tr>
            </tbody>
          </table></div>
        </div>`;
    }

    if (mod === 'm5') {
      return `
        <div class="ql-panel">
          <div class="ql-sec-hd">A. Full Manufacturing Cost Sheet (CST-01: Prime &rarr; Works &rarr; COP &rarr; Cost of Sales)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Cost Sheet Component</th><th class="num">Amount (₹)</th><th>SEBI Hierarchy</th></tr></thead>
            <tbody>
              <tr><td>Direct Materials Consumed</td><td class="num">${inCell('csMat', S.csMat, '1000')}</td><td class="ql-form">Op RM + Purchases &minus; Cl RM</td></tr>
              <tr><td>Direct Labor (Productive Wages)</td><td class="num">${inCell('csLab', S.csLab, '1000')}</td><td class="ql-form">Direct factory wages</td></tr>
              <tr><td>Direct Expenses</td><td class="num">${inCell('csDexp', S.csDexp, '1000')}</td><td class="ql-form">Royalties / job charges</td></tr>
              <tr class="ql-sub-row"><td><strong>PRIME COST</strong></td><td class="num">${outSpan('cs_prime')}</td><td class="ql-form">DM + DL + Direct Exp</td></tr>
              <tr><td>Add: Factory / Works Overheads</td><td class="num">${inCell('csFoh', S.csFoh, '1000')}</td><td class="ql-form">Indirect factory costs</td></tr>
              <tr class="ql-sub-row"><td><strong>WORKS / FACTORY COST</strong></td><td class="num">${outSpan('cs_works')}</td><td class="ql-form">Prime + Factory OH</td></tr>
              <tr><td>Add: Office &amp; Admin Overheads</td><td class="num">${inCell('csAoh', S.csAoh, '1000')}</td><td class="ql-form">Production admin OH</td></tr>
              <tr class="ql-sub-row"><td><strong>COST OF PRODUCTION (COP)</strong></td><td class="num">${outSpan('cs_cop')}</td><td class="ql-form">Works Cost + Admin OH</td></tr>
              <tr><td>Add: Selling &amp; Distribution OH</td><td class="num">${inCell('csSdoh', S.csSdoh, '1000')}</td><td class="ql-form">Ads, freight, commission</td></tr>
              <tr class="ql-tot-row"><td><strong>COST OF SALES (Total Cost)</strong></td><td class="num">${outSpan('cs_cos')}</td><td class="ql-form">COP + S&amp;D OH</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. CVP / Break-Even / Margin of Safety &amp; Leverage (DOL, DFL, DCL)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>CVP / Leverage Item</th><th class="num">Value</th><th>Formula / Rule</th></tr></thead>
            <tbody>
              <tr><td>Selling Price / Unit (₹)</td><td class="num">${inCell('cvpSp', S.cvpSp, '10')}</td><td class="ql-form">S</td></tr>
              <tr><td>Variable Cost / Unit (₹)</td><td class="num">${inCell('cvpVc', S.cvpVc, '10')}</td><td class="ql-form">V</td></tr>
              <tr><td>Total Fixed Operating Cost (₹)</td><td class="num">${inCell('cvpFc', S.cvpFc, '5000')}</td><td class="ql-form">FC</td></tr>
              <tr><td>Annual Interest Expense (₹)</td><td class="num">${inCell('cvpInt', S.cvpInt, '5000')}</td><td class="ql-form">Fixed financial charge</td></tr>
              <tr><td>Actual Sales Volume (Units)</td><td class="num">${inCell('cvpVol', S.cvpVol, '100')}</td><td class="ql-form">Output &amp; sales units</td></tr>
              <tr><td>Contribution / Unit (₹)</td><td class="num">${outSpan('cv_cu')}</td><td class="ql-form">S &minus; V</td></tr>
              <tr><td>P/V Ratio (%)</td><td class="num">${outSpan('cv_pv')}</td><td class="ql-form">(S &minus; V) / S</td></tr>
              <tr class="ql-tot-row"><td><strong>Break-Even Point (Units)</strong></td><td class="num">${outSpan('cv_bepu')}</td><td class="ql-form">FC / (S &minus; V)</td></tr>
              <tr class="ql-tot-row"><td><strong>Break-Even Point (₹ Sales)</strong></td><td class="num">${outSpan('cv_bepr')}</td><td class="ql-form">FC / P/V Ratio</td></tr>
              <tr><td>Total Contribution (₹)</td><td class="num">${outSpan('cv_tc')}</td><td class="ql-form">Units &times; (S &minus; V)</td></tr>
              <tr><td>Operating Profit — EBIT (₹)</td><td class="num">${outSpan('cv_ebit')}</td><td class="ql-form">Contribution &minus; FC</td></tr>
              <tr><td>Margin of Safety (%)</td><td class="num">${outSpan('cv_mos')}</td><td class="ql-form">(Sales &minus; BEP) / Sales</td></tr>
              <tr><td>DOL (Operating Leverage)</td><td class="num">${outSpan('cv_dol')}</td><td class="ql-form">Contrib / EBIT (= 1 / MoS%)</td></tr>
              <tr><td>DFL (Financial Leverage)</td><td class="num">${outSpan('cv_dfl')}</td><td class="ql-form">EBIT / (EBIT &minus; Interest)</td></tr>
              <tr class="ql-tot-row"><td><strong>DCL (Combined Leverage)</strong></td><td class="num">${outSpan('cv_dcl')}</td><td class="ql-form">DOL &times; DFL (%&Delta;EPS / %&Delta;Sales)</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">C. EOQ &amp; Standard Costing Variances (Material + Labor)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Parameter / Variance</th><th class="num">Value</th><th>Status</th><th>SEBI Formula</th></tr></thead>
            <tbody>
              <tr><td>EOQ Annual Demand A (Units)</td><td class="num">${inCell('eoqA', S.eoqA, '500')}</td><td>Input</td><td class="ql-form">Annual consumption</td></tr>
              <tr><td>EOQ Ordering Cost O (₹/order)</td><td class="num">${inCell('eoqO', S.eoqO, '10')}</td><td>Input</td><td class="ql-form">Per purchase order</td></tr>
              <tr><td>EOQ Carrying Cost C (₹/u/yr)</td><td class="num">${inCell('eoqC', S.eoqC, '1')}</td><td>Input</td><td class="ql-form">Annual holding cost</td></tr>
              <tr class="ql-tot-row"><td><strong>EOQ (Units)</strong></td><td class="num">${outSpan('eo_q')}</td><td>Optimal</td><td class="ql-form">&radic;(2AO / C)</td></tr>
              <tr><td>Mat Std Qty SQ (kg) / Std Price SP (₹)</td><td class="num">${inCell('varSQ', S.varSQ, '10')} ${inCell('varSP', S.varSP, '1')}</td><td>Input</td><td class="ql-form">SQ &amp; SP</td></tr>
              <tr><td>Mat Act Qty AQ (kg) / Act Price AP (₹)</td><td class="num">${inCell('varAQ', S.varAQ, '10')} ${inCell('varAP', S.varAP, '1')}</td><td>Input</td><td class="ql-form">AQ &amp; AP</td></tr>
              <tr><td>Material Price Variance (MPV)</td><td class="num">${outSpan('vr_mpv')}</td><td>${outSpan('vr_mpv_b')}</td><td class="ql-form">AQ &times; (SP &minus; AP)</td></tr>
              <tr><td>Material Usage Variance (MUV)</td><td class="num">${outSpan('vr_muv')}</td><td>${outSpan('vr_muv_b')}</td><td class="ql-form">SP &times; (SQ &minus; AQ)</td></tr>
              <tr class="ql-tot-row"><td><strong>Material Cost Variance (MCV)</strong></td><td class="num">${outSpan('vr_mcv')}</td><td>${outSpan('vr_mcv_b')}</td><td class="ql-form">MPV + MUV</td></tr>
              <tr><td>Lab Std Hrs SH / Std Rate SR (₹)</td><td class="num">${inCell('varSH', S.varSH, '10')} ${inCell('varSR', S.varSR, '1')}</td><td>Input</td><td class="ql-form">SH &amp; SR</td></tr>
              <tr><td>Lab Act Hrs AH / Act Rate AR (₹)</td><td class="num">${inCell('varAH', S.varAH, '10')} ${inCell('varAR', S.varAR, '1')}</td><td>Input</td><td class="ql-form">AH &amp; AR</td></tr>
              <tr><td>Labor Rate Variance (LRV)</td><td class="num">${outSpan('vr_lrv')}</td><td>${outSpan('vr_lrv_b')}</td><td class="ql-form">AH &times; (SR &minus; AR)</td></tr>
              <tr><td>Labor Efficiency Variance (LEV)</td><td class="num">${outSpan('vr_lev')}</td><td>${outSpan('vr_lev_b')}</td><td class="ql-form">SR &times; (SH &minus; AH)</td></tr>
              <tr class="ql-tot-row"><td><strong>Labor Cost Variance (LCV)</strong></td><td class="num">${outSpan('vr_lcv')}</td><td>${outSpan('vr_lcv_b')}</td><td class="ql-form">LRV + LEV</td></tr>
            </tbody>
          </table></div>
        </div>`;
    }

    if (mod === 'm6') {
      return `
        <div class="ql-panel">
          <div class="ql-sec-hd">A. 5-Year Depreciation Schedule: SLM vs WDV (Ind AS 16 / AS 10)</div>
          <div class="ql-inline-inputs">
            <label>Cost (₹) ${inCell('depCost', S.depCost, '10000')}</label>
            <label>Salvage (₹) ${inCell('depSalvage', S.depSalvage, '10000')}</label>
            <label>Life (Yrs) ${inCell('depLife', S.depLife, '1')}</label>
            <label>WDV Rate (%) ${inCell('depWdvRate', S.depWdvRate, '1')}</label>
          </div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Year</th><th class="num">SLM Open</th><th class="num">SLM Depr</th><th class="num">SLM Close</th><th class="num">WDV Open</th><th class="num">WDV Depr</th><th class="num">WDV Close</th></tr></thead>
            <tbody>
              ${[0,1,2,3,4].map(i => `<tr><td>Year ${i+1}</td><td class="num">${outSpan('dp_so_'+i)}</td><td class="num">${outSpan('dp_sd_'+i)}</td><td class="num">${outSpan('dp_sc_'+i)}</td><td class="num">${outSpan('dp_wo_'+i)}</td><td class="num">${outSpan('dp_wd_'+i)}</td><td class="num">${outSpan('dp_wc_'+i)}</td></tr>`).join('')}
              <tr class="ql-sub-row"><td><strong>5-Yr Total Depr</strong></td><td class="num"></td><td class="num">${outSpan('dp_stot')}</td><td class="num"></td><td class="num"></td><td class="num">${outSpan('dp_wtot')}</td><td class="num"></td></tr>
            </tbody>
          </table></div>
          <div id="qlChartM6" class="ql-chart-box" style="margin-top:10px;"></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. Inventory Valuation: FIFO vs Weighted Average (Ind AS 2 — LIFO Prohibited)</div>
          <div class="ql-inline-inputs" style="margin-bottom:8px;">
            <label>Units Sold ${inCell('invSold', S.invSold, '10')}</label>
          </div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Purchase Batch</th><th class="num">Units</th><th class="num">Cost / Unit (₹)</th><th class="num">Batch Cost (₹)</th><th class="num">FIFO COGS</th><th class="num">W.Avg COGS</th></tr></thead>
            <tbody>
              <tr><td>Batch 1 (Opening)</td><td class="num">${inCell('invB1U', S.invB1U, '10')}</td><td class="num">${inCell('invB1C', S.invB1C, '1')}</td><td class="num">${outSpan('iv_b1')}</td><td class="num" rowspan="3" style="vertical-align:middle;font-weight:700;">${outSpan('iv_fcogs')}</td><td class="num" rowspan="3" style="vertical-align:middle;font-weight:700;">${outSpan('iv_wcogs')}</td></tr>
              <tr><td>Batch 2 (Purchase 1)</td><td class="num">${inCell('invB2U', S.invB2U, '10')}</td><td class="num">${inCell('invB2C', S.invB2C, '1')}</td><td class="num">${outSpan('iv_b2')}</td></tr>
              <tr><td>Batch 3 (Purchase 2)</td><td class="num">${inCell('invB3U', S.invB3U, '10')}</td><td class="num">${inCell('invB3C', S.invB3C, '1')}</td><td class="num">${outSpan('iv_b3')}</td></tr>
              <tr class="ql-sub-row"><td><strong>Total Avail. / Closing Stock</strong></td><td class="num">${outSpan('iv_tu')}</td><td class="num">${outSpan('iv_wa')}</td><td class="num">${outSpan('iv_tc')}</td><td class="num">${outSpan('iv_fcl')}</td><td class="num">${outSpan('iv_wcl')}</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">C. Rights Issue TERP &amp; Basic vs Diluted EPS (Ind AS 33)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Corporate Action / EPS Item</th><th class="num">Value</th><th>Formula / SEBI Rule</th></tr></thead>
            <tbody>
              <tr><td>Existing Shares (e.g. 4)</td><td class="num">${inCell('rtOldSh', S.rtOldSh, '1')}</td><td class="ql-form">Shares held before issue</td></tr>
              <tr><td>Cum-Rights Market Price (₹)</td><td class="num">${inCell('rtCumP', S.rtCumP, '5')}</td><td class="ql-form">Current market price</td></tr>
              <tr><td>New Rights Shares Offered (e.g. 1)</td><td class="num">${inCell('rtNewSh', S.rtNewSh, '1')}</td><td class="ql-form">Ratio New : Existing</td></tr>
              <tr><td>Rights Issue Price (₹)</td><td class="num">${inCell('rtPrice', S.rtPrice, '5')}</td><td class="ql-form">Discounted subscription price</td></tr>
              <tr class="ql-tot-row"><td><strong>TERP (₹/share)</strong></td><td class="num">${outSpan('rt_terp')}</td><td class="ql-form">(Old&times;Cum + New&times;Right) / (Old+New)</td></tr>
              <tr><td>Value of One Right (₹)</td><td class="num">${outSpan('rt_val')}</td><td class="ql-form">Cum-Rights Price &minus; TERP</td></tr>
              <tr><td>Net Profit for Equity (₹ Cr)</td><td class="num">${inCell('epsPat', S.epsPat, '1')}</td><td class="ql-form">PAT &minus; Preference Dividend</td></tr>
              <tr><td>Weighted Avg Basic Shares (Cr)</td><td class="num">${inCell('epsBasicSh', S.epsBasicSh, '0.5')}</td><td class="ql-form">Basic EPS denominator</td></tr>
              <tr><td>Convertible After-Tax Int. Saved (₹ Cr)</td><td class="num">${inCell('epsIntSaved', S.epsIntSaved, '0.5')}</td><td class="ql-form">Interest &times; (1 &minus; Tax) added back</td></tr>
              <tr><td>Incremental Dilutive Shares (Cr)</td><td class="num">${inCell('epsNewSh', S.epsNewSh, '0.5')}</td><td class="ql-form">Shares issued on conversion</td></tr>
              <tr class="ql-sub-row"><td><strong>Basic EPS (₹/share)</strong></td><td class="num">${outSpan('ep_basic')}</td><td class="ql-form">PAT / Basic Shares</td></tr>
              <tr class="ql-tot-row"><td><strong>Diluted EPS (₹/share)</strong></td><td class="num">${outSpan('ep_dil')}</td><td class="ql-form">Anti-dilutive shares excluded ${outSpan('ep_note')}</td></tr>
            </tbody>
          </table></div>
        </div>`;
    }

    if (mod === 'm7') {
      return `
        <div class="ql-panel">
          <div class="ql-sec-hd">A. Sec 123 — Rule 3 Dividend Out of Reserves (Pre-loaded: ACT-06 Q10)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Rule 3 Parameter / Ceiling</th><th class="num">Value</th><th>Rule / Sec</th><th>Statutory Logic</th></tr></thead>
            <tbody>
              <tr><td>Paid-Up Share Capital (PUSC, ₹ Cr)</td><td class="num">${inCell('r3Pusc', S.r3Pusc, '1')}</td><td>Input</td><td class="ql-form">Q10 = ₹100 Cr</td></tr>
              <tr><td>Free Reserves Available (₹ Cr)</td><td class="num">${inCell('r3Fr', S.r3Fr, '1')}</td><td>Input</td><td class="ql-form">Q10 = ₹22 Cr</td></tr>
              <tr><td>3-Year Avg Dividend Rate (%)</td><td class="num">${inCell('r3AvgRate', S.r3AvgRate, '0.5')}</td><td>Input</td><td class="ql-form">Q10 = 10.0%</td></tr>
              <tr><td>Current-Year Loss to Set Off (₹ Cr)</td><td class="num">${inCell('r3CurLoss', S.r3CurLoss, '1')}</td><td>Input</td><td class="ql-form">Rule 3(3): loss offset first</td></tr>
              <tr><td>Cap 1: Max by 3-Yr Avg Rate</td><td class="num">${outSpan('r3_c1')}</td><td>Rule 3(1)</td><td class="ql-form">PUSC &times; Avg Rate</td></tr>
              <tr><td>Cap 2: 10% Withdrawal (Gross)</td><td class="num">${outSpan('r3_c2g')}</td><td>Rule 3(2)</td><td class="ql-form">1/10 &times; (PUSC + Free Reserves)</td></tr>
              <tr><td>Cap 2: Net of Current-Year Loss</td><td class="num">${outSpan('r3_c2n')}</td><td>Rule 3(3)</td><td class="ql-form">max(0, Cap 2 &minus; CY Loss)</td></tr>
              <tr><td>Cap 4: Remaining Reserves Floor Net of Loss</td><td class="num">${outSpan('r3_c4')}</td><td>Rule 3(4)</td><td class="ql-form">max(0, FR &minus; 15%&times;PUSC &minus; CY Loss)</td></tr>
              <tr class="ql-tot-row"><td><strong>MAX ALLOWED DIVIDEND</strong></td><td class="num">${outSpan('r3_max')}</td><td>Binding Min</td><td class="ql-form"><span class="ql-badge ok" data-ql-out="r3_bind">—</span></td></tr>
            </tbody>
          </table></div>
          <div id="qlChartM7" class="ql-chart-box" style="margin-top:10px;"></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">B. Live Sec 123–127 Dividend Compliance Date Clock</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Statutory Milestone</th><th>Exact Date</th><th>Window</th><th>Section</th><th>Penalty for Breach</th></tr></thead>
            <tbody>
              <tr><td>Declaration Date (AGM / Board)</td><td>${dateCell('divDeclDate', S.divDeclDate)}</td><td>Day 0</td><td>Sec 123</td><td class="ql-form">Pre-loaded: 01-Sep-2026</td></tr>
              <tr><td>Separate Scheduled Bank A/c</td><td>${outSpan('dc_5')}</td><td>+5 Days</td><td>Sec 123(4)</td><td class="ql-form">Deposit within 5 days of declaration</td></tr>
              <tr><td>Final Payment Deadline</td><td>${outSpan('dc_30')}</td><td>+30 Days</td><td>Sec 127</td><td class="ql-form">18% p.a. simple int. + up to 2 yrs jail + ₹1,000/day</td></tr>
              <tr class="ql-sub-row"><td><strong>Unpaid Dividend A/c Transfer</strong></td><td>${outSpan('dc_37')}</td><td>+37 Days</td><td>Sec 124(1)</td><td class="ql-form">12% p.a. interest for members’ benefit (Sec 124(3))</td></tr>
              <tr><td>Website Statement Upload</td><td>${outSpan('dc_127')}</td><td>+127 Days</td><td>Sec 124(2)</td><td class="ql-form">Within 90 days of transfer to Unpaid Dividend A/c</td></tr>
              <tr><td>IEPF Transfer (Money &amp; Shares)</td><td>${outSpan('dc_7y')}</td><td>+7 Years</td><td>Sec 124(5)-(6)</td><td class="ql-form">7 consecutive yrs unclaimed &rarr; IEPF (still claimable)</td></tr>
            </tbody>
          </table></div>
        </div>
        <div class="ql-panel">
          <div class="ql-sec-hd">C. Q11 Loss Set-Off, Sec 135 CSR, Sec 186 &amp; Sec 197 Caps (₹ Crore)</div>
          <div class="ql-tbl-wrap"><table class="ql-tbl">
            <thead><tr><th>Statutory Test</th><th class="num">Input / Result</th><th>Section</th><th>Rule / Threshold</th></tr></thead>
            <tbody>
              <tr><td>Q11: Current-Year Profit After Depr (₹ Cr)</td><td class="num">${inCell('q11Profit', S.q11Profit, '1')}</td><td>Input</td><td class="ql-form">Current-year profit before past loss/depr set-off</td></tr>
              <tr><td>Q11: Carried-Forward Previous Losses (₹ Cr)</td><td class="num">${inCell('q11PastLoss', S.q11PastLoss, '1')}</td><td>Input</td><td class="ql-form">Accumulated past losses to be set off first</td></tr>
              <tr><td>Q11: Unprovided Earlier-Year Depr (₹ Cr)</td><td class="num">${inCell('q11UnprovDepr', S.q11UnprovDepr, '1')}</td><td>Input</td><td class="ql-form">Past unprovided depreciation to be set off first</td></tr>
              <tr class="ql-tot-row"><td><strong>Q11: Max Profit Available for Dividend</strong></td><td class="num">${outSpan('ca_q11')}</td><td>Sec 123(1)</td><td class="ql-form">max(0, Profit &minus; Past Loss &minus; Unprov. Depr)</td></tr>
              <tr><td>Sec 135: 3-Yr Avg Net Profit (₹ Cr)</td><td class="num">${inCell('csrNP3', S.csrNP3, '5')}</td><td>Input</td><td class="ql-form">NW &ge; ₹500Cr OR TO &ge; ₹1,000Cr OR NP &ge; ₹5Cr</td></tr>
              <tr class="ql-tot-row"><td><strong>Mandatory Annual CSR (2%)</strong></td><td class="num">${outSpan('ca_csr')}</td><td>Sec 135(5)</td><td class="ql-form">Ongoing &rarr; 30d Unspent A/c; other &rarr; 6m Sch VII</td></tr>
              <tr><td>Sec 186: 60% Base (PUSC+FR+SP)</td><td class="num">${inCell('s186Base60', S.s186Base60, '10')}</td><td>Input</td><td class="ql-form">100% Base (FR+SP): ${inCell('s186Base100', S.s186Base100, '10', 'style="width:76px"')}</td></tr>
              <tr class="ql-tot-row"><td><strong>Sec 186 Board Limit (Higher)</strong></td><td class="num">${outSpan('ca_186')}</td><td>Sec 186(2)</td><td class="ql-form">max(60% Base, 100% Base); above needs Prior SR</td></tr>
              <tr><td>Sec 197: Sec 198 Net Profit (₹ Cr)</td><td class="num">${inCell('s197NP', S.s197NP, '5')}</td><td>Input</td><td class="ql-form">Public co. remuneration ceiling base</td></tr>
              <tr class="ql-tot-row"><td><strong>Sec 197 Overall Cap (11%)</strong></td><td class="num">${outSpan('ca_197')}</td><td>Sec 197(1)</td><td class="ql-form">1 MD=5%; &gt;1 MD=10%; Non-Exec=1% (3% if no MD)</td></tr>
            </tbody>
          </table></div>
        </div>`;
    }

    // mod === 'm8'
    return `
      <div class="ql-panel">
        <div class="ql-sec-hd">A. Keynesian Multipliers &amp; Money Multiplier (M0 &rarr; M3)</div>
        <div class="ql-tbl-wrap"><table class="ql-tbl">
          <thead><tr><th>Macro Parameter / Output</th><th class="num">Value</th><th>Formula / SEBI Economics Rule</th></tr></thead>
          <tbody>
            <tr><td>Marginal Propensity to Consume (MPC)</td><td class="num">${inCell('mpc', S.mpc, '0.05', 'min="0.01" max="0.99"')}</td><td class="ql-form">0 &lt; MPC &lt; 1</td></tr>
            <tr><td>Marginal Propensity to Save (MPS)</td><td class="num">${outSpan('ec_mps')}</td><td class="ql-form">1 &minus; MPC</td></tr>
            <tr class="ql-tot-row"><td><strong>Spending / Investment Multiplier (k)</strong></td><td class="num">${outSpan('ec_k')}</td><td class="ql-form">1 / MPS</td></tr>
            <tr><td>Lump-Sum Tax Multiplier</td><td class="num">${outSpan('ec_ktax')}</td><td class="ql-form">&minus;MPC / MPS</td></tr>
            <tr class="ql-sub-row"><td><strong>Balanced Budget Multiplier</strong></td><td class="num">${outSpan('ec_kbal')}</td><td class="ql-form">k + Tax Mult = 1.00x</td></tr>
            <tr><td>Currency-to-Deposit Ratio (c)</td><td class="num">${inCell('mmC', S.mmC, '0.01')}</td><td class="ql-form">Public cash preference</td></tr>
            <tr><td>Reserve-to-Deposit Ratio (r, incl. CRR)</td><td class="num">${inCell('mmR', S.mmR, '0.01')}</td><td class="ql-form">Reserves with RBI per ₹1 deposit</td></tr>
            <tr class="ql-tot-row"><td><strong>Money Multiplier (m)</strong></td><td class="num">${outSpan('ec_mm')}</td><td class="ql-form">(1 + c) / (c + r)</td></tr>
            <tr><td>Reserve Money / M0 (₹ Lakh Cr)</td><td class="num">${inCell('mmM0', S.mmM0, '1')}</td><td class="ql-form">High-powered monetary base</td></tr>
            <tr class="ql-sub-row"><td><strong>Broad Money M3 (₹ Lakh Cr)</strong></td><td class="num">${outSpan('ec_m3')}</td><td class="ql-form">m &times; M0</td></tr>
          </tbody>
        </table></div>
      </div>
      <div class="ql-panel">
        <div class="ql-sec-hd">B. Union Budget Fiscal Deficits (₹ Lakh Cr) &amp; Arc Price Elasticity</div>
        <div class="ql-tbl-wrap"><table class="ql-tbl">
          <thead><tr><th>Budget / Elasticity Item</th><th class="num">Value</th><th>Status / Formula</th></tr></thead>
          <tbody>
            <tr><td>Revenue Receipts (Tax + Non-Tax)</td><td class="num">${inCell('budRevRec', S.budRevRec, '0.5')}</td><td class="ql-form">Central govt revenue receipts</td></tr>
            <tr><td>Non-Debt Capital Receipts</td><td class="num">${inCell('budNdcr', S.budNdcr, '0.1')}</td><td class="ql-form">Disinvestment, recoveries (no borrowing)</td></tr>
            <tr><td>Revenue Expenditure</td><td class="num">${inCell('budRevExp', S.budRevExp, '0.5')}</td><td class="ql-form">Salaries, subsidies, interest</td></tr>
            <tr><td>Capital Expenditure (Infra / Assets)</td><td class="num">${inCell('budCapExp', S.budCapExp, '0.5')}</td><td class="ql-form">Asset-creating outlay</td></tr>
            <tr><td>Interest Payments (inside Rev Exp)</td><td class="num">${inCell('budIntPay', S.budIntPay, '0.5')}</td><td class="ql-form">Past debt servicing</td></tr>
            <tr><td>Revenue Deficit (RD)</td><td class="num">${outSpan('ec_rd')}</td><td class="ql-form">Rev Exp &minus; Rev Receipts</td></tr>
            <tr class="ql-tot-row"><td><strong>Fiscal Deficit (FD)</strong></td><td class="num">${outSpan('ec_fd')}</td><td class="ql-form">(Rev + Cap Exp) &minus; (Rev + NDCR)</td></tr>
            <tr><td>Primary Deficit (PD)</td><td class="num">${outSpan('ec_pd')}</td><td class="ql-form">FD &minus; Interest Payments</td></tr>
            <tr><td>Price P1 &rarr; P2 (₹)</td><td class="num">${inCell('elP1', S.elP1, '1', 'style="width:76px"')} &rarr; ${inCell('elP2', S.elP2, '1', 'style="width:76px"')}</td><td class="ql-form">Initial &amp; new price</td></tr>
            <tr><td>Quantity Q1 &rarr; Q2 (Units)</td><td class="num">${inCell('elQ1', S.elQ1, '10', 'style="width:76px"')} &rarr; ${inCell('elQ2', S.elQ2, '10', 'style="width:76px"')}</td><td class="ql-form">Initial &amp; new quantity</td></tr>
            <tr class="ql-tot-row"><td><strong>Arc Price Elasticity |Ed|</strong></td><td class="num">${outSpan('ec_ed')}</td><td class="ql-form">${outSpan('ec_ed_b')} Midpoint formula</td></tr>
          </tbody>
        </table></div>
        <div id="qlChartM8" class="ql-chart-box" style="margin-top:10px;"></div>
      </div>`;
  }

  // --- Mount & Live Reactive Controller ---
  function mount(container) {
    if (!container) return;
    let S = makeDefaults();
    let activeMod = 'm1';

    container.innerHTML = `
      <div class="ql-top">
        <div class="ql-top-left">
          <div class="kicker">SEBI Grade A &middot; Interactive Spreadsheet Engine (v3 1-to-1)</div>
          <h2 class="ql-title">8. Financial &amp; Quant Lab</h2>
          <div class="sub">Blue = Editable Input &middot; Slate = Live Calculated Output &middot; Apex Precision Ltd. + ACT-06 Q10/Q11 pre-loaded.</div>
        </div>
        <div class="ql-top-actions">
          <span id="qlStatusPill" class="ql-status ok">Balance Check: ₹0.00 &middot; DuPont: 0.0%</span>
          <button type="button" class="btn sm" id="qlReset">Reset Defaults</button>
          <a class="btn sm primary" id="qlDlXlsx" href="./data/SEBI_GradeA_Shkreli_Master_Model_v3.xlsx" download="SEBI_GradeA_Shkreli_Master_Model_v3.xlsx">Download Excel (.xlsx)</a>
        </div>
      </div>
      <div class="ql-subnav" role="tablist" id="qlSubnav">
        ${MODS.map(([k, l]) => `<button type="button" class="ql-pill${k === activeMod ? ' active' : ''}" data-ql-mod="${k}" aria-pressed="${k === activeMod}">${esc(l)}</button>`).join('')}
      </div>
      <div id="qlBody"></div>
    `;

    const body = container.querySelector('#qlBody');
    const statusPill = container.querySelector('#qlStatusPill');
    const subnav = container.querySelector('#qlSubnav');
    let outCache = {};

    const buildOutCache = () => {
      outCache = {};
      body.querySelectorAll('[data-ql-out]').forEach(el => {
        const k = el.dataset.qlOut;
        (outCache[k] = outCache[k] || []).push(el);
      });
    };
    const setOut = (key, txt, cls) => {
      const els = outCache[key];
      if (!els) return;
      for (let i = 0; i < els.length; i++) {
        els[i].textContent = txt;
        if (cls !== undefined) els[i].className = 'ql-out ' + cls;
      }
    };
    const setBadgeOut = (key, ok, label) => {
      const els = outCache[key];
      if (!els) return;
      const html = `<span class="ql-badge ${ok ? 'ok' : 'err'}">${esc(label)}</span>`;
      for (let i = 0; i < els.length; i++) els[i].innerHTML = html;
    };

    function paint() {
      const C = compute(S);
      const bsOk = C.stm.bsCheckSum < 0.01;
      const dpOk = C.dupontCheckMax < 0.01;
      statusPill.className = 'ql-status ' + (bsOk && dpOk ? 'ok' : 'err');
      statusPill.textContent = `Balance Check: ${fmtInr(C.stm.bsCheckSum)} · DuPont: ${fmtPct(C.dupontCheckMax, 1)}`;

      if (activeMod === 'm1') {
        setOut('kpi_rev26', fmtInr(C.stm.rev[2]));
        setOut('kpi_ev26', fmtInr(C.dcf.ev26));
        setOut('kpi_intr', C.dcf.waccValid ? fmtInr(C.dcf.intrinsic) : 'g ≥ WACC');
        setOut('kpi_r3', fmtInr(C.m7.r3Max));
        for (let i = 0; i < 5; i++) {
          setOut('s_rev_' + i, fmtInr(C.stm.rev[i]));
          setOut('s_ebit_' + i, fmtInr(C.stm.ebit[i]));
          setOut('s_pat_' + i, fmtInr(C.stm.pat[i]));
          setOut('s_fcf_' + i, fmtInr(C.stm.fcf[i]));
          setOut('s_roe_' + i, fmtPct(C.ratios.roe[i]));
          setOut('bs_chk_' + i, fmtInr(C.stm.bsCheck[i]), Math.abs(C.stm.bsCheck[i]) < 0.01 ? 'ql-ok-txt' : 'ql-err-txt');
        }
        setOut('s_rev_chg', fmtPct((safeDiv(C.stm.rev[4], C.stm.rev[0]) - 1) * 100));
        setOut('s_ebit_chg', fmtPct((safeDiv(C.stm.ebit[4], C.stm.ebit[0]) - 1) * 100));
        setOut('s_pat_chg', fmtPct((safeDiv(C.stm.pat[4], C.stm.pat[0]) - 1) * 100));
        setOut('s_fcf_chg', fmtPct((safeDiv(C.stm.fcf[4], C.stm.fcf[0]) - 1) * 100));
        setOut('s_roe_chg', fmtPct(C.ratios.roe[4] - C.ratios.roe[0]));
        setOut('bs_chk_sum', fmtInr(C.stm.bsCheckSum), bsOk ? 'ql-ok-txt' : 'ql-err-txt');
        const c1 = body.querySelector('#qlChartM1');
        if (c1) c1.innerHTML = svgGroupedBars('5-Year Financial Trajectory', YEARS, [
          { name: 'Revenue', vals: C.stm.rev, color: '#1B365D' },
          { name: 'EBIT', vals: C.stm.ebit, color: '#3B6EA5' },
          { name: 'PAT', vals: C.stm.pat, color: '#64748B' },
          { name: 'FCF', vals: C.stm.fcf, color: '#2C7A7B' }
        ], '₹ Crore');
      } else if (activeMod === 'm2') {
        for (let i = 0; i < 5; i++) {
          setOut('is_rev_' + i, fmtInr(C.stm.rev[i]));
          setOut('is_yoy_' + i, fmtPct(C.stm.yoy[i]));
          setOut('is_cogs_' + i, fmtInr(C.stm.cogs[i]));
          setOut('is_gp_' + i, fmtInr(C.stm.gp[i]));
          setOut('is_gm_' + i, fmtPct(C.stm.gm[i]));
          setOut('is_rnd_' + i, fmtInr(C.stm.rnd[i]));
          setOut('is_sga_' + i, fmtInr(C.stm.sga[i]));
          setOut('is_da_' + i, fmtInr(C.stm.da[i]));
          setOut('is_ebit_' + i, fmtInr(C.stm.ebit[i]));
          setOut('is_ebitda_' + i, fmtInr(C.stm.ebitda[i]));
          setOut('is_om_' + i, fmtPct(C.stm.om[i]));
          setOut('is_intexp_' + i, fmtInr(C.stm.intExp[i]));
          setOut('is_intinc_' + i, fmtInr(C.stm.intInc[i]));
          setOut('is_ebt_' + i, fmtInr(C.stm.ebt[i]));
          setOut('is_tax_' + i, fmtInr(C.stm.tax[i]));
          setOut('is_pat_' + i, fmtInr(C.stm.pat[i]));
          setOut('is_eps_' + i, fmtInr(C.stm.eps[i]));
          setOut('bs_cash_' + i, fmtInr(C.stm.cash[i]));
          setOut('bs_mkt_' + i, fmtInr(C.stm.mktSec[i]));
          setOut('bs_ar_' + i, fmtInr(C.stm.ar[i]));
          setOut('bs_inv_' + i, fmtInr(C.stm.inv[i]));
          setOut('bs_ca_' + i, fmtInr(C.stm.ca[i]));
          setOut('bs_ppe_' + i, fmtInr(C.stm.ppe[i]));
          setOut('bs_int_' + i, fmtInr(C.stm.intang[i]));
          setOut('bs_ta_' + i, fmtInr(C.stm.totalAssets[i]));
          setOut('bs_ap_' + i, fmtInr(C.stm.ap[i]));
          setOut('bs_accr_' + i, fmtInr(C.stm.accrued[i]));
          setOut('bs_def_' + i, fmtInr(C.stm.defRev[i]));
          setOut('bs_std_' + i, fmtInr(C.stm.stDebt[i]));
          setOut('bs_cl_' + i, fmtInr(C.stm.cl[i]));
          setOut('bs_ltd_' + i, fmtInr(C.stm.ltDebt[i]));
          setOut('bs_tl_' + i, fmtInr(C.stm.totalLiab[i]));
          setOut('bs_pusc_' + i, fmtInr(C.stm.pusc[i]));
          setOut('bs_re_' + i, fmtInr(C.stm.re[i]));
          setOut('bs_eq_' + i, fmtInr(C.stm.equity[i]));
          setOut('bs_tbv_' + i, fmtInr(C.stm.tangBv[i]));
          setOut('bs_tle_' + i, fmtInr(C.stm.totalLE[i]));
          setOut('bs_chk_' + i, fmtInr(C.stm.bsCheck[i]), Math.abs(C.stm.bsCheck[i]) < 0.01 ? 'ql-ok-txt' : 'ql-err-txt');
          setOut('cf_pat_' + i, fmtInr(C.stm.pat[i]));
          setOut('cf_da_' + i, fmtInr(C.stm.da[i]));
          setOut('cf_wc_' + i, fmtInr(C.stm.wcChg[i]));
          setOut('cf_cfo_' + i, fmtInr(C.stm.cfo[i]));
          setOut('cf_capex_' + i, fmtInr(C.stm.capex[i]));
          setOut('cf_cfi_' + i, fmtInr(C.stm.cfi[i]));
          setOut('cf_debt_' + i, fmtInr(C.stm.netDebtChg[i]));
          setOut('cf_div_' + i, fmtInr(C.stm.divPaid[i]));
          setOut('cf_cff_' + i, fmtInr(C.stm.cff[i]));
          setOut('cf_chg_' + i, fmtInr(C.stm.netCashChg[i]));
          setOut('cf_end_' + i, fmtInr(C.stm.endCash[i]));
          setOut('cf_fcf_' + i, fmtInr(C.stm.fcf[i]));
        }
      } else if (activeMod === 'm3') {
        const R = C.ratios;
        for (let i = 0; i < 5; i++) {
          setOut('rt_cur_' + i, fmtX(R.current[i]));
          setOut('rt_qk_' + i, fmtX(R.quick[i]));
          setOut('rt_cr_' + i, fmtX(R.cashR[i]));
          setOut('rt_de_' + i, fmtX(R.de[i]));
          setOut('rt_icr_' + i, fmtX(R.icr[i]));
          setOut('rt_prop_' + i, fmtPct(R.prop[i]));
          setOut('rt_invt_' + i, fmtX(R.invTurn[i]));
          setOut('rt_art_' + i, fmtX(R.arTurn[i]));
          setOut('rt_apt_' + i, fmtX(R.apTurn[i]));
          setOut('rt_ccc_' + i, fmtNum(R.ccc[i], 1) + ' d');
          setOut('rt_gm_' + i, fmtPct(R.gm[i]));
          setOut('rt_om_' + i, fmtPct(R.om[i]));
          setOut('rt_nm_' + i, fmtPct(R.nm[i]));
          setOut('rt_roa_' + i, fmtPct(R.roa[i]));
          setOut('rt_roe_' + i, fmtPct(R.roe[i]));
          setOut('rt_roce_' + i, fmtPct(R.roce[i]));
          setOut('rt_pe_' + i, fmtX(R.pe[i]));
          setOut('rt_ev_' + i, fmtX(R.evEbitda[i]));
          setOut('rt_pb_' + i, fmtX(R.pb[i]));
          setOut('dp_nm_' + i, fmtPct(R.nm[i]));
          setOut('dp_at_' + i, fmtX(R.assetTurn[i]));
          setOut('dp_em_' + i, fmtX(R.eqMult[i]));
          setOut('dp_roe_' + i, fmtPct(R.dupontRoe[i]));
          setOut('dp_chk_' + i, fmtPct(R.dupontCheck[i], 1), Math.abs(R.dupontCheck[i]) < 0.01 ? 'ql-ok-txt' : 'ql-err-txt');
        }
      } else if (activeMod === 'm4') {
        const D = C.dcf, CB = C.capbud, B = C.bond;
        setOut('d_sh', fmtNum(D.fy26Shares, 2));
        setOut('d_mcap', fmtInr(D.mktCap));
        setOut('d_debt', fmtInr(D.totalDebt26));
        setOut('d_cash', fmtInr(D.totalCash26));
        setOut('d_ev', fmtInr(D.ev26));
        setOut('d_ke', fmtPct(D.ke));
        setOut('d_kd', fmtPct(D.kd));
        setOut('d_wacc', fmtPct(D.waccPct));
        setOut('d_fcf_sum', fmtInr(D.dcfSumFcf));
        for (let i = 0; i < 3; i++) {
          setOut('d_fcf_' + i, fmtInr(D.dcfFcf[i]));
          setOut('d_df_' + i, D.df[i].toFixed(4));
          setOut('d_pv_' + i, fmtInr(D.pvFcf[i]));
        }
        setOut('d_tv', D.waccValid ? fmtInr(D.tv) : '—');
        setOut('d_df_t', D.df[2].toFixed(4));
        setOut('d_pv_t', D.waccValid ? fmtInr(D.pvTv) : '—');
        setOut('d_dcfev', D.waccValid ? fmtInr(D.dcfEv) : '—');
        setOut('d_eq', D.waccValid ? fmtInr(D.dcfEq) : '—');
        setOut('d_intr', D.waccValid ? fmtInr(D.intrinsic) : '—');
        setOut('d_up', D.waccValid ? fmtPct(D.upsidePct) : '—', D.upsidePct >= 0 ? 'ql-ok-txt' : 'ql-err-txt');
        const dw = body.querySelector('#qlDcfWarn');
        if (dw) dw.style.display = D.waccValid ? 'none' : 'block';
        const c4 = body.querySelector('#qlChartM4');
        if (c4) c4.innerHTML = D.waccValid ? svgGroupedBars('DCF Present Value Breakdown', ['FY26E FCF', 'FY27E FCF', 'FY28E FCF', 'Terminal PV'], [
          { name: 'Present Value', vals: [D.pvFcf[0], D.pvFcf[1], D.pvFcf[2], D.pvTv], color: '#1B365D' }
        ], '₹ Crore') : '';
        setOut('cb_npv', fmtInr(CB.projNpv), CB.projNpv >= 0 ? 'ql-ok-txt' : 'ql-err-txt');
        setOut('cb_irr', Number.isFinite(CB.projIrr) ? fmtPct(CB.projIrr) : 'N/A');
        setOut('cb_pi', Number.isFinite(CB.projPi) ? fmtX(CB.projPi) : 'N/A');
        setOut('bn_pv', fmtInr(B.bPrice));
        setOut('bn_dur', fmtNum(B.modDur, 2) + ' yrs');
        setOut('dv_fut', fmtInr(B.futPrice));
        setOut('dv_put', fmtInr(B.putPrice));
      } else if (activeMod === 'm5') {
        const K = C.cost;
        setOut('cs_prime', fmtInr(K.prime, 0));
        setOut('cs_works', fmtInr(K.works, 0));
        setOut('cs_cop', fmtInr(K.cop, 0));
        setOut('cs_cos', fmtInr(K.cos, 0));
        setOut('cv_cu', fmtInr(K.contribU));
        setOut('cv_pv', fmtPct(K.pvRatio));
        setOut('cv_bepu', Number.isFinite(K.bepU) ? fmtNum(K.bepU, 0) : '—');
        setOut('cv_bepr', Number.isFinite(K.bepRs) ? fmtInr(K.bepRs, 0) : '—');
        setOut('cv_tc', fmtInr(K.totContrib, 0));
        setOut('cv_ebit', fmtInr(K.cvpEbit, 0));
        setOut('cv_mos', Number.isFinite(K.mosPct) ? fmtPct(K.mosPct) : '—');
        setOut('cv_dol', Number.isFinite(K.dol) ? fmtX(K.dol) : '—');
        setOut('cv_dfl', Number.isFinite(K.dfl) ? fmtX(K.dfl) : '—');
        setOut('cv_dcl', Number.isFinite(K.dcl) ? fmtX(K.dcl) : '—');
        setOut('eo_q', Number.isFinite(K.eoq) ? fmtNum(K.eoq, 2) : '—');
        setOut('vr_mpv', fmtInr(K.mpv, 0)); setBadgeOut('vr_mpv_b', K.mpv >= 0, K.mpv >= 0 ? 'Favourable' : 'Adverse');
        setOut('vr_muv', fmtInr(K.muv, 0)); setBadgeOut('vr_muv_b', K.muv >= 0, K.muv >= 0 ? 'Favourable' : 'Adverse');
        setOut('vr_mcv', fmtInr(K.mcv, 0)); setBadgeOut('vr_mcv_b', K.mcv >= 0, K.mcv >= 0 ? 'Favourable' : 'Adverse');
        setOut('vr_lrv', fmtInr(K.lrv, 0)); setBadgeOut('vr_lrv_b', K.lrv >= 0, K.lrv >= 0 ? 'Favourable' : 'Adverse');
        setOut('vr_lev', fmtInr(K.lev, 0)); setBadgeOut('vr_lev_b', K.lev >= 0, K.lev >= 0 ? 'Favourable' : 'Adverse');
        setOut('vr_lcv', fmtInr(K.lcv, 0)); setBadgeOut('vr_lcv_b', K.lcv >= 0, K.lcv >= 0 ? 'Favourable' : 'Adverse');
      } else if (activeMod === 'm6') {
        const M = C.m6;
        M.depRows.forEach((r, i) => {
          setOut('dp_so_' + i, fmtInr(r.sOpen, 0));
          setOut('dp_sd_' + i, fmtInr(r.sd, 0));
          setOut('dp_sc_' + i, fmtInr(r.sClose, 0));
          setOut('dp_wo_' + i, fmtInr(r.wOpen, 0));
          setOut('dp_wd_' + i, fmtInr(r.wd, 0));
          setOut('dp_wc_' + i, fmtInr(r.wClose, 0));
        });
        setOut('dp_stot', fmtInr(M.sTot, 0));
        setOut('dp_wtot', fmtInr(M.wTot, 0));
        const c6 = body.querySelector('#qlChartM6');
        if (c6) c6.innerHTML = svgLineChart('Annual Depreciation Expense: SLM vs WDV', ['Yr 1','Yr 2','Yr 3','Yr 4','Yr 5'], [
          { name: 'SLM Depr.', vals: M.depRows.map(r => r.sd), color: '#1B365D' },
          { name: 'WDV Depr.', vals: M.depRows.map(r => r.wd), color: '#64748B', dash: true }
        ], '₹ / Year');
        setOut('iv_b1', fmtInr(M.b1c, 0));
        setOut('iv_b2', fmtInr(M.b2c, 0));
        setOut('iv_b3', fmtInr(M.b3c, 0));
        setOut('iv_tu', fmtNum(M.invTotU, 0));
        setOut('iv_wa', fmtInr(M.invWavgUnit));
        setOut('iv_tc', fmtInr(M.invTotC, 0));
        setOut('iv_fcogs', fmtInr(M.fifoCogs, 0));
        setOut('iv_wcogs', fmtInr(M.wavgCogs, 0));
        setOut('iv_fcl', fmtInr(M.fifoClose, 0) + ` (${fmtNum(M.invCloseU,0)}u)`);
        setOut('iv_wcl', fmtInr(M.wavgClose, 0) + ` (${fmtNum(M.invCloseU,0)}u)`);
        setOut('rt_terp', fmtInr(M.terp));
        setOut('rt_val', fmtInr(M.rightVal));
        setOut('ep_basic', fmtInr(M.basicEps));
        setOut('ep_dil', fmtInr(M.dilEps));
        setBadgeOut('ep_note', !M.isAntiDilutive, M.isAntiDilutive ? 'Anti-dilutive capped' : 'Dilutive');
      } else if (activeMod === 'm7') {
        const A = C.m7;
        setOut('r3_c1', fmtInr(A.cap1));
        setOut('r3_c2g', fmtInr(A.cap2Gross));
        setOut('r3_c2n', fmtInr(A.cap2Net));
        setOut('r3_c4', fmtInr(A.cap4));
        setOut('r3_max', fmtInr(A.r3Max));
        setOut('r3_bind', A.r3Binding, 'ql-badge ok');
        const c7 = body.querySelector('#qlChartM7');
        if (c7) c7.innerHTML = svgGroupedBars('Rule 3 Dividend Caps Comparison', ['Rule 3(1) Avg Rate', 'Rule 3(2)/(3) 10%', 'Rule 3(4) 15% Floor', 'Binding Max'], [
          { name: 'Cap (₹ Cr)', vals: [A.cap1, A.cap2Net, A.cap4, A.r3Max], color: '#1B365D' }
        ], '₹ Crore');
        setOut('dc_5', fmtDate(A.d5));
        setOut('dc_30', fmtDate(A.d30));
        setOut('dc_37', fmtDate(A.d37));
        setOut('dc_127', fmtDate(A.d127));
        setOut('dc_7y', fmtDate(A.d7yr));
        setOut('ca_q11', fmtInr(A.q11Max));
        setOut('ca_csr', fmtInr(A.csrAmt));
        setOut('ca_186', fmtInr(A.s186Limit));
        setOut('ca_197', fmtInr(A.s197Cap));
      } else if (activeMod === 'm8') {
        const E = C.m8;
        setOut('ec_mps', fmtNum(E.mps, 2));
        setOut('ec_k', fmtX(E.kSpend));
        setOut('ec_ktax', fmtX(E.kTax));
        setOut('ec_kbal', fmtX(E.kBal));
        setOut('ec_mm', fmtX(E.mm));
        setOut('ec_m3', fmtInr(E.m3));
        setOut('ec_rd', fmtInr(E.revDef));
        setOut('ec_fd', fmtInr(E.fisDef));
        setOut('ec_pd', fmtInr(E.priDef));
        setOut('ec_ed', fmtNum(E.arcEd, 2));
        setBadgeOut('ec_ed_b', true, E.arcTag);
        const c8 = body.querySelector('#qlChartM8');
        if (c8) c8.innerHTML = svgGroupedBars('Budget Deficit Decomposition', ['Revenue Deficit', 'Fiscal Deficit', 'Primary Deficit'], [
          { name: 'Deficit (₹ L Cr)', vals: [E.revDef, E.fisDef, E.priDef], color: '#1B365D' }
        ], '₹ Lakh Cr');
      }
    }

    function openMod(mod, scrollTop) {
      if (!MODS.some(m => m[0] === mod)) return;
      activeMod = mod;
      container.querySelectorAll('[data-ql-mod]').forEach(b => {
        const on = b.dataset.qlMod === mod;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      body.innerHTML = renderModShell(mod, S);
      buildOutCache();
      paint();
      body.classList.remove('ql-enter');
      void body.offsetWidth;
      body.classList.add('ql-enter');
      if (scrollTop && subnav) {
        subnav.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    container.querySelector('#qlSubnav').addEventListener('click', e => {
      const b = e.target.closest('[data-ql-mod]');
      if (b) openMod(b.dataset.qlMod, false);
    });
    container.querySelector('#qlReset').addEventListener('click', () => {
      S = makeDefaults();
      openMod(activeMod, false);
    });
    body.addEventListener('click', e => {
      const g = e.target.closest('[data-ql-go]');
      if (g) {
        e.preventDefault();
        openMod(g.dataset.qlGo, true);
      }
    });
    body.addEventListener('input', e => {
      const inp = e.target.closest('[data-ql-path]');
      if (!inp) return;
      const path = inp.dataset.qlPath;
      if (inp.type === 'date') {
        setByPath(S, path, inp.value);
      } else {
        const v = parseFloat(inp.value);
        if (!Number.isFinite(v)) return;
        setByPath(S, path, v);
      }
      paint();
    });

    openMod('m1');
    return { openMod };
  }

  let mountedApi = null;
  function mountAndStore(container) {
    mountedApi = mount(container);
    return mountedApi;
  }
  function openModGlobal(mod, scrollTop) {
    if (mountedApi && typeof mountedApi.openMod === 'function') mountedApi.openMod(mod, scrollTop);
  }

  root.QUANT_LAB = { mount: mountAndStore, openMod: openModGlobal, compute, makeDefaults, YEARS };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
