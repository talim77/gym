/**
 * Initial seed data for IronPulse Fitness Gym Management System.
 * Baseline offsets represent the full 248-member club alongside the
 * detailed actionable member rows, offers, and analytics series.
 */
function createSeedData() {
  return {
    gymInfo: {
      name: 'IRONPULSE FITNESS',
      tagline: 'Train Hard. Pay Honest. No Hidden Charges.',
      phone: '+91 98114 22090',
      address: 'Plot 42, 2nd Floor, Main Market Road, Sector 14, Gurugram. Free two-wheeler parking behind building.',
      shiftLabel: 'Morning Shift · 34 checked in',
      reportPeriod: 'Q4 2026 Report',
      reportDateLabel: 'Friday, Dec 11, 2026'
    },
    plans: [
      {
        id: 'trial',
        name: '3-Day Free Trial',
        fullName: '3-Day Free Trial (₹0)',
        price: 0,
        durationLabel: '/ 3 days',
        months: 0,
        days: 3,
        badge: 'New Members'
      },
      {
        id: 'monthly',
        name: '1 Month Plan',
        fullName: '1 Month Plan (₹599)',
        price: 599,
        durationLabel: '/ month',
        months: 1,
        days: 30,
        badge: 'Flexible'
      },
      {
        id: 'four_month',
        name: '4 Months Saver',
        fullName: '4 Months Saver Plan (₹1,999)',
        price: 1999,
        originalPrice: 2396,
        durationLabel: '/ 4 months',
        months: 4,
        days: 120,
        badge: 'Best Value · Save ₹397'
      },
      {
        id: 'annual',
        name: '12 Months Annual',
        fullName: '12 Months Annual Plan (₹4,999)',
        price: 4999,
        originalPrice: 7188,
        durationLabel: '/ year',
        months: 12,
        days: 365,
        badge: 'Save ₹2,189'
      }
    ],
    baseline: {
      activeOffset: 194,
      expiredOffset: 31,
      trialsOffset: 13,
      weeklyJoins: 18,
      weeklyPaidJoins: 12,
      weeklyTrialJoins: 6,
      monthlyJoins: 54,
      monthlyGrowthPct: '+14.2%',
      monthlyRevenue: 118450,
      collectedToday: 3197,
      renewalsToday: 3,
      trialsConverted: 19,
      trialsTotalSample: 28,
      retentionRate: 84,
      peakTraffic: 'Evening 6:00–8:30 PM (72 avg)'
    },
    analytics: {
      weeklyTrend: [
        { label: 'Wk 1', count: 9 },
        { label: 'Wk 2', count: 12 },
        { label: 'Wk 3', count: 11 },
        { label: 'Wk 4', count: 15 },
        { label: 'Wk 5', count: 16 },
        { label: 'This Wk', count: 18 }
      ],
      monthlyTrend: [
        { label: 'Jul', count: 34 },
        { label: 'Aug', count: 39 },
        { label: 'Sep', count: 42 },
        { label: 'Oct', count: 48 },
        { label: 'Nov', count: 47 },
        { label: 'Dec', count: 54 }
      ],
      planCounts: {
        four_month: 109,
        monthly: 79,
        annual: 46,
        trial: 14
      }
    },
    members: [
      {
        id: 1,
        name: 'Vikram Singh',
        phone: '+91 99581 11209',
        planId: 'four_month',
        plan: '4 Months Saver',
        planDisplay: '4 Months (₹1,999)',
        amount: 1999,
        expiryIso: '2026-10-07',
        expiry: 'Oct 07, 2026',
        overdue: '2 mos 4 days due',
        bucket: 'month_plus',
        status: 'due',
        paymentMethod: 'UPI',
        lastReminderAt: null
      },
      {
        id: 2,
        name: 'Amitabh Chauhan',
        phone: '+91 98105 90312',
        planId: 'annual',
        plan: '12 Months Annual',
        planDisplay: '12 Months (₹4,999)',
        amount: 4999,
        expiryIso: '2026-10-22',
        expiry: 'Oct 22, 2026',
        overdue: '1 mo 19 days due',
        bucket: 'month_plus',
        status: 'due',
        paymentMethod: 'Card',
        lastReminderAt: null
      },
      {
        id: 3,
        name: 'Rohan Sharma',
        phone: '+91 98102 44120',
        planId: 'monthly',
        plan: '1 Month Plan',
        planDisplay: '1 Month (₹599)',
        amount: 599,
        expiryIso: '2026-11-03',
        expiry: 'Nov 03, 2026',
        overdue: '1 mo 8 days due',
        bucket: 'month_plus',
        status: 'due',
        paymentMethod: 'UPI',
        lastReminderAt: null
      },
      {
        id: 4,
        name: 'Deepak Yadav',
        phone: '+91 96504 77182',
        planId: 'monthly',
        plan: '1 Month Plan',
        planDisplay: '1 Month (₹599)',
        amount: 599,
        expiryIso: '2026-11-11',
        expiry: 'Nov 11, 2026',
        overdue: '1 mo 0 days due',
        bucket: 'month_plus',
        status: 'due',
        paymentMethod: 'Desk',
        lastReminderAt: null
      },
      {
        id: 5,
        name: 'Neha Verma',
        phone: '+91 97173 88014',
        planId: 'monthly',
        plan: '1 Month Plan',
        planDisplay: '1 Month (₹599)',
        amount: 599,
        expiryIso: '2026-11-22',
        expiry: 'Nov 22, 2026',
        overdue: '19 days due',
        bucket: 'under_month',
        status: 'due',
        paymentMethod: 'UPI',
        lastReminderAt: null
      },
      {
        id: 6,
        name: 'Karan Malhotra',
        phone: '+91 98714 55320',
        planId: 'four_month',
        plan: '4 Months Saver',
        planDisplay: '4 Months (₹1,999)',
        amount: 1999,
        expiryIso: '2026-12-05',
        expiry: 'Dec 05, 2026',
        overdue: '6 days due',
        bucket: 'under_month',
        status: 'due',
        paymentMethod: 'Card',
        lastReminderAt: null
      },
      {
        id: 7,
        name: 'Saurabh Joshi',
        phone: '+91 98119 62340',
        planId: 'monthly',
        plan: '1 Month Plan',
        planDisplay: '1 Month (₹599)',
        amount: 599,
        expiryIso: '2026-12-08',
        expiry: 'Dec 08, 2026',
        overdue: '3 days due',
        bucket: 'under_month',
        status: 'due',
        paymentMethod: 'Desk',
        lastReminderAt: null
      },
      {
        id: 8,
        name: 'Ananya Gupta',
        phone: '+91 98188 30491',
        planId: 'trial',
        plan: '3-Day Free Trial',
        planDisplay: '3-Day Trial (₹0)',
        amount: 0,
        expiryIso: '2026-12-13',
        expiry: 'Dec 13, 2026',
        overdue: '2 days left',
        bucket: null,
        status: 'trial',
        shift: 'Morning (5:30 AM – 10:30 AM)',
        goal: 'General Fitness',
        passId: 'IPF-TRIAL-4821',
        lastReminderAt: null
      },
      {
        id: 9,
        name: 'Arjun Mehta',
        phone: '+91 98990 61234',
        planId: 'four_month',
        plan: '4 Months Saver',
        planDisplay: '4 Months (₹1,999)',
        amount: 0,
        expiryIso: '2027-03-14',
        expiry: 'Mar 14, 2027',
        overdue: 'Paid on time',
        bucket: null,
        status: 'active',
        paymentMethod: 'UPI',
        lastReminderAt: null
      },
      {
        id: 10,
        name: 'Sonal Kapoor',
        phone: '+91 98111 74560',
        planId: 'annual',
        plan: '12 Months Annual',
        planDisplay: '12 Months (₹4,999)',
        amount: 0,
        expiryIso: '2027-10-28',
        expiry: 'Oct 28, 2027',
        overdue: 'Paid on time',
        bucket: null,
        status: 'active',
        paymentMethod: 'Card',
        lastReminderAt: null
      }
    ],
    offers: [
      {
        id: 1,
        title: 'Winter / New Year Special',
        discount: 'Extra ₹150 OFF',
        code: 'WINTERFIT',
        plan: '4 Months & Annual',
        startDate: '2026-12-10',
        endDate: '2026-12-31',
        dates: 'Dec 10 – Dec 31, 2026',
        redemptions: 24,
        active: true
      },
      {
        id: 2,
        title: 'Diwali Dhamaka Pass',
        discount: '20% OFF',
        code: 'DIWALI20',
        plan: 'All Paid Plans',
        startDate: '2026-10-28',
        endDate: '2026-11-05',
        dates: 'Oct 28 – Nov 05, 2026',
        redemptions: 41,
        active: false
      },
      {
        id: 3,
        title: 'Independence Day Fit Week',
        discount: '₹300 OFF',
        code: 'FITINDIA',
        plan: '12 Months Annual',
        startDate: '2026-08-12',
        endDate: '2026-08-18',
        dates: 'Aug 12 – Aug 18, 2026',
        redemptions: 19,
        active: false
      }
    ],
    remindersLog: []
  };
}

module.exports = { createSeedData };
