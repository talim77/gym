const fs = require('fs');
const path = require('path');
const { createSeedData } = require('./seed');

const DB_PATH = path.join(__dirname, 'db.json');

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function formatDateShort(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });
}

function formatDateMonthDay(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function formatDateRange(startIso, endIso) {
  if (!startIso && !endIso) return 'Limited Time';
  if (!startIso) return `Until ${formatDateShort(new Date(endIso + 'T00:00:00'))}`;
  const start = new Date(startIso + 'T00:00:00');
  const end = new Date(endIso + 'T00:00:00');
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${startIso} – ${endIso}`;
  }
  const sMonthDay = start.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  const eFull = end.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  return `${sMonthDay} – ${eFull}`;
}

function resolvePlan(db, planKeyOrLabel) {
  const raw = String(planKeyOrLabel || '').toLowerCase();
  if (raw === 'trial' || raw.includes('trial')) return db.plans.find((p) => p.id === 'trial');
  if (raw === 'annual' || raw.includes('12') || raw.includes('4,999') || raw.includes('4999')) {
    return db.plans.find((p) => p.id === 'annual');
  }
  if (raw === 'four_month' || raw.includes('4 month') || raw.includes('1,999') || raw.includes('1999')) {
    return db.plans.find((p) => p.id === 'four_month');
  }
  return db.plans.find((p) => p.id === 'monthly');
}

function computeExpiryFromNow(plan, baseDateStr) {
  const base = baseDateStr ? new Date(baseDateStr + 'T00:00:00') : new Date('2026-12-11T00:00:00');
  const d = Number.isNaN(base.getTime()) ? new Date('2026-12-11T00:00:00') : new Date(base);
  if (plan.id === 'trial') {
    d.setDate(d.getDate() + 3);
  } else {
    d.setMonth(d.getMonth() + (plan.months || 1));
  }
  return {
    iso: d.toISOString().slice(0, 10),
    formatted: formatDateShort(d)
  };
}

function planMatchesOffer(offerPlanText, planId) {
  const txt = String(offerPlanText || '').toLowerCase();
  if (!txt || txt.includes('all')) return planId !== 'trial';
  if (txt.includes('4 month') && txt.includes('annual')) {
    return planId === 'four_month' || planId === 'annual';
  }
  if (txt.includes('4 month')) return planId === 'four_month';
  if (txt.includes('annual') || txt.includes('12 month')) return planId === 'annual';
  if (txt.includes('1 month')) return planId === 'monthly';
  return planId !== 'trial';
}

function parseDiscountAmount(discountText, planPrice) {
  const text = String(discountText || '');
  const pctMatch = text.match(/(\d+)\s*%/);
  if (pctMatch) {
    const pct = parseInt(pctMatch[1], 10);
    return Math.min(planPrice, Math.round((planPrice * pct) / 100));
  }
  const numMatch = text.replace(/,/g, '').match(/(\d+)/);
  if (numMatch) {
    return Math.min(planPrice, parseInt(numMatch[1], 10));
  }
  return 0;
}

function evaluatePromo(db, rawCode, planId) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, discount: 0, code: '', reason: 'Enter a promo code to apply.' };
  }
  const offer = db.offers.find((o) => String(o.code || '').toUpperCase() === code);
  if (!offer) {
    return { valid: false, discount: 0, code, reason: `Promo code "${code}" not found.` };
  }
  if (!offer.active) {
    return { valid: false, discount: 0, code, reason: `Promo code "${code}" is currently paused.` };
  }
  const plan = resolvePlan(db, planId);
  if (!plan || plan.price <= 0) {
    return { valid: false, discount: 0, code, reason: 'Promo codes apply to paid plans only.' };
  }
  if (!planMatchesOffer(offer.plan, plan.id)) {
    return {
      valid: false,
      discount: 0,
      code,
      reason: `${code} applies to ${offer.plan} only.`
    };
  }
  const discount = parseDiscountAmount(offer.discount, plan.price);
  return {
    valid: true,
    discount,
    code: offer.code,
    offerTitle: offer.title,
    reason: `Applied ${offer.title} (${offer.discount})`
  };
}

function getComputedSummary(db) {
  const dueMembers = db.members.filter((m) => m.status === 'due');
  const trialMembers = db.members.filter((m) => m.status === 'trial');
  const activeMembers = db.members.filter((m) => m.status === 'active');

  const activeCount = db.baseline.activeOffset + activeMembers.length;
  const expiredCount = db.baseline.expiredOffset + dueMembers.length;
  const trialsCount = db.baseline.trialsOffset + trialMembers.length;
  const totalMembers = activeCount + expiredCount + trialsCount;

  const dueCount = dueMembers.length;
  const dueMonthPlusCount = dueMembers.filter((m) => m.bucket === 'month_plus').length;
  const dueUnderMonthCount = dueMembers.filter((m) => m.bucket === 'under_month').length;
  const pendingDueAmount = dueMembers.reduce((sum, m) => sum + (Number(m.amount) || 0), 0);

  const conversionRate = Math.round(
    (db.baseline.trialsConverted / Math.max(1, db.baseline.trialsTotalSample)) * 100
  );

  const activeOffers = db.offers.filter((o) => o.active);
  const primaryOffer = activeOffers[0] || null;

  return {
    totalMembers,
    activeCount,
    expiredCount,
    trialsCount,
    dueCount,
    dueMonthPlusCount,
    dueUnderMonthCount,
    pendingDueAmount,
    weeklyJoins: db.baseline.weeklyJoins,
    weeklyPaidJoins: db.baseline.weeklyPaidJoins,
    weeklyTrialJoins: db.baseline.weeklyTrialJoins,
    monthlyJoins: db.baseline.monthlyJoins,
    monthlyGrowthPct: db.baseline.monthlyGrowthPct,
    monthlyRevenue: db.baseline.monthlyRevenue,
    collectedToday: db.baseline.collectedToday,
    renewalsToday: db.baseline.renewalsToday,
    trialsConverted: db.baseline.trialsConverted,
    trialsTotalSample: db.baseline.trialsTotalSample,
    conversionRate,
    retentionRate: db.baseline.retentionRate,
    peakTraffic: db.baseline.peakTraffic,
    primaryOffer
  };
}

function getState() {
  const db = ensureDb();
  return {
    ...db,
    summary: getComputedSummary(db)
  };
}

function addMember(payload) {
  const db = ensureDb();
  const name = String(payload.name || '').trim();
  const phone = String(payload.phone || '').trim();
  if (!name || !phone) {
    throw new Error('Full name and phone number are required.');
  }

  const plan = resolvePlan(db, payload.planId || payload.plan);
  const isTrial = plan.id === 'trial';
  const startIso = payload.startDate || '2026-12-11';
  const expiryInfo = computeExpiryFromNow(plan, startIso);

  const normalizedPhone = phone.replace(/\s+/g, '');
  const existingTrial = !isTrial
    ? db.members.find(
        (m) => m.status === 'trial' && m.phone.replace(/\s+/g, '') === normalizedPhone
      )
    : null;

  let finalAmount = plan.price;
  let appliedPromo = null;
  if (!isTrial && payload.promoCode) {
    const promoCheck = evaluatePromo(db, payload.promoCode, plan.id);
    if (promoCheck.valid) {
      finalAmount = Math.max(0, plan.price - promoCheck.discount);
      appliedPromo = promoCheck;
      const offer = db.offers.find((o) => o.code.toUpperCase() === promoCheck.code.toUpperCase());
      if (offer) offer.redemptions += 1;
    }
  }

  let savedMember;
  if (existingTrial) {
    existingTrial.name = name;
    existingTrial.planId = plan.id;
    existingTrial.plan = plan.name;
    existingTrial.planDisplay = plan.id === 'four_month' ? '4 Months (₹1,999)' : plan.id === 'annual' ? '12 Months (₹4,999)' : '1 Month (₹599)';
    existingTrial.amount = 0;
    existingTrial.expiryIso = expiryInfo.iso;
    existingTrial.expiry = expiryInfo.formatted;
    existingTrial.overdue = 'Upgraded today';
    existingTrial.status = 'active';
    existingTrial.bucket = null;
    existingTrial.paymentMethod = payload.paymentMethod || 'UPI';
    savedMember = existingTrial;

    db.baseline.trialsConverted += 1;
    db.baseline.weeklyPaidJoins += 1;
    db.baseline.weeklyJoins += 1;
    db.baseline.monthlyJoins += 1;
    db.baseline.monthlyRevenue += finalAmount;
    db.baseline.collectedToday += finalAmount;
    db.baseline.renewalsToday += 1;
    db.analytics.planCounts[plan.id] = (db.analytics.planCounts[plan.id] || 0) + 1;
    if (db.analytics.planCounts.trial > 0) db.analytics.planCounts.trial -= 1;
  } else {
    const passId = isTrial ? 'IPF-TRIAL-' + String(Math.floor(1000 + Math.random() * 9000)) : null;
    savedMember = {
      id: Date.now(),
      name,
      phone,
      planId: plan.id,
      plan: plan.name,
      planDisplay:
        plan.id === 'trial'
          ? '3-Day Trial (₹0)'
          : plan.id === 'four_month'
            ? '4 Months (₹1,999)'
            : plan.id === 'annual'
              ? '12 Months (₹4,999)'
              : '1 Month (₹599)',
      amount: isTrial ? 0 : 0,
      paidAmount: finalAmount,
      expiryIso: expiryInfo.iso,
      expiry: expiryInfo.formatted,
      overdue: isTrial ? '3 days left' : 'Joined today',
      bucket: null,
      status: isTrial ? 'trial' : 'active',
      shift: payload.shift || 'Morning (5:30 AM – 10:30 AM)',
      goal: payload.goal || 'General Fitness',
      paymentMethod: payload.paymentMethod || (isTrial ? 'Free Trial' : 'UPI'),
      passId,
      lastReminderAt: null
    };
    db.members.unshift(savedMember);

    db.baseline.weeklyJoins += 1;
    db.baseline.monthlyJoins += 1;
    if (isTrial) {
      db.baseline.weeklyTrialJoins += 1;
      db.baseline.trialsTotalSample += 1;
    } else {
      db.baseline.weeklyPaidJoins += 1;
      db.baseline.monthlyRevenue += finalAmount;
      db.baseline.collectedToday += finalAmount;
    }
    db.analytics.planCounts[plan.id] = (db.analytics.planCounts[plan.id] || 0) + 1;
  }

  const lastWk = db.analytics.weeklyTrend[db.analytics.weeklyTrend.length - 1];
  if (lastWk) lastWk.count += 1;
  const lastMo = db.analytics.monthlyTrend[db.analytics.monthlyTrend.length - 1];
  if (lastMo) lastMo.count += 1;

  saveDb(db);
  return {
    member: savedMember,
    finalAmount,
    appliedPromo,
    state: { ...db, summary: getComputedSummary(db) }
  };
}

function markMemberPaid(id) {
  const db = ensureDb();
  const member = db.members.find((m) => String(m.id) === String(id));
  if (!member) throw new Error('Member not found.');
  if (member.status !== 'due') {
    return { member, paidAmount: 0, state: { ...db, summary: getComputedSummary(db) } };
  }

  const plan = resolvePlan(db, member.planId || member.plan);
  const paidAmount = member.amount || plan.price;
  const expiryInfo = computeExpiryFromNow(plan, '2026-12-11');

  member.status = 'active';
  member.overdue = 'Paid today';
  member.bucket = null;
  member.expiryIso = expiryInfo.iso;
  member.expiry = expiryInfo.formatted;
  member.amount = 0;

  db.baseline.monthlyRevenue += paidAmount;
  db.baseline.collectedToday += paidAmount;
  db.baseline.renewalsToday += 1;

  saveDb(db);
  return {
    member,
    paidAmount,
    state: { ...db, summary: getComputedSummary(db) }
  };
}

function sendReminder(idOrAll) {
  const db = ensureDb();
  const now = new Date().toISOString();
  if (idOrAll === 'all') {
    const dueList = db.members.filter((m) => m.status === 'due');
    dueList.forEach((m) => {
      m.lastReminderAt = now;
      db.remindersLog.unshift({
        memberId: m.id,
        name: m.name,
        phone: m.phone,
        amount: m.amount,
        sentAt: now
      });
    });
    saveDb(db);
    return {
      count: dueList.length,
      state: { ...db, summary: getComputedSummary(db) }
    };
  }

  const member = db.members.find((m) => String(m.id) === String(idOrAll));
  if (!member) throw new Error('Member not found.');
  member.lastReminderAt = now;
  db.remindersLog.unshift({
    memberId: member.id,
    name: member.name,
    phone: member.phone,
    amount: member.amount,
    sentAt: now
  });
  saveDb(db);
  return {
    member,
    count: 1,
    state: { ...db, summary: getComputedSummary(db) }
  };
}

function createOffer(payload) {
  const db = ensureDb();
  const title = String(payload.title || '').trim();
  const discount = String(payload.discount || '').trim();
  if (!title || !discount) {
    throw new Error('Offer title and discount are required.');
  }

  const rawCode = String(payload.code || '').trim().toUpperCase();
  const code = rawCode || title.replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase() + '26';
  const plan = String(payload.plan || '4 Months & Annual').trim();
  const startDate = payload.startDate || '2026-12-11';
  const endDate = payload.endDate || '2026-12-31';

  const offer = {
    id: Date.now(),
    title,
    discount,
    code,
    plan,
    startDate,
    endDate,
    dates: formatDateRange(startDate, endDate),
    redemptions: 0,
    active: true
  };

  db.offers.unshift(offer);
  saveDb(db);

  return {
    offer,
    state: { ...db, summary: getComputedSummary(db) }
  };
}

function toggleOffer(id) {
  const db = ensureDb();
  const offer = db.offers.find((o) => String(o.id) === String(id));
  if (!offer) throw new Error('Offer not found.');
  offer.active = !offer.active;
  saveDb(db);
  return {
    offer,
    state: { ...db, summary: getComputedSummary(db) }
  };
}

module.exports = {
  getState,
  addMember,
  markMemberPaid,
  sendReminder,
  createOffer,
  toggleOffer,
  evaluatePromo,
  ensureDb,
  formatDateMonthDay
};
