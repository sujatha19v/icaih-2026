/* ═══════════════════════════════════════════════════════════════
   ICAIH 2027 – Main JS
   Crowdshaki / Razorpay Dynamic UPI Payment Flow
   ═══════════════════════════════════════════════════════════════ */

/* ── ICAIH 2027 Countdown to 29 January 2027, 09:30 AM IST ── */
function initHeroCountdown() {
  const targetDate = new Date('2027-01-29T09:30:00+05:30').getTime();
  const daysEl = document.getElementById('hero-days');
  const hoursEl = document.getElementById('hero-hours');
  const minutesEl = document.getElementById('hero-minutes');
  const secondsEl = document.getElementById('hero-seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    console.log('Countdown elements not found');
    return;
  }

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      daysEl.textContent = 'ICAIH';
      hoursEl.textContent = '2027';
      minutesEl.textContent = 'IS';
      secondsEl.textContent = 'LIVE';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// Initialize countdown when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroCountdown);
} else {
  initHeroCountdown();
}

/* ── ICAIH 2026 countdown removed: the 2026 conference is completed. ── */


/* ── Scroll reveal ── */
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px -5% 0px' });

  revealElements.forEach(el => observer.observe(el));
} else {
  revealElements.forEach(el => el.classList.add('visible'));
}

window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelectorAll('.speaker-grid.reveal, .card-grid.reveal').forEach(el => {
      el.classList.add('visible');
    });
  }, 250);
});

/* ── Mobile nav ── */
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle?.addEventListener('click', () => {
  navLinks?.classList.toggle('open');
});

navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

/*
  API base URL

  Laptop frontend:
  http://localhost:64943
  API goes to:
  http://localhost:3000

  Mobile frontend:
  http://192.168.1.101:64943
  API goes to:
  http://192.168.1.101:3000
*/
const API_BASE = (() => {
    const hostname = window.location.hostname;

    if (
        window.location.protocol === 'file:' ||
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname.startsWith('192.168.')
    ) {
        return `http://${hostname === '127.0.0.1' ? 'localhost' : hostname}:3000`;
    }

    return 'https://icaih-2026-production.up.railway.app';
})();

/* ── Inline form messages ── */
function showMessage(elementId, text, type) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.className = 'form-message ' + (type || '');
  el.textContent = text;
}

/* ── Phone inputs: allow only digits and maximum 10 numbers ── */
document.querySelectorAll('input[data-phone-only]').forEach(input => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 10);
  });

  input.addEventListener('keypress', event => {
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  });
});

/* ── Validate phone fields before form submit ── */
function validatePhoneFields(form, messageId) {
  const phoneInputs = Array.from(form.querySelectorAll('input[data-phone-only]'))
    .filter(input => !input.disabled && input.offsetParent !== null);

  for (const input of phoneInputs) {
    let value = input.value.replace(/\D/g, '');
    if (value.length === 12 && value.startsWith('91')) value = value.slice(2);
    input.value = value.slice(0, 10);

    if ((input.required || value.length > 0) && !/^\d{10}$/.test(value)) {
      showMessage(messageId, 'Please enter a valid 10 digit phone number.', 'error');
      input.focus();
      return false;
    }
  }

  return true;
}

/* ── Registration fee, QR amount, and manual UPI payment ── */

const MYTH_UPI_PAYMENT = {
  upiId: 'MYTHREALITYTECHNOLOGIESPRIV@iob',
  payeeName: 'MYTH REALITY TECHNOLOGIES PRIVATE LIMITED',
  merchantCode: '8011',
  organizationId: '159020',
  mode: '00',
  purposeCode: '00',
  version: '01',
  transactionNote: 'ICAIH 2027 Registration',
  fallbackQrImage: 'assets/qr/myth-reality-payment-qr.png'
};

const EVENT_INFO = {
  date: '29 & 30 January 2027',
  time: '9:30 AM – 5:30 PM',
  venue: 'Vellore Institute of Technology (VIT), Chennai Campus, Vandalur – Kelambakkam Road, Chennai – 600 127, Tamil Nadu, India',
  email: 'Info@icaih.in',
  emailHref: 'mailto:Info@icaih.in?subject=ICAIH%202027%20Inquiry&body=Dear%20ICAIH%202027%20Team%2C%0D%0A%0D%0A'
};

const PRE_CONFERENCE_INFO = {
  date: '20 January 2027',
  venue: 'Government Medical College and Hospital, Omandurar Government Estate, Chennai'
};

const SUCCESS_POPUP_DELAY_MS = 3000;
const waitForSuccessPopup = () => new Promise(resolve => setTimeout(resolve, SUCCESS_POPUP_DELAY_MS));

const REGISTRATION_FEES = {
  'Student': 999,
  'Delegate': 1999,
  'Startup Founder': 1999,
  'Industry Expert': 2499,
  'Research Scholar': 2999,
  'Online Attendee': 325,
  'TSI Member': 500
};

const BULK_OFFERS = {
  '1-4': { min: 1, max: 4, discount: 0, label: 'Student Group: 1 to 4 Students - Standard Fee ₹999 Each' },
  '5-24': { min: 5, max: 24, discount: 10, label: 'Student Group: 5 to 24 Students - 10% Discount' },
  '25-49': { min: 25, max: 49, discount: 20, label: 'Student Group: 25 to 49 Students - 20% Discount' },
  '50-plus': { min: 50, max: Infinity, discount: 25, label: 'Student Group: 50+ Students - 25% Discount' }
};

function getBulkOfferKeyForCount(count) {
  const value = Number(count || 0);
  if (!Number.isInteger(value) || value < 1) return '';
  if (value <= 4) return '1-4';
  if (value <= 24) return '5-24';
  if (value <= 49) return '25-49';
  return '50-plus';
}

function normalizeStudentCountInput(input) {
  if (!input) return 0;
  const digitsOnly = String(input.value || '').replace(/\D/g, '').slice(0, 4);
  if (input.value !== digitsOnly) input.value = digitsOnly;
  return digitsOnly ? Number(digitsOnly) : 0;
}

function synchronizeBulkOfferWithStudentCount({ showError = false } = {}) {
  const bulkOffer = document.getElementById('bulkOffer');
  const studentCountInput = document.getElementById('studentCount');
  const bulkCountHelp = document.getElementById('bulkCountHelp');
  const count = normalizeStudentCountInput(studentCountInput);
  const derivedKey = getBulkOfferKeyForCount(count);

  if (derivedKey && bulkOffer) bulkOffer.value = derivedKey;

  if (bulkCountHelp) {
    if (!count) {
      bulkCountHelp.textContent = 'Enter 1–4 for the standard fee of ₹999 per student, 5–24 for 10%, 25–49 for 20%, or 50+ for 25%. The offer changes automatically.';
      bulkCountHelp.classList.remove('error');
    } else if (!derivedKey) {
      bulkCountHelp.textContent = 'Enter at least 1 student.';
      bulkCountHelp.classList.add('error');
    } else {
      bulkCountHelp.textContent = `${BULK_OFFERS[derivedKey].label} selected automatically.`;
      bulkCountHelp.classList.remove('error');
    }
  }

  if (showError && !derivedKey) {
    studentCountInput?.setCustomValidity('Please enter a whole number of at least 1 student.');
    studentCountInput?.reportValidity();
  } else {
    studentCountInput?.setCustomValidity('');
  }

  return { count, offerKey: derivedKey };
}

const EARLY_BIRD_DISCOUNT_PERCENT = 10;

function isEarlyBirdActive() {
  const earlyBirdEndDate = new Date('2026-07-12T23:59:59+05:30');
  return new Date() <= earlyBirdEndDate;
}

function applyEarlyBirdDiscount(amount, role = '') {
  if (role === 'TSI Member') return Number(amount || 0);
  if (!isEarlyBirdActive()) return Number(amount || 0);
  return Math.round(Number(amount || 0) * (100 - EARLY_BIRD_DISCOUNT_PERCENT) / 100);
}

// Crowdshaki integration removed. The application now uses the MYTH UPI
// merchant deep-link (buildMythUpiUrl) and QR generation for manual
// payment flows. Do not reintroduce Crowdshaki URLs elsewhere.


const SPONSOR_ICONS = {
  title: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 8l4.2 3L12 4l3.8 7L20 8l-1.5 9h-13L4 8z" />
      <path d="M7 20h10" />
      <circle cx="12" cy="8" r="1" />
    </svg>`,
  partnership: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M8.2 12.2l2.4 2.4a2 2 0 002.8 0l3.9-3.9" />
      <path d="M9.2 9.2l1.7-1.7a3 3 0 014.2 0l1.1 1.1" />
      <path d="M6.8 10.5L4.3 13a2.2 2.2 0 000 3.1l2.1 2.1a2.2 2.2 0 003.1 0l1.6-1.6" />
      <path d="M17.2 10.5l2.5 2.5a2.2 2.2 0 010 3.1l-2.1 2.1a2.2 2.2 0 01-3.1 0l-1.6-1.6" />
    </svg>`,
  innovation: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 20s-6.5-3.7-6.5-9a3.8 3.8 0 016.5-2.6A3.8 3.8 0 0118.5 11c0 5.3-6.5 9-6.5 9z" />
      <path d="M9 12h2l1-2.2 1.4 4.4 1-2.2H17" />
      <path d="M19 4v3M17.5 5.5h3" />
    </svg>`,
  premium: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 4h10l3 5-8 11L4 9l3-5z" />
      <path d="M4 9h16M9 4l-2 5 5 11 5-11-2-5" />
    </svg>`,
  ai: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M9 5.5A3.5 3.5 0 0115.5 7a3.5 3.5 0 01.5 6.9A3.5 3.5 0 019.2 15 3.5 3.5 0 018 8.3 3.5 3.5 0 019 5.5z" />
      <path d="M12 5v14M8.5 9.5H12M12 13h4M8.5 16H12" />
      <circle cx="7" cy="9.5" r="1" />
      <circle cx="17" cy="13" r="1" />
      <circle cx="7.5" cy="16" r="1" />
    </svg>`,
  award: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8" r="4" />
      <path d="M10.2 12l-2 8 3.8-2 3.8 2-2-8" />
      <path d="M10.2 8l1.2 1.2L14 6.8" />
    </svg>`,
  kit: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M8 7V5.8A2.8 2.8 0 0110.8 3h2.4A2.8 2.8 0 0116 5.8V7" />
      <rect x="4" y="7" width="16" height="13" rx="2.5" />
      <path d="M4 11h16M10 11v2h4v-2" />
    </svg>`,
  knowledge: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3.5 5.5A4.5 4.5 0 018 4h4v15H8a4.5 4.5 0 00-4.5 1.5v-15z" />
      <path d="M20.5 5.5A4.5 4.5 0 0016 4h-4v15h4a4.5 4.5 0 014.5 1.5v-15z" />
      <path d="M6.5 8.5H10M14 8.5h3.5M6.5 12H10M14 12h3.5" />
    </svg>`,
  technology: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
      <circle cx="12" cy="10" r="2.2" />
      <path d="M12 6.5v1.3M12 12.2v1.3M8.5 10h1.3M14.2 10h1.3M9.5 7.5l.9.9M13.6 11.6l.9.9M14.5 7.5l-.9.9M10.4 11.6l-.9.9" />
    </svg>`,
  healthcare: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 21s-7-4.3-7-10a4.2 4.2 0 017-2.7A4.2 4.2 0 0119 11c0 5.7-7 10-7 10z" />
      <path d="M7.8 12h2.2l1.2-2.5 1.8 5 1.2-2.5h2" />
    </svg>`,
  silver: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M8 3h8l1.5 5L12 12 6.5 8 8 3z" />
      <circle cx="12" cy="15" r="5" />
      <path d="M12 12.8l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3.8-1.6z" />
    </svg>`,
  associate: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="6" r="2.5" />
      <circle cx="6" cy="17" r="2.5" />
      <circle cx="18" cy="17" r="2.5" />
      <path d="M10.8 8.2L7.2 14.8M13.2 8.2l3.6 6.6M8.5 17h7" />
    </svg>`
};

const ALL_SPONSOR_PACKAGES = [
  { category: 'Premium Sponsorship Benefits', title: 'Title Sponsor', amount: 2999999, accent: '#0b8f8c', icon: SPONSOR_ICONS.title, benefits: ['Exclusive Title Branding Rights','Premium Brand Visibility Across All Platforms','High-Impact Speaking Opportunity','Premium Exhibition & Showcase Space','VIP Access & Strategic Networking','Strong Media, PR & Recognition Value'] },
  { category: 'Premium Sponsorship Benefits', title: 'Co-Title Sponsor', amount: 1999999, accent: '#9a6b00', icon: SPONSOR_ICONS.partnership, benefits: ['Prominent Co-Branding with ICAIH 2027','Speaking Opportunity in a Key Session','Premium Exhibition Stall','High-Visibility Logo Placement','Delegate Passes and VIP Networking Access'] },
  { category: 'Premium Sponsorship Benefits', title: 'Platinum Sponsor', amount: 499999, accent: '#17306f', icon: SPONSOR_ICONS.premium, benefits: ['Prominent Brand Visibility','Dedicated Exhibition Booth','Stage Recognition During the Event','Strategic Networking Access','Session-Level Visibility','Product Demonstration Opportunity'] },
  { category: 'Strategic Sponsorship Benefits', title: 'Healthcare Innovation Sponsor', amount: 999999, accent: '#0b8f8c', icon: SPONSOR_ICONS.innovation, benefits: ['Official Healthcare Innovation Sponsor Recognition','Dedicated Innovation Showcase Opportunity','Product, Service, or Clinical Solution Demonstration','Panel Participation with Industry Leaders','Premium Branding Across Conference Platforms','Strategic B2B Networking Access'] },
  { category: 'Strategic Sponsorship Benefits', title: 'AI Transformation Sponsor', amount: 499999, accent: '#9a6b00', icon: SPONSOR_ICONS.ai, benefits: ['Official AI Transformation Sponsor Recognition','AI-Focused Brand Visibility','AI Healthcare Session Visibility','AI Solution Demonstration Opportunity','Strategic Access to Healthcare Decision Makers'] },
  { category: 'Strategic Sponsorship Benefits', title: 'Gold Sponsor', amount: 299999, accent: '#17306f', icon: SPONSOR_ICONS.award, benefits: ['Official Gold Sponsor Recognition','Logo Placement on Selected Conference Materials','Exhibition Stall for Brand Promotion','Website and Digital Visibility','Delegate Participation and Networking','Promotional Material Distribution Opportunity'] },
  { category: 'Partner Benefits', title: 'Delegate Kit Sponsor', amount: 299999, accent: '#0b8f8c', icon: SPONSOR_ICONS.kit, benefits: ['Exclusive Delegate Kit Branding','Direct Brand Reach to Every Delegate','Promotional Inserts Inside Kits','High Visibility at Registration Area','Website and Brochure Recognition','Long-Lasting Brand Recall'] },
  { category: 'Partner Benefits', title: 'Knowledge Partner', amount: 199999, accent: '#9a6b00', icon: SPONSOR_ICONS.knowledge, benefits: ['Official Knowledge Partner Recognition','Academic Branding Across Conference Platforms','Research Visibility Among Academic Audiences','Association with Knowledge Sessions','Expert Contribution or Session Moderation Opportunity','Website and Brochure Logo Visibility'] },
  { category: 'Partner Benefits', title: 'Technology Partner', amount: 199999, accent: '#17306f', icon: SPONSOR_ICONS.technology, benefits: ['Official Technology Partner Recognition','Technology Showcase Opportunity','Product Demo and Solution Presentation','Brand Visibility Across Conference Platforms','Networking with Healthcare and Innovation Leaders','B2B Partnership and Collaboration Access'] },
  { category: 'Associate & Brand Visibility Benefits', title: 'Healthcare Partner', amount: 199999, accent: '#0b8f8c', icon: SPONSOR_ICONS.healthcare, benefits: ['Official Healthcare Partner Recognition','Healthcare Sector Brand Visibility','Clinical Innovation Showcase Opportunity','Exhibition Visibility for Healthcare Services','Networking with Healthcare Leaders','Website and Brochure Branding'] },
  { category: 'Associate & Brand Visibility Benefits', title: 'Silver Sponsor', amount: 99999, accent: '#9a6b00', icon: SPONSOR_ICONS.silver, benefits: ['Official Silver Sponsor Recognition','Logo Visibility in Selected Materials','Website and Brochure Branding','Event Recognition During the Conference','Delegate Entry for Sponsor Representatives'] },
  { category: 'Associate & Brand Visibility Benefits', title: 'Associate Sponsor', amount: 99999, accent: '#17306f', icon: SPONSOR_ICONS.associate, benefits: ['Official Associate Sponsor Recognition','Website Visibility in Sponsor Section','Branding in Selected Event Materials','Promotional Mention During Conference Communication','Affordable Brand Exposure to Healthcare and AI Audience'] },
  { title: 'Premium Exhibitor', amount: 39999, accent: '#8a6a00', icon: SPONSOR_ICONS.premium, benefits: ['Exhibition Booth (3m × 3m)','Spacious stall for product and service showcase','Display banners, brochures, standees, and live demos','Direct interaction with healthcare professionals and delegates','Brand visibility on ICAIH 2027 website','Company profile included in the official exhibitor directory','Two complimentary delegate passes'] },
  { title: 'Standard Exhibitor', amount: 34999, accent: '#12315f', icon: SPONSOR_ICONS.associate, benefits: ['Exhibition Booth (2m × 2m)','Dedicated stall space for showcasing products and services','Opportunity to engage directly with participants','Company information included in the exhibitor booklet','One free delegate pass for company representative','Brand exposure among healthcare professionals, students, and researchers'] },
  { title: 'Standard Pavilion', amount: 29999, accent: '#087447', icon: SPONSOR_ICONS.innovation, benefits: ['Startup showcase space','Dedicated table space in the Startup Pavilion','Present innovative healthcare and AI solutions','Startup profile included in the official conference directory','Meet potential investors and funding partners','Interact with AI experts, researchers, and industry leaders','Opportunity to demonstrate ideas and gain valuable feedback','Build collaborations for future growth'] }
];

const STALL_TIER_NAMES = ['Premium Exhibitor', 'Standard Exhibitor', 'Standard Pavilion'];
const SPONSOR_PACKAGES = ALL_SPONSOR_PACKAGES.filter(pkg => !STALL_TIER_NAMES.includes(pkg.title));
const STALL_PACKAGES = ALL_SPONSOR_PACKAGES.filter(pkg => STALL_TIER_NAMES.includes(pkg.title));
const ALL_PAYMENT_TIERS = [...SPONSOR_PACKAGES, ...STALL_PACKAGES];
const SPONSOR_FEES = ALL_PAYMENT_TIERS.reduce((fees, pkg) => {
  fees[pkg.title] = pkg.amount;
  return fees;
}, {});
let sponsorFormMode = 'sponsor';

// Sponsorship amounts are not listed on cards or in dropdowns; the payment step still shows them.

function renderSponsorPackages() {
  const grid = document.getElementById('sponsorPackagesGrid');
  if (!grid) return;

  const renderCard = (pkg) => `
    <article class="feature-panel reveal sponsor-package-card" style="--sponsor-accent:${pkg.accent};">
      <div class="sponsor-card-head">
        <span class="sponsor-card-icon" aria-hidden="true" title="${pkg.title}">${pkg.icon}</span>
        <div><h3>${pkg.title}</h3></div>
      </div>
      <ul class="sponsor-benefit-list">${pkg.benefits.map(benefit => `<li>${benefit}</li>`).join('')}</ul>
      <button class="btn secondary sponsor-card-action" type="button" data-sponsor-tier="${pkg.title}">Choose Package</button>
    </article>`;

  const categoryOrder = ['Premium Sponsorship Benefits','Strategic Sponsorship Benefits','Partner Benefits','Associate & Brand Visibility Benefits'];
  grid.innerHTML = categoryOrder.map(category => {
    const cards = SPONSOR_PACKAGES.filter(pkg => pkg.category === category).map(renderCard).join('');
    return `<section class="sponsor-category-group"><div class="sponsor-grid-heading"><span>${category}</span><p>Choose the sponsorship package that best suits your goals.</p></div><div class="sponsor-category-cards">${cards}</div></section>`;
  }).join('');

  grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  grid.querySelectorAll('[data-sponsor-tier]').forEach(btn => btn.addEventListener('click', () => openSponsorModal('sponsor', btn.dataset.sponsorTier)));
}

function getSponsorModePackages(mode = sponsorFormMode) {
  return mode === 'stall' ? STALL_PACKAGES : SPONSOR_PACKAGES;
}

function populateSponsorTierOptions(mode = sponsorFormMode, selectedTier = '') {
  const select = document.getElementById('sponsorTier');
  if (!select) return;

  const packages = getSponsorModePackages(mode);

  select.innerHTML = packages
    .map(pkg => `<option value="${pkg.title}">${pkg.title}</option>`)
    .join('');

  if (selectedTier && packages.some(pkg => pkg.title === selectedTier)) {
    select.value = selectedTier;
  } else if (packages.length) {
    select.value = packages[0].title;
  }
}

function renderStallPackages() {
  const grid = document.getElementById('stallPackagesGrid');
  if (!grid) return;

  grid.innerHTML = STALL_PACKAGES.map(pkg => `
    <article class="feature-panel reveal sponsor-package-card stall-package-card" style="--sponsor-accent:${pkg.accent};">
      <div class="sponsor-card-head">
        <span class="sponsor-card-icon" aria-hidden="true" title="${pkg.title}">${pkg.icon}</span>
        <div><h3>${pkg.title}</h3><p class="sponsor-card-amount">${formatSponsorFee(pkg.amount)}</p></div>
      </div>
      <ul class="sponsor-benefit-list">${pkg.benefits.map(benefit => `<li>${benefit}</li>`).join('')}</ul>
      <button class="btn secondary sponsor-card-action" type="button" data-stall-tier="${pkg.title}">Book This Stall</button>
    </article>`).join('');

  grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  grid.querySelectorAll('[data-stall-tier]').forEach(btn =>
    btn.addEventListener('click', () => openExhibitorModal(btn.dataset.stallTier))
  );
}

renderSponsorPackages();
renderStallPackages();
populateSponsorTierOptions();

document.getElementById('openStallModal')?.addEventListener('click', () => openExhibitorModal());

function formatINR(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

function formatSponsorFee(amount) {
  return Number(amount || 0) > 0 ? formatINR(amount) : 'Fees To Be Announced';
}

function getRegistrationPaymentDetails() {
  const role = document.getElementById('registrationRole')?.value || 'Delegate';
  const studentCountInput = document.getElementById('studentCount');
  const studentCount = normalizeStudentCountInput(studentCountInput);
  const derivedBulkOfferKey = getBulkOfferKeyForCount(studentCount);
  const bulkOfferKey = derivedBulkOfferKey || document.getElementById('bulkOffer')?.value || '1-4';

  if (role === 'Bulk Booking') {
    const offer = BULK_OFFERS[bulkOfferKey] || BULK_OFFERS['1-4'];
    const count = studentCount > 0 ? studentCount : offer.min;
    const baseTotal = count * REGISTRATION_FEES.Student;
    const discountAmount = Math.round(baseTotal * offer.discount / 100);
    const payableAmount = baseTotal - discountAmount;

    const bulkEarlyBirdActive = isEarlyBirdActive();
    const bulkDiscountPercent = bulkEarlyBirdActive ? Math.max(offer.discount, EARLY_BIRD_DISCOUNT_PERCENT) : offer.discount;
    const finalDiscountAmount = Math.round(baseTotal * bulkDiscountPercent / 100);
    const finalPayableAmount = baseTotal - finalDiscountAmount;

    return {
      role,
      feeAmount: finalPayableAmount,
      discountPercent: bulkDiscountPercent,
      bulkOfferKey,
      bulkOffer: offer.label,
      studentCount: count,
      requiresPayment: finalPayableAmount > 0,
      earlyBirdActive: bulkEarlyBirdActive,
      note: `${offer.label}. ${count} students × ₹999. Early Bird 10% discount applies until July 12, 2026. Payable amount after discount: ${formatINR(finalPayableAmount)}.`
    };
  }

  const baseFee = Number(REGISTRATION_FEES[role] ?? 1999);

  // Online Attendee has a fixed fee and is not eligible for Early Bird discount.
  const isOnlineAttendee = role === 'Online Attendee';
  const isTSIMember = role === 'TSI Member';
  const earlyBirdActive = (isOnlineAttendee || isTSIMember) ? false : isEarlyBirdActive();
  const fee = (isOnlineAttendee || isTSIMember) ? baseFee : applyEarlyBirdDiscount(baseFee);
  const discountPercent = (!isOnlineAttendee && !isTSIMember && earlyBirdActive && baseFee > 0)
    ? EARLY_BIRD_DISCOUNT_PERCENT
    : 0;

  return {
    role,
    baseFee,
    feeAmount: fee,
    discountPercent,
    bulkOffer: '',
    studentCount: '',
    requiresPayment: fee > 0,
    earlyBirdActive,
    note: fee > 0
      ? (isOnlineAttendee
        ? `${role} registration fee: ${formatINR(baseFee)}. Early Bird offer is not applicable. Payable amount: ${formatINR(fee)}.`
        : (earlyBirdActive
          ? `${role} registration fee: ${formatINR(baseFee)}. Early Bird 10% discount applied until July 12. Payable amount: ${formatINR(fee)}.`
          : `${role} registration fee: ${formatINR(baseFee)}. Early Bird offer ended after July 12, 2026; standard fee applies.`))
      : `${role} registration - no fee required`
  };
}

function setPaymentStatus(status, message) {
  const paymentStatus = document.getElementById('paymentStatus');
  const paymentStatusText = document.getElementById('paymentStatusText');

  if (paymentStatus) paymentStatus.value = status;

  if (paymentStatusText) {
    paymentStatusText.textContent = message || '';
    paymentStatusText.classList.toggle('verified', status === 'not-required');
    paymentStatusText.classList.toggle('manual-pending', status === 'pending-verification');
  }
}

function validateManualPaymentFields(details) {
  return Boolean(details);
}

// buildCrowdshakiPaymentUrl removed — Crowdshaki payment page integration
// has been intentionally removed. For manual payments we use the merchant
// UPI deep-link produced by `buildMythUpiUrl(details, purpose)` and generate
// QR codes from that URL.

function createUpiTransactionReference(purpose = 'Payment') {
  const safePurpose = String(purpose || 'Payment').replace(/[^a-z0-9]/gi, '').slice(0, 10).toUpperCase();
  return `ICAIH${safePurpose}${Date.now()}`.slice(0, 35);
}

function buildMythUpiUrl(details, purpose = 'Registration') {
  const amount = Number(details.feeAmount || 0).toFixed(2);
  const paymentNote = `${MYTH_UPI_PAYMENT.transactionNote} - ${purpose}`;

  // Encode each value separately. Do not encode the complete UPI URL and do not
  // use URLSearchParams here because some UPI applications interpret `+` in
  // names or notes incorrectly. `%20` keeps spaces compatible across apps.
  // Match the exact merchant parameters embedded in the official IOB/BHIM QR.
  // The amount and note remain dynamic for each website registration.
  const query = [
    `ver=${encodeURIComponent(MYTH_UPI_PAYMENT.version)}`,
    `pa=${encodeURIComponent(MYTH_UPI_PAYMENT.upiId)}`,
    `pn=${encodeURIComponent(MYTH_UPI_PAYMENT.payeeName)}`,
    `tn=${encodeURIComponent(paymentNote)}`,
    `am=${encodeURIComponent(amount)}`,
    'cu=INR',
    `mode=${encodeURIComponent(MYTH_UPI_PAYMENT.mode)}`,
    `purpose=${encodeURIComponent(MYTH_UPI_PAYMENT.purposeCode)}`,
    `orgid=${encodeURIComponent(MYTH_UPI_PAYMENT.organizationId)}`,
    'sign=',
    `mc=${encodeURIComponent(MYTH_UPI_PAYMENT.merchantCode)}`
  ].join('&');

  return `upi://pay?${query}`;
}

const UPI_ANDROID_APPS = [
  {
    id: 'gpay',
    name: 'Google Pay',
    packageName: 'com.google.android.apps.nbu.paisa.user'
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    packageName: 'com.phonepe.app'
  },
  {
    id: 'paytm',
    name: 'Paytm',
    packageName: 'net.one97.paytm'
  },
  {
    id: 'bhim',
    name: 'BHIM',
    packageName: 'in.org.npci.upiapp'
  }
];

let pendingUpiPayment = null;

function isAndroidDevice() {
  return /Android/i.test(navigator.userAgent || '');
}

function getUpiQuery(upiUrl) {
  return String(upiUrl || '').replace(/^upi:\/\/pay\?/, '');
}

function buildAndroidIntentUrl(upiUrl, app) {
  const query = getUpiQuery(upiUrl);
  const genericUpiFallback = encodeURIComponent(upiUrl);

  // Paytm supports its own payment deep-link scheme. Using it avoids Chrome
  // redirecting an installed Paytm app to the Play Store.
  if (app.id === 'paytm') {
    return `paytmmp://pay?${query}`;
  }

  // BHIM does not consistently resolve package-specific Chrome intents on
  // every Android build. Use the standard UPI payment URI instead, which
  // prevents an incorrect Play Store redirect and preserves the exact amount.
  // Android will open BHIM directly when it is the default UPI handler;
  // otherwise it will show the installed UPI-app chooser.
  if (app.id === 'bhim') {
    return upiUrl;
  }

  return `intent://pay?${query}#Intent;scheme=upi;package=${app.packageName};S.browser_fallback_url=${genericUpiFallback};end`;
}

function closeUpiAppChooser() {
  const chooser = document.getElementById('upiAppChooser');
  if (chooser) {
    chooser.classList.remove('open');
    chooser.setAttribute('aria-hidden', 'true');
  }
  pendingUpiPayment = null;
}

function launchUpiApp(appId) {
  if (!pendingUpiPayment) return;

  const { upiUrl, messageId } = pendingUpiPayment;
  const app = UPI_ANDROID_APPS.find(item => item.id === appId);

  if (!app) return;

  if (isAndroidDevice()) {
    // Use the standard UPI scheme with the selected app package. This opens the
    // installed app directly and preserves the exact dynamic amount and payee details.
    window.location.assign(buildAndroidIntentUrl(upiUrl, app));
  } else {
    showMessage(messageId, 'UPI app payments must be opened from an Android phone.', 'error');
    return;
  }

  if (messageId) {
    showMessage(
      messageId,
      app
        ? (app.id === 'bhim'
          ? 'Opening the UPI payment screen. Select BHIM if Android shows the app chooser.'
          : `Opening ${app.name} directly with the selected amount.`)
        : 'Opening the selected UPI application.',
      ''
    );
  }

  closeUpiAppChooser();
}

function openUpiAppChooser({ upiUrl, amount, purpose, messageId }) {
  pendingUpiPayment = { upiUrl, amount, purpose, messageId };

  const chooser = document.getElementById('upiAppChooser');
  const amountText = document.getElementById('upiChooserAmount');
  const purposeText = document.getElementById('upiChooserPurpose');

  if (!chooser) {
    window.location.href = upiUrl;
    return;
  }

  if (amountText) amountText.textContent = formatINR(amount);
  if (purposeText) purposeText.textContent = purpose || 'ICAIH 2027 Payment';

  chooser.classList.add('open');
  chooser.setAttribute('aria-hidden', 'false');
}

document.addEventListener('click', event => {
  const appButton = event.target.closest('[data-upi-app]');
  if (appButton) {
    launchUpiApp(appButton.dataset.upiApp);
    return;
  }

  if (event.target.matches('[data-close-upi-chooser]')) {
    closeUpiAppChooser();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeUpiAppChooser();
});

function buildDynamicQrImageUrl(details, purpose = 'Registration') {
  const upiUrl = buildMythUpiUrl(details, purpose);
  const qrParams = new URLSearchParams({
    size: '260x260',
    margin: '10',
    data: upiUrl
  });
  return `https://api.qrserver.com/v1/create-qr-code/?${qrParams.toString()}`;
}

function openManualUpiPayment() {
  const form = document.getElementById('registrationForm');
  const details = getRegistrationPaymentDetails();

  if (!details.requiresPayment) {
    setPaymentStatus(
      'not-required',
      'No payment is required for this category. You can submit the registration directly.'
    );
    return;
  }

  if (form && !validatePhoneFields(form, 'registrationMessage')) return;

  const formData = form ? new FormData(form) : new FormData();
  const normalizedFields = getNormalizedRegistrationFields(formData);

  if (!normalizedFields.name || !normalizedFields.email || !normalizedFields.phone || !normalizedFields.organization) {
    showMessage(
      'registrationMessage',
      'Please fill Name, Email, Phone, and Organization before opening the payment page.',
      'error'
    );
    return;
  }

  showMessage(
    'registrationMessage',
    `Opening the secure UPI payment flow for ${formatINR(details.feeAmount)}. Complete the payment, then return and submit the registration form.`,
    ''
  );

  // Open the UPI deep-link (MYTH merchant) using the existing chooser logic.
  const upiUrl = buildMythUpiUrl(details, 'Registration');
  openUpiAppChooser({ upiUrl, amount: details.feeAmount, purpose: 'Registration', messageId: 'registrationMessage' });
}
function updateRegistrationPaymentUI({ keepPayment = false } = {}) {
  if (!document.getElementById('registrationRole')) return;
  const role = document.getElementById('registrationRole')?.value || 'Delegate';
  const bulkBox = document.getElementById('bulkBookingBox');
  const studentCount = document.getElementById('studentCount');
  const openUpiBtn = document.getElementById('openUpiBtn');
  const studentIdNotice = document.getElementById('studentIdNotice');
  const studentIdConfirmed = document.getElementById('studentIdConfirmed');
  const isStudentRegistration = role === 'Student' || role === 'Bulk Booking';

  if (bulkBox) bulkBox.hidden = role !== 'Bulk Booking';
  if (studentCount) studentCount.required = role === 'Bulk Booking';
  if (studentIdNotice) studentIdNotice.hidden = !isStudentRegistration;
  if (studentIdConfirmed) {
    studentIdConfirmed.required = isStudentRegistration;
    if (!isStudentRegistration) studentIdConfirmed.checked = false;
  }


  if (role === 'Bulk Booking') synchronizeBulkOfferWithStudentCount();

  const details = getRegistrationPaymentDetails();

  const feeAmount = document.getElementById('feeAmount');
  const discountPercent = document.getElementById('discountPercent');
  const selectedFeeText = document.getElementById('selectedFeeText');
  const selectedFeeNote = document.getElementById('selectedFeeNote');
  const earlyBirdStatus = document.getElementById('earlyBirdStatus');
  const paymentQrText = document.getElementById('paymentQrText');
  const paymentQrImage = document.getElementById('paymentQrImage');
  const paymentQrBox = document.querySelector('.payment-qr-box');

  if (feeAmount) feeAmount.value = details.feeAmount;
  if (discountPercent) discountPercent.value = details.discountPercent;

  if (selectedFeeText) {
    selectedFeeText.textContent = details.requiresPayment ? formatINR(details.feeAmount) : 'No Fee';
  }

  if (selectedFeeNote) {
    selectedFeeNote.textContent = details.note;
  }

  if (earlyBirdStatus) {
    if (role === 'Bulk Booking') {
      earlyBirdStatus.textContent = details.bulkOfferKey === '1-4'
        ? 'Standard student fee applied: ₹999 per student for 1–4 students. No Early Bird discount is applied.'
        : 'Student bulk-booking discount is available. Early Bird 10% discount applies until July 12, 2026.';
      earlyBirdStatus.classList.remove('expired');
    } else if (details.earlyBirdActive && details.requiresPayment) {
      earlyBirdStatus.textContent = 'Early Bird offer active: 10% discount is automatically applied through July 12, 2026.';
      earlyBirdStatus.classList.remove('expired');
    } else if (details.requiresPayment) {
      earlyBirdStatus.textContent = 'Standard registration fee applies after July 12, 2026.';
      earlyBirdStatus.classList.add('expired');
    } else {
      earlyBirdStatus.textContent = '';
      earlyBirdStatus.classList.remove('expired');
    }
  }

  if (paymentQrBox) paymentQrBox.hidden = !details.requiresPayment;
  if (openUpiBtn) openUpiBtn.disabled = !details.requiresPayment;

  if (!details.requiresPayment) {
    setPaymentStatus(
      'not-required',
      'No payment is required for this category. You can submit the registration directly.'
    );
  } else {
    if (!keepPayment) {
      setPaymentStatus(
        'pending-verification',
        'Complete the payment securely, then submit the form.'
      );
    }
  }

  if (paymentQrText) {
    paymentQrText.textContent = `Pay ${formatINR(details.feeAmount)} through the secure UPI/Razorpay page using Google Pay, PhonePe, Paytm, BHIM, cards, or net banking.`;
  }

  if (paymentQrImage && details.requiresPayment) {
    paymentQrImage.src = buildDynamicQrImageUrl(details);
    paymentQrImage.alt = `ICAIH 2027 secure payment QR code for ${formatINR(details.feeAmount)}`;
    paymentQrImage.title = `Scan to open the secure payment flow for ${formatINR(details.feeAmount)}`;
  }
}

document.getElementById('registrationRole')?.addEventListener('change', () => updateRegistrationPaymentUI());

document.getElementById('studentCount')?.addEventListener('input', event => {
  normalizeStudentCountInput(event.currentTarget);
  synchronizeBulkOfferWithStudentCount();
  updateRegistrationPaymentUI();
});

document.getElementById('studentCount')?.addEventListener('blur', () => {
  synchronizeBulkOfferWithStudentCount({ showError: true });
});

document.getElementById('bulkOffer')?.addEventListener('change', event => {
  const studentCountInput = document.getElementById('studentCount');
  const count = normalizeStudentCountInput(studentCountInput);
  const expectedKey = getBulkOfferKeyForCount(count);
  if (expectedKey) {
    event.currentTarget.value = expectedKey;
  } else {
    const selected = BULK_OFFERS[event.currentTarget.value];
    if (selected && studentCountInput) studentCountInput.value = String(selected.min);
  }
  synchronizeBulkOfferWithStudentCount();
  updateRegistrationPaymentUI();
});

['name', 'fullName', 'participantName', 'email', 'emailAddress', 'phone', 'organization'].forEach(fieldName => {
  document.querySelector(`[name="${fieldName}"]`)?.addEventListener('input', () => {
    updateRegistrationPaymentUI({ keepPayment: true });
  });
});


document.getElementById('openUpiBtn')?.addEventListener('click', openManualUpiPayment);

updateRegistrationPaymentUI();

/* =========================================================
   NAME FIELD VALIDATION
   Only letters and spaces allowed
   Works for Registration, Contact, and Sponsor forms
   ========================================================= */

function allowOnlyLetters(input) {
  input.addEventListener('input', function () {
    this.value = this.value.replace(/[^A-Za-z\s]/g, '');
  });

  input.addEventListener('keypress', function (event) {
    if (!/[A-Za-z\s]/.test(event.key)) {
      event.preventDefault();
    }
  });

  input.addEventListener('paste', function (event) {
    event.preventDefault();

    const pastedText = (event.clipboardData || window.clipboardData).getData('text');
    const cleanedText = pastedText.replace(/[^A-Za-z\s]/g, '');

    document.execCommand('insertText', false, cleanedText);
  });
}

document.querySelectorAll(
  'input[name="name"], input[name="fullName"], input[name="participantName"], input[name="contactPerson"]'
).forEach(allowOnlyLetters);

/* ── Registration field normalization ── */
function getNormalizedRegistrationFields(formData) {
  const name =
    formData.get('name') ||
    formData.get('fullName') ||
    formData.get('participantName') ||
    '';

  const email =
    formData.get('email') ||
    formData.get('emailAddress') ||
    '';

  const phone =
    formData.get('phone') ||
    formData.get('phoneNumber') ||
    formData.get('mobile') ||
    formData.get('mobileNumber') ||
    '';

  const organization =
    formData.get('organization') ||
    formData.get('institution') ||
    formData.get('company') ||
    formData.get('college') ||
    formData.get('hospital') ||
    '';

  return {
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone).trim(),
    organization: String(organization).trim()
  };
}

function applyNormalizedRegistrationFields(formData, normalizedFields) {
  formData.set('name', normalizedFields.name);
  formData.set('email', normalizedFields.email);
  formData.set('phone', normalizedFields.phone);
  formData.set('organization', normalizedFields.organization);
}

/* ── Generic JSON submit ── */
async function submitJsonForm(form, url, messageId) {
  if (!validatePhoneFields(form, messageId)) {
    return { ok: false };
  }

  const data = Object.fromEntries(new FormData(form).entries());

  showMessage(messageId, 'Submitting…', '');

  try {
    const response = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || 'Submission failed.');
    }

    showMessage(messageId, result.message || 'Submitted successfully.', 'ok');
    form.reset();

    return { ok: true, result, data };
  } catch (error) {
    showMessage(messageId, error.message || 'Unable to submit. Please try again.', 'error');
    return { ok: false };
  }
}

/* ════════════════════════════════════════════════════════════════
   SPONSOR MODAL
   ════════════════════════════════════════════════════════════════ */

function openSponsorModal(mode = 'sponsor', selectedTier = '') {
  sponsorFormMode = mode === 'stall' ? 'stall' : 'sponsor';
  const modal = document.getElementById('sponsorModal');
  if (!modal) return;

  const modalTitle = document.getElementById('sponsorModalTitle');
  const modalKicker = document.getElementById('sponsorModalKicker');
  const tierLabel = document.getElementById('sponsorTierLabel');
  const selectedFeeLabel = document.getElementById('sponsorSelectedFeeLabel');
  const paymentHeading = document.getElementById('sponsorPaymentHeading');
  const submitBtn = document.getElementById('sponsorSubmitBtn');
  const formTypeInput = document.getElementById('sponsorInquiryType');
  const instructionsTitle = document.getElementById('sponsorPaymentInstructionsTitle');
  const instructionStep1 = document.getElementById('sponsorInstructionStep1');
  const instructionStep5 = document.getElementById('sponsorInstructionStep5');
  const instructionStep6 = document.getElementById('sponsorInstructionStep6');
  const instructionStep7 = document.getElementById('sponsorInstructionStep7');
  const instructionStep8 = document.getElementById('sponsorInstructionStep8');
  const instructionAlert = document.getElementById('sponsorInstructionAlert');

  populateSponsorTierOptions(sponsorFormMode, selectedTier);

  if (formTypeInput) formTypeInput.value = sponsorFormMode;

  if (sponsorFormMode === 'stall') {
    if (modalKicker) modalKicker.textContent = 'Stall / Exhibitor Booking';
    if (modalTitle) modalTitle.textContent = 'Book Stall Space';
    if (tierLabel) tierLabel.innerHTML = 'Stall / Exhibitor Tier <b class="required-star">*</b>';
    if (selectedFeeLabel) selectedFeeLabel.textContent = 'Selected Stall Fee';
    if (paymentHeading) paymentHeading.textContent = 'Secure Stall Payment';
    if (submitBtn) submitBtn.textContent = 'Submit Stall Booking';
    if (instructionsTitle) instructionsTitle.textContent = 'Stall Booking & Payment Instructions';
    if (instructionStep1) instructionStep1.textContent = 'Fill in all the required stall or exhibitor booking details.';
    if (instructionStep5) instructionStep5.textContent = 'After the payment is successful, return to this stall booking form.';
    if (instructionStep6) instructionStep6.innerHTML = 'Click <strong>Submit Stall Booking</strong> to complete your booking. <strong>This step is mandatory.</strong>';
    if (instructionStep7) instructionStep7.innerHTML = 'Your stall booking details will not be submitted to the admin unless you click <strong>Submit Stall Booking</strong>.';
    if (instructionStep8) instructionStep8.textContent = 'If you complete the payment but do not submit the stall booking form, your booking will remain incomplete. Keep your payment receipt or transaction ID for verification.';
    if (instructionAlert) instructionAlert.innerHTML = '<strong>Important:</strong> Payment alone does not complete your stall booking. You must return to this form and click <strong>Submit Stall Booking</strong>.';
  } else {
    if (modalKicker) modalKicker.textContent = 'Sponsor Inquiry';
    if (modalTitle) modalTitle.textContent = 'Become a Sponsor';
    if (tierLabel) tierLabel.innerHTML = 'Sponsorship Tier <b class="required-star">*</b>';
    if (selectedFeeLabel) selectedFeeLabel.textContent = 'Selected Sponsor Fee';
    if (paymentHeading) paymentHeading.textContent = 'Secure Sponsor Payment';
    if (submitBtn) submitBtn.textContent = 'Submit Sponsor Inquiry';
    if (instructionsTitle) instructionsTitle.textContent = 'Sponsorship & Payment Instructions';
    if (instructionStep1) instructionStep1.textContent = 'Fill in all the required sponsorship details.';
    if (instructionStep5) instructionStep5.textContent = 'After the payment is successful, return to this sponsorship form.';
    if (instructionStep6) instructionStep6.innerHTML = 'Click <strong>Submit Sponsor Inquiry</strong> to complete your request. <strong>This step is mandatory.</strong>';
    if (instructionStep7) instructionStep7.innerHTML = 'Your sponsorship details will not be submitted to the admin unless you click <strong>Submit Sponsor Inquiry</strong>.';
    if (instructionStep8) instructionStep8.textContent = 'If you complete the payment but do not submit the sponsorship form, your request will remain incomplete. Keep your payment receipt or transaction ID for verification.';
    if (instructionAlert) instructionAlert.innerHTML = '<strong>Important:</strong> Payment alone does not complete your sponsorship request. You must return to this form and click <strong>Submit Sponsor Inquiry</strong>.';
  }

  const eventInfoEl = modal.querySelector('.success-event-info');

  if (eventInfoEl) {
    eventInfoEl.innerHTML = `
      <div><span>Date</span><strong>${EVENT_INFO.date}</strong></div>
      <div><span>Time</span><strong>${EVENT_INFO.time}</strong></div>
      <div><span>Venue</span><strong>${EVENT_INFO.venue}</strong></div>
      <div><span>Email</span><strong><a href="${EVENT_INFO.emailHref}" target="_blank" rel="noopener">${EVENT_INFO.email}</a></strong></div>
    `;
  }

  updateSponsorPaymentUI();
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSponsorModal() {
  const modal = document.getElementById('sponsorModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('openSponsorModal')?.addEventListener('click', () => openSponsorModal('sponsor'));

document.querySelectorAll('.footer-sponsor-open').forEach(btn => {
  btn.addEventListener('click', () => openSponsorModal('sponsor'));
});

document.getElementById('closeSponsorModal')?.addEventListener('click', closeSponsorModal);

document.getElementById('sponsorModal')?.addEventListener('click', e => {
  if (e.target.id === 'sponsorModal') closeSponsorModal();
});

/* ── Exhibitor modal (reuses the sponsor modal design + submit flow) ── */
function populateExhibitorPackageOptions(selectedTier = '') {
  const select = document.getElementById('exhibitorStallPackage');
  if (!select) return;

  select.innerHTML = '<option value="" aria-label="Choose a stall package"></option>' + STALL_PACKAGES
    .map(pkg => `<option value="${pkg.title}">${pkg.title} – ${formatSponsorFee(pkg.amount)}</option>`)
    .join('');

  if (selectedTier && STALL_PACKAGES.some(pkg => pkg.title === selectedTier)) {
    select.value = selectedTier;
  }
}

function getExhibitorPaymentDetails() {
  const tier = document.getElementById('exhibitorStallPackage')?.value || '';
  const pkg = STALL_PACKAGES.find(p => p.title === tier);
  const feeAmount = pkg ? Number(pkg.amount || 0) : 0;

  return {
    sponsorTier: tier,
    feeAmount,
    requiresPayment: feeAmount > 0
  };
}

function buildExhibitorDynamicQrImageUrl(details) {
  const upiUrl = buildMythUpiUrl(details, 'Exhibitor');
  const qrParams = new URLSearchParams({
    size: '260x260',
    margin: '10',
    data: upiUrl
  });
  return `https://api.qrserver.com/v1/create-qr-code/?${qrParams.toString()}`;
}

function setExhibitorPaymentStatus(status, message) {
  const paymentStatus = document.getElementById('exhibitorPaymentStatus');
  const paymentStatusText = document.getElementById('exhibitorPaymentStatusText');

  if (paymentStatus) paymentStatus.value = status;

  if (paymentStatusText) {
    paymentStatusText.textContent = message || '';
    paymentStatusText.classList.toggle('manual-pending', status === 'pending-verification');
  }
}

function updateExhibitorFeeUI() {
  const details = getExhibitorPaymentDetails();
  const pkg = STALL_PACKAGES.find(p => p.title === details.sponsorTier);

  const feeAmount = document.getElementById('exhibitorFeeAmount');
  const feeText = document.getElementById('exhibitorSelectedFeeText');
  const feeNote = document.getElementById('exhibitorSelectedFeeNote');
  const paymentQrText = document.getElementById('exhibitorPaymentQrText');
  const paymentQrImage = document.getElementById('exhibitorPaymentQrImage');
  const openPaymentBtn = document.getElementById('openExhibitorPaymentBtn');

  if (feeAmount) feeAmount.value = details.feeAmount;

  if (feeText) feeText.textContent = pkg ? formatSponsorFee(pkg.amount) : 'Select Stall Package';
  if (feeNote) {
    feeNote.textContent = pkg
      ? `${pkg.title} stall booking fee — pay the exact amount and submit the form with your UTR number.`
      : 'Select a stall package to view the fee.';
  }

  if (openPaymentBtn) openPaymentBtn.disabled = !details.requiresPayment;

  if (paymentQrText) {
    paymentQrText.textContent = details.requiresPayment
      ? `Scan and pay exactly ${formatINR(details.feeAmount)} for ${details.sponsorTier}.`
      : 'Select a stall package to view fee details.';
  }

  if (paymentQrImage && details.requiresPayment) {
    paymentQrImage.src = buildExhibitorDynamicQrImageUrl(details);
    paymentQrImage.alt = `ICAIH 2027 secure payment QR code for ${formatINR(details.feeAmount)}`;
    paymentQrImage.title = `Scan to pay ${formatINR(details.feeAmount)} for ${details.sponsorTier}`;
  }

  setExhibitorPaymentStatus(
    'pending-verification',
    details.requiresPayment
      ? 'Complete the payment, enter your UTR number, then submit the form.'
      : 'Select a package and complete payment on the secure payment page.'
  );
}

function openExhibitorPaymentPage() {
  const details = getExhibitorPaymentDetails();

  if (!details.sponsorTier || !details.requiresPayment) {
    showMessage('exhibitorMessage', 'Please select a stall package before opening the payment page.', 'error');
    document.getElementById('exhibitorStallPackage')?.focus();
    return;
  }

  showMessage(
    'exhibitorMessage',
    `Opening the secure UPI payment flow for ${formatINR(details.feeAmount)}. Complete the payment, then return and submit the form.`,
    ''
  );

  const upiUrl = buildMythUpiUrl(details, 'Exhibitor');
  openUpiAppChooser({ upiUrl, amount: details.feeAmount, purpose: 'Exhibitor', messageId: 'exhibitorMessage' });
}

function openExhibitorModal(selectedTier = '') {
  const modal = document.getElementById('exhibitorModal');
  if (!modal) return;

  populateExhibitorPackageOptions(selectedTier);
  updateExhibitorFeeUI();
  showMessage('exhibitorMessage', '', '');

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeExhibitorModal() {
  const modal = document.getElementById('exhibitorModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function normalizeIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

document.querySelectorAll('.footer-exhibitor-open').forEach(btn => {
  btn.addEventListener('click', () => openExhibitorModal());
});

document.getElementById('closeExhibitorModal')?.addEventListener('click', closeExhibitorModal);

document.getElementById('exhibitorModal')?.addEventListener('click', e => {
  if (e.target.id === 'exhibitorModal') closeExhibitorModal();
});

document.getElementById('exhibitorStallPackage')?.addEventListener('change', updateExhibitorFeeUI);
document.getElementById('exhibitorStallPackage')?.addEventListener('input', updateExhibitorFeeUI);

document.getElementById('openExhibitorPaymentBtn')?.addEventListener('click', openExhibitorPaymentPage);

document.getElementById('exhibitorForm')?.addEventListener('input', e => {
  if (e.target.classList?.contains('field-error')) e.target.classList.remove('field-error');
});

document.getElementById('exhibitorForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;

  const requiredFields = [
    ['companyName', 'Company / organization name'],
    ['contactPerson', 'Contact person name'],
    ['email', 'Email'],
    ['phone', 'Mobile number'],
    ['sponsorTier', 'Stall package'],
    ['productsServices', 'Products / services to exhibit']
  ];

  for (const [name, label] of requiredFields) {
    const field = form.querySelector(`[name="${name}"]`);
    if (!field || !String(field.value || '').trim()) {
      field?.classList.add('field-error');
      field?.focus({ preventScroll: false });
      showMessage('exhibitorMessage', `${label} is required.`, 'error');
      return;
    }
  }

  const email = String(form.email.value || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    form.email.classList.add('field-error');
    form.email.focus({ preventScroll: false });
    showMessage('exhibitorMessage', 'Please enter a valid email address.', 'error');
    return;
  }

  const mobile = normalizeIndianMobile(form.phone.value);
  if (!/^\d{10}$/.test(mobile)) {
    form.phone.classList.add('field-error');
    form.phone.focus({ preventScroll: false });
    showMessage('exhibitorMessage', 'Please enter a valid 10 digit mobile number (+91 prefix allowed).', 'error');
    return;
  }

  const utrNumber = String(form.utrNumber?.value || '').replace(/\D/g, '');
  if (!/^\d{12}$/.test(utrNumber)) {
    form.utrNumber?.classList.add('field-error');
    form.utrNumber?.focus({ preventScroll: false });
    showMessage('exhibitorMessage', 'Please enter the 12 digit UPI Transaction ID / UTR number.', 'error');
    return;
  }

  const formData = new FormData(form);
  formData.set('utrNumber', utrNumber);
  formData.set('phone', mobile);
  const selectedPkg = STALL_PACKAGES.find(pkg => pkg.title === formData.get('sponsorTier'));
  formData.set('feeAmount', String(selectedPkg ? selectedPkg.amount : 0));
  formData.set('paymentStatus', 'pending-verification');

  const submitButton = document.getElementById('exhibitorSubmitBtn');
  const originalSubmitText = submitButton ? submitButton.textContent : '';

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
  }

  showMessage('exhibitorMessage', 'Submitting exhibitor request…', '');

  try {
    const response = await fetch(`${API_BASE}/api/sponsor-inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData.entries()))
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || 'Exhibitor request failed.');
    }

    const submittedData = Object.fromEntries(formData.entries());
    const submittedRefId = result.refId || result.id || `ICAIH-${Date.now().toString(36).toUpperCase()}`;

    showMessage('exhibitorMessage', result.message || 'Exhibitor request submitted successfully.', 'ok');

    form.reset();
    updateExhibitorFeeUI();
    closeExhibitorModal();
    await waitForSuccessPopup();

    openSubmissionSuccessModal({
      tag: 'Exhibitor Request Submitted',
      title: 'Exhibitor Request Received!',
      body: 'Thank you for your interest in exhibiting at <strong>ICAIH 2027</strong>. Your exhibitor request has been received successfully.',
      details: [
        { label: 'Company Name', value: submittedData.companyName },
        { label: 'Contact Person', value: submittedData.contactPerson },
        { label: 'Email', value: submittedData.email },
        { label: 'Stall Package', value: submittedData.sponsorTier },
        { label: 'Stall Fee', value: formatINR(submittedData.feeAmount) },
        { label: 'UPI Transaction ID', value: submittedData.utrNumber },
        { label: 'Payment Status', value: 'Pending Verification' },
        { label: 'Registration ID', value: submittedRefId },
        { label: 'Status', value: 'Received Successfully' }
      ],
      note: 'Your exhibitor request has been saved. Your payment will be verified by the ICAIH team, who will contact you regarding stall allocation and setup instructions.'
    });
  } catch (error) {
    showMessage('exhibitorMessage', error.message || 'Unable to submit. Please try again.', 'error');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalSubmitText || 'Submit Exhibitor Request';
    }
  }
});


/* ════════════════════════════════════════════════════════════════
   SPONSOR PAYMENT FLOW
   ════════════════════════════════════════════════════════════════ */

let sponsorPaymentPageShared = false;

function getSponsorPaymentDetails() {
  const sponsorTier = document.getElementById('sponsorTier')?.value || '';
  const feeAmount = Number(SPONSOR_FEES[sponsorTier] || 0);

  return {
    sponsorTier,
    feeAmount,
    requiresPayment: feeAmount > 0,
    note: sponsorTier
      ? `${sponsorTier} ${sponsorFormMode === 'stall' ? 'stall booking fee' : 'sponsorship fee'}: ${formatSponsorFee(feeAmount)}.${feeAmount > 100000 ? ' UPI apps usually limit a single payment to about ₹1,00,000. If your payment is declined, submit this form and our team will contact you to arrange payment.' : ''}`
      : sponsorFormMode === 'stall' ? 'Select a stall / exhibitor tier to view the fee.' : 'Select a sponsorship tier to view the fee.'
  };
}

function setSponsorPaymentStatus(status, message) {
  const paymentStatus = document.getElementById('sponsorPaymentStatus');
  const paymentStatusText = document.getElementById('sponsorPaymentStatusText');

  if (paymentStatus) paymentStatus.value = status;

  if (paymentStatusText) {
    paymentStatusText.textContent = message || '';
    paymentStatusText.classList.toggle('verified', status === 'not-required');
    paymentStatusText.classList.toggle('manual-pending', status === 'pending-verification');
  }
}

function resetSponsorPaymentState() {
  setSponsorPaymentStatus(
    'pending-verification',
    'Select a package and complete payment on the secure payment page.'
  );
}

function getNormalizedSponsorFields(formData) {
  return {
    companyName: String(formData.get('companyName') || '').trim(),
    contactPerson: String(formData.get('contactPerson') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    phone: String(formData.get('phone') || '').trim()
  };
}

function buildSponsorPaymentUrl(details) {
  // Sponsor Crowdshaki URL builder removed. Use the MYTH UPI deep-link
  // generator (`buildMythUpiUrl`) for sponsor payment QR and direct UPI opens.
  return '';
}

function buildSponsorDynamicQrImageUrl(details) {
  const upiUrl = buildMythUpiUrl(details, 'Sponsorship');
  const qrParams = new URLSearchParams({
    size: '260x260',
    margin: '10',
    data: upiUrl
  });
  return `https://api.qrserver.com/v1/create-qr-code/?${qrParams.toString()}`;
}

function validateSponsorPaymentFields(details, showError = false) {
  if (!details.sponsorTier) {
    if (showError) {
      showMessage('sponsorMessage', 'Please select a sponsorship or stall tier.', 'error');
      document.getElementById('sponsorTier')?.focus();
    }
    return false;
  }

  return true;
}

function updateSponsorPaymentUI({ keepPayment = false } = {}) {
  const details = getSponsorPaymentDetails();

  const feeAmount = document.getElementById('sponsorFeeAmount');
  const selectedFeeText = document.getElementById('sponsorSelectedFeeText');
  const selectedFeeNote = document.getElementById('sponsorSelectedFeeNote');
  const paymentQrText = document.getElementById('sponsorPaymentQrText');
  const paymentQrImage = document.getElementById('sponsorPaymentQrImage');
  const openPaymentBtn = document.getElementById('openSponsorPaymentBtn');

  if (feeAmount) feeAmount.value = details.feeAmount;

  if (selectedFeeText) {
    selectedFeeText.textContent = details.sponsorTier ? formatSponsorFee(details.feeAmount) : 'Select Tier';
  }

  if (selectedFeeNote) {
    selectedFeeNote.textContent = details.note;
  }

  if (openPaymentBtn) openPaymentBtn.disabled = !details.requiresPayment;

  if (!keepPayment) resetSponsorPaymentState();

  if (paymentQrText) {
    paymentQrText.textContent = details.requiresPayment
      ? `Pay ${formatINR(details.feeAmount)} through the secure UPI/Razorpay payment page.`
      : details.sponsorTier
        ? `Fees for ${details.sponsorTier} are being finalised. No payment is needed right now — submit your inquiry below and our team will share the payment link once the fee is confirmed.`
        : 'Select a sponsorship or stall tier to view fee details.';
  }

  if (paymentQrImage && details.requiresPayment) {
    paymentQrImage.src = buildSponsorDynamicQrImageUrl(details);
    paymentQrImage.alt = `ICAIH 2027 secure payment QR code for ${formatINR(details.feeAmount)}`;
    paymentQrImage.title = `Scan to open the secure payment flow for ${formatINR(details.feeAmount)}`;
  }

  if (details.requiresPayment) {
    if (!keepPayment) {
      setSponsorPaymentStatus(
        'pending-verification',
        'Complete the payment securely, then submit the form.'
      );
    } else {
      validateSponsorPaymentFields(details, false);
    }
  }
}

function openSponsorPaymentPage() {
  const form = document.getElementById('sponsorForm');
  const details = getSponsorPaymentDetails();

  if (!details.sponsorTier) {
    showMessage('sponsorMessage', `Please select a ${sponsorFormMode === 'stall' ? 'stall / exhibitor tier' : 'sponsorship tier'} before opening the payment page.`, 'error');
    document.getElementById('sponsorTier')?.focus();
    return;
  }

  if (form && !validatePhoneFields(form, 'sponsorMessage')) return;

  const fields = getNormalizedSponsorFields(new FormData(form));

  if (!fields.companyName || !fields.contactPerson || !fields.email || !fields.phone) {
    showMessage(
      'sponsorMessage',
      'Please fill Company Name, Contact Person, Email, and Phone before opening the payment page.',
      'error'
    );
    return;
  }

  showMessage(
    'sponsorMessage',
    `Opening the secure UPI payment flow for ${formatINR(details.feeAmount)}. Complete the payment securely, then return and submit the form.`,
    ''
  );

  const upiUrl = buildMythUpiUrl(details, 'Sponsorship');
  openUpiAppChooser({ upiUrl, amount: details.feeAmount, purpose: 'Sponsorship', messageId: 'sponsorMessage' });
}

document.getElementById('sponsorTier')?.addEventListener('input', () => updateSponsorPaymentUI());
document.getElementById('sponsorTier')?.addEventListener('change', () => updateSponsorPaymentUI());

['companyName', 'contactPerson', 'email', 'phone'].forEach(fieldName => {
  document.querySelector(`#sponsorForm [name="${fieldName}"]`)?.addEventListener('input', () => {
    updateSponsorPaymentUI({ keepPayment: true });
  });
});


document.getElementById('openSponsorPaymentBtn')?.addEventListener('click', openSponsorPaymentPage);


updateSponsorPaymentUI();

/* ════════════════════════════════════════════════════════════════
   REGISTRATION SUCCESS MODAL
   ════════════════════════════════════════════════════════════════ */

function openSuccessModal(formData, refId, emailStatus) {
  const modal = document.getElementById('successModal');
  if (!modal) return;

  const detailsEl = document.getElementById('successDetails');

  if (detailsEl) {
    const rows = [
      ['Name', formData.name],
      ['Email', formData.email],
      ['Phone', formData.phone],
      ['Organization', formData.organization],
      ['Role', formData.role || 'Delegate'],
      ['Category', formData.category || 'General']
    ];


    rows.push(
      ['Paid Amount', formatINR(formData.feeAmount)],
      ['Registration ID', refId || '—'],
      ['Payment Status', formData.paymentStatus || '—']
    );

    if (formData.utrNumber) {
      rows.push(['UTR Number', formData.utrNumber]);
    }

    detailsEl.innerHTML = rows.map(([label, value]) => `
      <div class="detail-row">
        <span>${label}:</span>
        <span>${value || '—'}</span>
      </div>
    `).join('');
  }

  const passBox = document.getElementById('successPass');
  if (passBox) {
    passBox.hidden = !formData.passQrUrl;
    if (formData.passQrUrl) {
      document.getElementById('successPassQr').src = formData.passQrUrl;
      document.getElementById('successPassId').textContent = refId;
    }
  }

  const noteEl = document.getElementById('successEmailStatus');

  if (noteEl) {
    noteEl.textContent =
      emailStatus ||
      'Registration saved successfully.';
  }

  const eventInfoEl = modal.querySelector('.success-event-info');

  if (eventInfoEl) {
    eventInfoEl.innerHTML = `
      <div><span>Date</span><strong>${EVENT_INFO.date}</strong></div>
      <div><span>Time</span><strong>${EVENT_INFO.time}</strong></div>
      <div><span>Venue</span><strong>${EVENT_INFO.venue}</strong></div>
      <div><span>Email</span><strong><a href="${EVENT_INFO.emailHref}" target="_blank" rel="noopener">${EVENT_INFO.email}</a></strong></div>
    `;
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSuccessModal() {
  const modal = document.getElementById('successModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('closeSuccessModal')?.addEventListener('click', closeSuccessModal);

document.getElementById('successModal')?.addEventListener('click', e => {
  if (e.target.id === 'successModal') closeSuccessModal();
});

function escapeSuccessText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function openSubmissionSuccessModal(config = {}) {
  const modal = document.getElementById('submissionSuccessModal');
  if (!modal) return;

  const tag = document.getElementById('submissionSuccessTag');
  const title = document.getElementById('submissionSuccessTitle');
  const body = document.getElementById('submissionSuccessBody');
  const details = document.getElementById('submissionSuccessDetails');
  const note = document.getElementById('submissionSuccessNote');

  if (tag) tag.textContent = config.tag || 'Form Submitted';
  if (title) title.textContent = config.title || 'Submission Received Successfully!';
  if (body) body.innerHTML = config.body || 'Thank you. Your form has been received successfully.';
  if (note) note.textContent = config.note || 'Your details have been saved. The ICAIH 2027 team will contact you if further information is required.';

  // Competitions are held on another day and at another place than the conference.
  const info = config.preConference ? PRE_CONFERENCE_INFO : EVENT_INFO;
  modal.querySelectorAll('.success-event-info > div').forEach(row => {
    const label = row.querySelector('span')?.textContent;
    if (label === 'Date') row.querySelector('strong').textContent = info.date;
    if (label === 'Venue') row.querySelector('strong').textContent = info.venue;
    if (label === 'Time') row.hidden = !info.time;
  });

  const rows = Array.isArray(config.details) ? config.details : [];
  if (details) {
    details.innerHTML = rows
      .filter(row => row && row.value !== undefined && row.value !== null && String(row.value).trim())
      .map(row => `<div class="detail-row"><span>${escapeSuccessText(row.label)}:</span><strong>${escapeSuccessText(row.value)}</strong></div>`)
      .join('');
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSubmissionSuccessModal() {
  const modal = document.getElementById('submissionSuccessModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('closeSubmissionSuccessModal')?.addEventListener('click', closeSubmissionSuccessModal);
document.getElementById('submissionSuccessModal')?.addEventListener('click', event => {
  if (event.target.id === 'submissionSuccessModal') closeSubmissionSuccessModal();
});

function openCompetitionClosedModal() {
  openSubmissionSuccessModal({
    tag: 'Research paper submission is closed.',
    title: 'Research paper submission is closed.',
    body: `
      <p>Research paper submission for ICAIH 2027 closed on 10 January 2027. Other competitions and conference registration are still open.</p>
      <p>Thank you for your interest and support.</p>
    `,
    details: [],
    note: 'Thank you for your interest and support.'
  });
}

function resetRegistrationFormState(form) {
  form.reset();
  form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea, select').forEach(field => {
    if (!field.readOnly && field.type !== 'hidden') field.value = '';
  });
  form.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(field => {
    field.checked = false;
  });
  form.querySelectorAll('.registration-other-field').forEach(field => {
    field.hidden = true;
    const control = field.querySelector('input, select, textarea');
    if (control) control.value = '';
  });
  form.querySelectorAll('.field-error').forEach(field => field.classList.remove('field-error'));
  phoneOtp.reset?.();
  showMessage('registrationMessage', '', '');
  showRegistrationStep(0, { scroll: false });
  updateRegistrationPaymentUI();
}

function resetApplicationFormState(form, applicationType = 'pre-conference-competition') {
  form.reset();
  form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea').forEach(field => {
    if (!field.readOnly && field.type !== 'hidden') field.value = '';
  });
  form.querySelectorAll('input[type="file"]').forEach(field => { field.value = ''; });
  form.querySelectorAll('.field-error').forEach(field => field.classList.remove('field-error'));
  clearPaperFiles();
  showMessage('applicationMessage', '', '');
  setApplicationType(applicationType);
    syncPreConferenceSubmissionTitle();
  updateApplicationFileMailLinks();
}

/* ── ICAIH & MEDUSYNAPSE 2027 registration wizard ── */
const REGISTRATION_WIZARD_VERSION = 'icaih-medusynapse-2027';
const registrationForm = document.getElementById('registrationForm');
const registrationSteps = registrationForm
  ? Array.from(registrationForm.querySelectorAll('.registration-step'))
  : [];
let currentRegistrationStep = 0;

// Fee configuration
const FEES = {
  ug: 1000,
  pg: 1500,
  nursing: 500,
  faculty: 2000,
  workshop: 750,
  paperIndividual: 2000,
  paperTeam: 2500
};

// Participant category → fee group mapping
const UG_STUDENT_CATEGORIES = new Set([
  'School Student',
  'UG Medical Student (MBBS / BDS / AYUSH)',
  'Intern / CRRI',
  'Engineering / Technology Student'
]);

const PG_STUDENT_CATEGORIES = new Set([
  'PG Medical Student'
]);

const NURSING_PARAMEDICAL_CATEGORIES = new Set([
  'Nursing / Allied Health Student',
  'Nurse / Allied Health Professional'
]);

function getCategoryFeeInfo(category) {
  if (UG_STUDENT_CATEGORIES.has(category)) return { label: 'UG student (any stream)', fee: FEES.ug };
  if (PG_STUDENT_CATEGORIES.has(category)) return { label: 'PG student (any stream)', fee: FEES.pg };
  if (NURSING_PARAMEDICAL_CATEGORIES.has(category)) return { label: 'Nursing / Paramedical', fee: FEES.nursing };
  return { label: 'Faculty & Research Scholars', fee: FEES.faculty };
}

// Mobile OTP. The server says whether it is switched on; if it is off, the form works without it.
const phoneOtp = { enabled: false, phone: '', token: '' };

function isRegistrationPhoneVerified(digits) {
  return !phoneOtp.enabled || Boolean(phoneOtp.token && phoneOtp.phone === digits);
}

function getRegistrationFieldValue(field) {
  const choiceName = field.dataset.choiceGroup;

  if (choiceName) {
    // Check if it's a checkbox group (multiple checkboxes) or radio group
    const firstInput = field.querySelector(`input[name="${CSS.escape(choiceName)}"]`);
    if (firstInput && firstInput.type === 'checkbox') {
      const checked = Array.from(
        field.querySelectorAll(`input[name="${CSS.escape(choiceName)}"]:checked`)
      );
      // Return non-empty string if any checkbox is checked
      return checked.length > 0 ? 'checked' : '';
    }
    
    const checked = Array.from(
      field.querySelectorAll(`input[name="${CSS.escape(choiceName)}"]:checked`)
    );
    return checked.map(input => input.value).join(' | ');
  }

  const control = field.querySelector(
    'input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea'
  );
  return control ? String(control.value || '').trim() : '';
}

function isRegistrationCheckboxChecked(field) {
  const choiceName = field.dataset.choiceGroup;
  if (!choiceName) return false;
  
  const firstInput = field.querySelector(`input[name="${CSS.escape(choiceName)}"]`);
  if (firstInput && firstInput.type === 'checkbox') {
    return field.querySelector(`input[name="${CSS.escape(choiceName)}"]:checked`) !== null;
  }
  return false;
}

function setRegistrationFieldError(field, hasError, message = '') {
  field.classList.toggle('field-error', hasError);
  
  // Add or update error message element
  let errorEl = field.querySelector('.field-error-message');
  if (!errorEl) {
    errorEl = document.createElement('small');
    errorEl.className = 'field-error-message';
    field.appendChild(errorEl);
  }
  errorEl.textContent = message;
  
  if (!hasError) {
    errorEl.textContent = '';
  }
}

function validateRegistrationField(field) {
  const required = field.dataset.required === 'true';
  const value = getRegistrationFieldValue(field);
  const validator = field.dataset.validate;
  const choiceName = field.dataset.choiceGroup;
  let valid = true;
  let errorMessage = '';
  let isCheckboxGroup = false;

  // Check if field is hidden (should not validate hidden fields)
  if (field.hidden) {
    setRegistrationFieldError(field, false);
    return true;
  }

  // Handle required checkbox groups (like Declaration)
  if (choiceName) {
    const firstInput = field.querySelector(`input[name="${CSS.escape(choiceName)}"]`);
    if (firstInput && firstInput.type === 'checkbox') {
      isCheckboxGroup = true;
      if (required) {
        const checked = field.querySelectorAll(`input[name="${CSS.escape(choiceName)}"]:checked`);
        if (checked.length === 0) {
          valid = false;
          errorMessage = 'This field is required';
        }
      }
    }
  }

  // Only check value if not a checkbox group
  if (!isCheckboxGroup && required && !value) {
    valid = false;
    errorMessage = 'This field is required';
  }

  if (value && validator === 'email') {
    valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!valid) errorMessage = 'Enter a valid email';
  }

  if (value && validator === 'phone') {
    let digits = value.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    valid = /^\d{10}$/.test(digits);
    if (!valid) errorMessage = 'Enter a valid 10-digit phone number';
    else if (!isRegistrationPhoneVerified(digits)) {
      valid = false;
      errorMessage = 'Please verify this mobile number with the OTP';
    }
  }

  // Not attending is only possible with a competition or a workshop
  if (value.startsWith('No') && validator === 'attendance'
    && !registrationForm.querySelector('input[name="medusynapseCompetitions"]:checked, input[name="icaihCompetitions"]:checked, input[name="researchPaper"]:checked, input[name="workshops"]:checked, input[name="ccareWorkshop"]:checked')) {
    valid = false;
    errorMessage = 'Choose a competition at the top of the form or a workshop below, or select Yes';
  }

  // Check for placeholder in select/dropdown
  if (required && value && !isCheckboxGroup) {
    const control = field.querySelector('select');
    if (control && (value === '' || value === 'Select' || value === 'Choose' || control.selectedOptions[0]?.disabled)) {
      valid = false;
      errorMessage = 'Please select an option';
    }
  }

  setRegistrationFieldError(field, !valid, errorMessage);
  return valid;
}

function findInvalidRegistrationField(step) {
  let invalidField = null;

  step.querySelectorAll('.registration-field').forEach(field => {
    // Skip hidden fields
    if (field.hidden || field.closest('[data-ccare-panel][hidden]')) return;
    
    if (!invalidField && !validateRegistrationField(field)) {
      invalidField = field;
    }
  });

  return invalidField;
}

function focusRegistrationField(field) {
  const control = field.querySelector('input, select, textarea');
  control?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  control?.focus();
}

function validateRegistrationStep(stepIndex) {
  const step = registrationSteps[stepIndex];
  if (!step) return true;

  const invalidField = findInvalidRegistrationField(step);
  if (!invalidField) {
    showMessage('registrationMessage', '', '');
    return true;
  }

  // Show specific error message for the invalid field
  const errorEl = invalidField.querySelector('.field-error-message');
  const errorMessage = errorEl?.textContent || `${invalidField.dataset.label || 'This field'} is required or invalid.`;
  
  showMessage('registrationMessage', errorMessage, 'error');
  focusRegistrationField(invalidField);
  return false;
}

function calculateRegistrationFee() {
  if (!registrationForm) return { registrationFee: 0, conferenceFee: 0, conferenceLabel: 'Conference fee', paperFee: 0, paperLabel: 'Research paper fee', workshopFee: 0, totalFee: 0, workshopCount: 0 };
  
  // Get participant category
  const categoryField = registrationForm.querySelector('.registration-field[data-label="Participant Category"]');
  const category = getRegistrationFieldValue(categoryField);
  
  // Conference attendance, research paper and workshops are charged
  // separately. All competitions are free.
  const attending = document.getElementById('regAttending')?.value || '';
  const categoryFeeInfo = getCategoryFeeInfo(category);
  const conferenceFee = attending.startsWith('Yes') ? categoryFeeInfo.fee : 0;
  let conferenceLabel = 'Conference fee (answer Yes or No above)';
  if (attending) conferenceLabel = conferenceFee ? `Conference fee (${categoryFeeInfo.label})` : 'Conference fee (not attending)';

  const hasPaper = Boolean(registrationForm.querySelector('input[name="researchPaper"]:checked'));
  const isTeam = (document.getElementById('regA03Type')?.value || '').startsWith('Team');
  const paperFee = hasPaper ? (isTeam ? FEES.paperTeam : FEES.paperIndividual) : 0;
  const paperLabel = hasPaper ? `Research paper fee (${isTeam ? 'Team' : 'Individual'})` : 'Research paper fee';
  const registrationFee = conferenceFee + paperFee;
  
  // Get workshop count
  const workshopField = registrationForm.querySelector('.registration-field[data-label="Workshops"]');
  const workshopCount = workshopField 
    ? workshopField.querySelectorAll('input[name="workshops"]:checked').length 
    : 0;
  const workshopFee = workshopCount * FEES.workshop;
  
  const hasCcare = Boolean(registrationForm.querySelector('input[name="ccareWorkshop"]:checked'));
  const ccareFee = hasCcare ? Number(registrationForm.querySelector('input[name="ccareCategory"]:checked')?.dataset.fee || 0) : 0;

  const totalFee = registrationFee + workshopFee + ccareFee;

  return { hasCcare, ccareFee, registrationFee, workshopFee, totalFee, workshopCount, conferenceFee, conferenceLabel, paperFee, paperLabel };
}

function updateFeeSummary(suffix = '') {
  const fees = calculateRegistrationFee();
  const regFeeLabelEl = document.getElementById(`registrationFeeLabel${suffix}`);
  const regFeeEl = document.getElementById(`registrationFee${suffix}`);
  const workshopCountEl = document.getElementById(`workshopCount${suffix}`);
  const workshopFeeEl = document.getElementById(`workshopFee${suffix}`);
  const totalFeeEl = document.getElementById(`totalFee${suffix}`);
  const feeAmountEl = document.getElementById('feeAmount');
  
  if (regFeeLabelEl) regFeeLabelEl.textContent = `${fees.conferenceLabel}:`;
  if (regFeeEl) regFeeEl.textContent = `₹${fees.conferenceFee}`;
  const paperLabelEl = document.getElementById(`paperFeeLabel${suffix}`);
  const paperFeeEl = document.getElementById(`paperFee${suffix}`);
  if (paperLabelEl) paperLabelEl.textContent = `${fees.paperLabel}:`;
  if (paperFeeEl) paperFeeEl.textContent = `₹${fees.paperFee}`;
  if (workshopCountEl) workshopCountEl.textContent = fees.workshopCount;
  if (workshopFeeEl) workshopFeeEl.textContent = `₹${fees.workshopFee}`;
  const ccareRow = document.getElementById(`ccareFeeRow${suffix}`);
  if (ccareRow) {
    ccareRow.hidden = !fees.hasCcare;
    document.getElementById(`ccareFee${suffix}`).textContent = fees.ccareFee ? `₹${fees.ccareFee}` : 'Choose your fee';
  }
  if (totalFeeEl) totalFeeEl.textContent = `₹${fees.totalFee}`;
  if (feeAmountEl) feeAmountEl.value = fees.totalFee;
}

function showRegistrationStep(stepIndex, { scroll = true } = {}) {
  if (!registrationSteps.length) return;

  currentRegistrationStep = Math.max(0, Math.min(stepIndex, registrationSteps.length - 1));

  registrationSteps.forEach((step, index) => {
    const active = index === currentRegistrationStep;
    step.classList.toggle('is-active', active);
    step.hidden = !active;
  });

  document.querySelectorAll('#registrationProgress .registration-progress-step').forEach(button => {
    const stepNumber = Number(button.dataset.registrationStep || 0);
    button.classList.toggle('is-active', stepNumber === currentRegistrationStep);
    button.classList.toggle('done', stepNumber < currentRegistrationStep);
    button.setAttribute('aria-current', stepNumber === currentRegistrationStep ? 'step' : 'false');
  });

  if (scroll) {
    registrationForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function collectRegistrationAnswers(form) {
  return Array.from(form.querySelectorAll('.registration-field'))
    .map(field => {
      if (field.classList.contains('registration-other-field') && field.hasAttribute('hidden')) {
        return null;
      }

      const choiceName = field.dataset.choiceGroup;
      // Topic boxes of competitions that are not selected are hidden: never send an old answer from them
      const unusedTopic = Boolean(field.closest('[data-topic-for][hidden], [data-ccare-panel][hidden]'));
      let value = '';

      if (unusedTopic) {
        value = '-';
      } else if (choiceName) {
        const firstInput = field.querySelector(`input[name="${CSS.escape(choiceName)}"]`);
        if (firstInput && firstInput.type === 'checkbox') {
          // For checkbox groups, return the actual checkbox values
          // Join every selected value so no competition, conference or workshop is lost
          const allChecked = Array.from(
            field.querySelectorAll(`input[name="${CSS.escape(choiceName)}"]:checked`)
          );
          value = allChecked.map(input => input.value).join(' | ') || '-';
        } else {
          // For radio groups, join multiple values
          const checked = Array.from(
            field.querySelectorAll(`input[name="${CSS.escape(choiceName)}"]:checked`)
          );
          value = checked.map(input => input.value).join(' | ') || '-';
        }
      } else {
        value = getRegistrationFieldValue(field) || '-';
      }

      return {
        section: field.dataset.section || '',
        label: field.dataset.label || '',
        value
      };
    })
    .filter(Boolean);
}

function resolveRegistrationChoice(answers, label) {
  const main = answers.find(item => item.label === label)?.value || '';
  if (main !== 'Other') return main;
  return answers.find(item => item.label === `${label} – Other`)?.value && answers.find(item => item.label === `${label} – Other`).value !== '-'
    ? answers.find(item => item.label === `${label} – Other`).value
    : 'Other';
}

function buildRegistrationPayload(form) {
  const answers = collectRegistrationAnswers(form);
  const normalizedFields = getNormalizedRegistrationFields(new FormData(form));
  const fees = calculateRegistrationFee();

  // Check if user is trying to register for workshops only (no conference selected)
  const conferences = answers.find(item => item.label === 'Which conference(s) are you registering for?')?.value || '';
  const workshops = answers.find(item => item.label === 'Workshops')?.value || '';
  
  if (!conferences && workshops) {
    throw new Error('Conference registration is mandatory to attend workshops.');
  }

  return {
    registrationVersion: REGISTRATION_WIZARD_VERSION,
    name: normalizedFields.name,
    email: normalizedFields.email,
    phone: normalizedFields.phone,
    organization: normalizedFields.organization,
    phoneVerificationToken: phoneOtp.token,
    participantCategory: resolveRegistrationChoice(answers, 'Participant Category'),
    conferences: conferences,
    conferenceRoles: answers.find(item => item.label === 'Your role at the conference')?.value || '',
    workshops: workshops,
    feeAmount: fees.totalFee,
    workshopCount: fees.workshopCount,
    registrationFee: fees.registrationFee,
    workshopFee: fees.workshopFee,
    formData: answers
  };
}

async function submitRegistrationWizard(event) {
  event.preventDefault();
  if (!registrationForm) return;

  // Validate all steps before submitting
  let invalidStep = -1;
  for (let i = 0; i < registrationSteps.length; i++) {
    if (findInvalidRegistrationField(registrationSteps[i])) {
      invalidStep = i;
      break;
    }
  }
  
  if (invalidStep !== -1) {
    showRegistrationStep(invalidStep);
    const invalidField = findInvalidRegistrationField(registrationSteps[invalidStep]);
    if (invalidField) {
      const errorEl = invalidField.querySelector('.field-error-message');
      const errorMessage = errorEl?.textContent || `${invalidField.dataset.label || 'This field'} is required or invalid.`;
      showMessage('registrationMessage', errorMessage, 'error');
      focusRegistrationField(invalidField);
    }
    return;
  }

  const fees = calculateRegistrationFee();
  
  // If fee is 0, submit directly
  if (fees.totalFee === 0) {
    await doSubmitRegistration();
    return;
  }

  // Otherwise, open payment popup
  openPaymentPopup({
    context: 'registration',
    lines: [
      fees.conferenceFee && [`${fees.conferenceLabel}:`, `₹${fees.conferenceFee}`],
      fees.paperFee && [`${fees.paperLabel}:`, `₹${fees.paperFee}`],
      fees.workshopFee && [`Workshops (${fees.workshopCount} × ₹${FEES.workshop}):`, `₹${fees.workshopFee}`],
      fees.ccareFee && ['CCARE ECG & ABG workshop:', `₹${fees.ccareFee}`]
    ].filter(Boolean),
    total: fees.totalFee,
    submitLabel: 'I have paid – Submit Registration',
    upiNote: 'ICAIH%202027%20Registration',
    onSubmit: () => {
      const utrHidden = document.getElementById('utrNumber');
      const paymentUtr = document.getElementById('paymentUtr');
      if (utrHidden) utrHidden.value = paymentUtr ? paymentUtr.value.trim() : '';
      doSubmitRegistration();
    }
  });
}

const ENTRY_MAX_BYTES = 15 * 1024 * 1024;

function entryFileProblem(file) {
  if (!file) return 'Please choose your PDF file.';
  if (!/\.pdf$/i.test(file.name)) return 'Please choose a PDF file.';
  if (file.size > ENTRY_MAX_BYTES) return 'The file is larger than 15 MB. Please choose a smaller PDF.';
  return '';
}

async function uploadEntryFile({ entryType, registrationId, email, file }) {
  const data = new FormData();
  data.append('entryType', entryType);
  data.append('registrationId', registrationId);
  data.append('email', email);
  data.append('entryFile', file);
  const response = await fetch(`${API_BASE}/api/entries`, { method: 'POST', body: data });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'The file could not be uploaded.');
  return result;
}

// Essay and poster files chosen in the Topics step, for the selected competitions only.
function chosenEntryFiles() {
  return Array.from(document.querySelectorAll('[data-entry-file]'))
    .filter(input => input.files?.[0] && !input.closest('[data-topic-for]')?.hidden)
    .map(input => ({ entryType: input.dataset.entryFile, file: input.files[0] }));
}

function initEntryUpload() {
  document.querySelectorAll('[data-entry-file]').forEach(input => input.addEventListener('change', () => {
    const problem = input.files?.[0] ? entryFileProblem(input.files[0]) : '';
    const help = input.parentElement.querySelector('.entry-file-error') || input.insertAdjacentElement('afterend', document.createElement('small'));
    help.className = 'entry-file-error';
    help.setAttribute('role', 'alert');
    help.textContent = problem;
    if (problem) input.value = '';
  }));

  const form = document.getElementById('entryUploadForm');
  if (!form) return;
  const message = document.getElementById('entryUploadMessage');
  const show = (text, state = '') => { message.textContent = text; message.dataset.state = state; };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const { entryType, registrationId, email, entryFile } = form.elements;
    const file = entryFile.files[0];
    if (!entryType.value || !registrationId.value.trim() || !email.value.trim()) return show('Please fill in all the boxes.', 'error');
    const problem = entryFileProblem(file);
    if (problem) return show(problem, 'error');
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    show('Uploading… please wait.');
    try {
      const result = await uploadEntryFile({ entryType: entryType.value, registrationId: registrationId.value.trim(), email: email.value.trim(), file });
      form.reset();
      show(`${result.message} We have saved it as ${result.fileName}.`, 'ok');
    } catch (error) {
      show(error instanceof TypeError ? 'Could not connect. Please check your internet and try again.' : error.message, 'error');
    } finally {
      button.disabled = false;
    }
  });
}
initEntryUpload();

async function doSubmitRegistration() {
  const entryFiles = chosenEntryFiles();
  const payload = buildRegistrationPayload(registrationForm);
  
  // Add UTR if payment popup was used
  const utrInput = document.getElementById('utrNumber');
  if (utrInput && utrInput.value) {
    payload.utrNumber = utrInput.value;
  }

  const submitButton = document.getElementById('registrationSubmitBtn');
  const originalSubmitText = submitButton ? submitButton.textContent : '';

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
  }

  showMessage('registrationMessage', 'Submitting registration…', '');

  try {
    const response = await fetch(`${API_BASE}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (result.code === 'PHONE_NOT_VERIFIED') {
        phoneOtp.reset?.();
        await phoneOtp.refresh?.();
        showRegistrationStep(0);
      }
      throw new Error(result.message || 'Registration failed.');
    }

    const refId = result?.id || result?.ref_id || result?.registrationId || 'ICAIH-' + Date.now().toString(36).toUpperCase();
    const modalData = {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      organization: payload.organization,
      role: payload.participantCategory || 'Delegate / Participant',
      category: 'ICAIH 2027 & MEDUSYNAPSE 2027',
      feeAmount: String(result.feeAmount || payload.feeAmount || 0),
      paymentStatus: result.paymentStatus || 'pending',
      utrNumber: payload.utrNumber || '',
      passQrUrl: result.passQrUrl || ''
    };

    let uploadNote = '';
    if (entryFiles.length && result?.id) {
      showMessage('registrationMessage', 'Registration received. Uploading your file…', 'ok');
      const failed = [];
      for (const entry of entryFiles) {
        try {
          await uploadEntryFile({ ...entry, registrationId: result.id, email: payload.email });
        } catch (_) {
          failed.push(entry.entryType);
        }
      }
      uploadNote = failed.length
        ? ` Your ${failed.join(' and ')} file was not uploaded. Please upload it again below in “Upload your essay or poster” with your Registration ID ${result.id}.`
        : ' Your file is uploaded.';
    }

    showMessage('registrationMessage', 'Registration received. Opening confirmation in 3 seconds…', 'ok');
    await waitForSuccessPopup();
    openSuccessModal(modalData, refId, result.emailStatus);
    resetRegistrationFormState(registrationForm);
    showMessage('registrationMessage', (result.message || 'Registration submitted successfully.') + uploadNote, 'ok');
  } catch (error) {
    showMessage('registrationMessage', error.message || 'Unable to submit. Please try again.', 'error');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalSubmitText || 'Submit Registration';
    }
  }
}

let paymentContext = 'registration';
let paymentAfterSubmit = null;

function openPaymentPopup(options = {}) {
  const modal = document.getElementById('paymentModal');
  if (!modal) return;

  const {
    lines = [],
    total = 0,
    context = 'registration',
    submitLabel = 'I have paid – Submit Registration',
    upiNote = 'ICAIH%202027%20Registration',
    onSubmit = null
  } = options;

  paymentContext = context;
  paymentAfterSubmit = onSubmit;

  // Update fee breakdown rows
  const rowsContainer = document.getElementById('paymentFeeRows');
  if (rowsContainer) {
    rowsContainer.innerHTML = '';
    lines.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'payment-fee-row';
      const labelEl = document.createElement('span');
      labelEl.textContent = label;
      const valueEl = document.createElement('span');
      valueEl.textContent = value;
      row.appendChild(labelEl);
      row.appendChild(valueEl);
      rowsContainer.appendChild(row);
    });
  }

  document.getElementById('paymentTotalFee').textContent = `₹${total}`;
  document.getElementById('paymentExactAmount').textContent = `₹${total}`;

  // Update UPI link for mobile
  const upiLink = `upi://pay?pa=zhagaram@idbi&pn=ZHAGARAM&mc=8398&am=${total}&cu=INR&tn=${upiNote}`;
  const payButton = document.getElementById('payWithUpiApp');
  if (payButton) {
    payButton.href = upiLink;
  }

  // Update submit button label
  const submitBtn = document.getElementById('submitAfterPayment');
  if (submitBtn) submitBtn.textContent = submitLabel;

  // Clear UTR input and error
  const utrInput = document.getElementById('paymentUtr');
  const utrError = document.getElementById('paymentUtrError');
  if (utrInput) {
    utrInput.value = '';
    utrInput.classList.remove('error');
  }
  if (utrError) {
    utrError.textContent = '';
  }

  // Show modal
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closePaymentPopup() {
  const modal = document.getElementById('paymentModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  paymentAfterSubmit = null;

  // Untick declaration checkbox (registration flow only)
  if (paymentContext === 'registration') {
    const declarationCheckbox = registrationForm?.querySelector('input[name="declaration"]');
    if (declarationCheckbox) {
      declarationCheckbox.checked = false;
    }
  }
}

function validateUtr(utr) {
  // UTR must be exactly 12 digits
  return /^\d{12}$/.test(utr);
}

function initPaymentPopup() {
  const modal = document.getElementById('paymentModal');
  if (!modal) return;

  // Close button
  const closeBtn = document.getElementById('closePaymentModal');
  if (closeBtn) {
    closeBtn.addEventListener('click', closePaymentPopup);
  }

  // Cancel button
  const cancelBtn = document.getElementById('cancelPayment');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', closePaymentPopup);
  }

  // Copy UPI ID button
  const copyBtn = document.getElementById('copyUpiId');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const upiId = 'zhagaram@idbi';
      navigator.clipboard.writeText(upiId).then(() => {
        const copyText = document.getElementById('copyUpiIdText');
        if (copyText) {
          copyText.textContent = 'Copied ✓';
          setTimeout(() => {
            copyText.textContent = 'Copy';
          }, 2000);
        }
      });
    });
  }

  // Submit after payment button
  const submitBtn = document.getElementById('submitAfterPayment');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const utrInput = document.getElementById('paymentUtr');
      const utrError = document.getElementById('paymentUtrError');
      const utr = utrInput ? utrInput.value.trim() : '';

      if (!validateUtr(utr)) {
        if (utrInput) utrInput.classList.add('error');
        if (utrError) utrError.textContent = 'Please enter a valid 12-digit UTR number';
        return;
      }

      // Clear error and save UTR
      if (utrInput) utrInput.classList.remove('error');
      if (utrError) utrError.textContent = '';

      // Close modal and run the pending submit
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      const callback = paymentAfterSubmit;
      paymentAfterSubmit = null;
      if (typeof callback === 'function') {
        callback();
      }
    });
  }

  // UTR input validation on input
  const utrInput = document.getElementById('paymentUtr');
  if (utrInput) {
    utrInput.addEventListener('input', () => {
      // Allow only digits
      utrInput.value = utrInput.value.replace(/\D/g, '');
      
      // Clear error if valid
      if (validateUtr(utrInput.value)) {
        utrInput.classList.remove('error');
        const utrError = document.getElementById('paymentUtrError');
        if (utrError) utrError.textContent = '';
      }
    });
  }
}

function initRegistrationWizard() {
  if (!registrationForm || !registrationSteps.length) return;

  showRegistrationStep(0, { scroll: false });

  // Handle submit button click manually (changed from type="submit" to type="button")
  const submitButton = document.getElementById('registrationSubmitBtn');
  if (submitButton) {
    submitButton.addEventListener('click', (e) => {
      e.preventDefault();
      submitRegistrationWizard(e);
    });
  }

  registrationForm.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA' && event.target.type !== 'submit') {
      event.preventDefault();
    }
  });

  registrationForm.querySelectorAll('.registration-next').forEach(button => {
    button.addEventListener('click', () => {
      const step = button.closest('.registration-step');
      const nextIndex = Number(button.dataset.nextStep ?? currentRegistrationStep + 1);
      const stepIndex = registrationSteps.indexOf(step);
      if (stepIndex !== -1 && validateRegistrationStep(stepIndex)) {
        showRegistrationStep(nextIndex);
      }
    });
  });

  registrationForm.querySelectorAll('.registration-prev').forEach(button => {
    button.addEventListener('click', () => {
      showRegistrationStep(currentRegistrationStep - 1);
    });
  });

  document.querySelectorAll('#registrationProgress .registration-progress-step').forEach(button => {
    button.addEventListener('click', () => {
      const targetStep = Number(button.dataset.registrationStep || 0);
      
      // Allow going back freely
      if (targetStep < currentRegistrationStep) {
        showRegistrationStep(targetStep);
        return;
      }
      
      // Going forward: validate all steps up to the target
      let canProceed = true;
      for (let i = currentRegistrationStep; i < targetStep; i++) {
        if (!validateRegistrationStep(i)) {
          canProceed = false;
          break;
        }
      }
      
      if (canProceed) {
        showRegistrationStep(targetStep);
      }
    });
  });

  const syncOtherFields = () => {
    registrationForm.querySelectorAll('.registration-other-field').forEach(field => {
      const ownerName = field.dataset.otherFor;
      const ownerValue = registrationForm.querySelector(`input[name="${CSS.escape(ownerName)}"]:checked`)?.value
        || registrationForm.querySelector(`select[name="${CSS.escape(ownerName)}"]`)?.value
        || '';
      field.hidden = ownerValue !== 'Other';
    });
  };

  registrationForm.querySelectorAll('input[type="radio"], select').forEach(control => {
    control.addEventListener('change', syncOtherFields);
  });
  syncOtherFields();

  // Update fee summary when participant category or workshops change
  const updateFees = () => {
    updateFeeSummary();
    updateFeeSummary('Declaration');
  };

  const categoryField = registrationForm.querySelector('.registration-field[data-label="Participant Category"]');
  if (categoryField) {
    categoryField.querySelectorAll('input[name="participantCategory"]').forEach(input => {
      input.addEventListener('change', updateFees);
    });
  }

  const workshopField = registrationForm.querySelector('.registration-field[data-label="Workshops"]');
  if (workshopField) {
    workshopField.querySelectorAll('input[name="workshops"]').forEach(input => {
      input.addEventListener('change', updateFees);
    });
  }

  // CCARE workshop: its details and fee choice open when it is selected.
  const ccareBox = registrationForm.querySelector('input[name="ccareWorkshop"]');
  if (ccareBox) {
    const updateCcare = () => {
      registrationForm.querySelector('[data-ccare-panel]').hidden = !ccareBox.checked;
      updateFees();
    };
    registrationForm.addEventListener('change', event => {
      if (['ccareWorkshop', 'ccareCategory'].includes(event.target.name)) updateCcare();
    });
    registrationForm.addEventListener('reset', () => setTimeout(updateCcare));
    updateCcare();
  }

  // Initialize fee summary on page load
  updateFees();

  // Clear field errors on input/change
  const clearFieldError = (field) => {
    if (field.classList.contains('field-error')) {
      validateRegistrationField(field);
    }
  };

  registrationForm.querySelectorAll('.registration-field').forEach(field => {
    const inputs = field.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
      input.addEventListener('input', () => clearFieldError(field));
      input.addEventListener('change', () => clearFieldError(field));
    });
  });

}

function initPhoneOtp() {
  const box = document.getElementById('phoneOtp');
  const phoneInput = document.getElementById('regMobile');
  if (!box || !phoneInput) return;

  const sendButton = document.getElementById('sendPhoneOtp');
  const entry = document.getElementById('phoneOtpEntry');
  const codeInput = document.getElementById('phoneOtpCode');
  const verifyButton = document.getElementById('verifyPhoneOtp');
  const message = document.getElementById('phoneOtpMessage');
  const field = phoneInput.closest('.registration-field');
  let timer = null;
  let sentTo = '';
  let busy = false;

  const readPhone = () => {
    let digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    return digits;
  };
  const say = (text, state = '') => {
    message.textContent = text;
    message.dataset.state = state;
  };
  const stopTimer = label => {
    clearInterval(timer);
    timer = null;
    sendButton.disabled = false;
    sendButton.textContent = label;
  };
  const startTimer = seconds => {
    clearInterval(timer);
    const until = Date.now() + seconds * 1000;
    const tick = () => {
      const left = Math.ceil((until - Date.now()) / 1000);
      if (left <= 0) {
        stopTimer('Send OTP again');
        return;
      }
      sendButton.disabled = true;
      sendButton.textContent = `Send again in ${left}s`;
    };
    timer = setInterval(tick, 1000);
    tick();
  };
  const post = async (path, body) => {
    let response;
    try {
      response = await fetch(`${API_BASE}/api/otp/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch {
      throw new Error('Could not connect. Please check your internet and try again.');
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(result.message || 'Please try again.'), { retryAfter: result.retryAfter });
    return result;
  };

  phoneOtp.reset = () => {
    phoneOtp.phone = '';
    phoneOtp.token = '';
    sentTo = '';
    codeInput.value = '';
    entry.hidden = true;
    sendButton.hidden = false;
    stopTimer('Send OTP');
    say('');
  };

  phoneOtp.refresh = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/otp/status`, { cache: 'no-store' });
      phoneOtp.enabled = response.ok && (await response.json()).enabled === true;
    } catch {
      phoneOtp.enabled = false; // the server still checks when the form is submitted
    }
    box.hidden = !phoneOtp.enabled;
  };

  phoneInput.addEventListener('input', () => {
    const current = readPhone();
    if ((phoneOtp.phone || sentTo) && current !== (phoneOtp.phone || sentTo)) phoneOtp.reset();
  });

  sendButton.addEventListener('click', async () => {
    const phone = readPhone();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      say('Enter a valid 10-digit Indian mobile number first.', 'error');
      phoneInput.focus();
      return;
    }
    if (busy) return;
    busy = true;
    sendButton.disabled = true;
    say('Sending OTP…');
    try {
      const result = await post('send', { phone });
      if (readPhone() !== phone) {
        phoneOtp.reset();
        return;
      }
      sentTo = phone;
      entry.hidden = false;
      codeInput.value = '';
      say(result.message || 'OTP sent.', 'ok');
      startTimer(result.retryAfter || 60);
      setRegistrationFieldError(field, false);
      codeInput.focus();
    } catch (error) {
      say(error.message, 'error');
      if (error.retryAfter) startTimer(error.retryAfter);
      else sendButton.disabled = false;
    } finally {
      busy = false;
    }
  });

  const verify = async () => {
    const otp = codeInput.value.trim();
    if (!/^\d{6}$/.test(otp)) {
      say('Enter the 6-digit OTP from the SMS.', 'error');
      codeInput.focus();
      return;
    }
    if (busy) return;
    busy = true;
    verifyButton.disabled = true;
    const phone = sentTo;
    try {
      const result = await post('verify', { phone, otp });
      if (readPhone() !== phone) {
        phoneOtp.reset();
        return;
      }
      phoneOtp.phone = phone;
      phoneOtp.token = result.token;
      entry.hidden = true;
      stopTimer('Send OTP');
      sendButton.hidden = true;
      say('✓ Mobile number verified', 'ok');
      setRegistrationFieldError(field, false);
      showMessage('registrationMessage', '', '');
    } catch (error) {
      say(error.message, 'error');
      codeInput.select();
    } finally {
      busy = false;
      verifyButton.disabled = false;
    }
  };
  verifyButton.addEventListener('click', verify);
  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6);
  });
  codeInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') verify();
  });

  phoneOtp.refresh();
}

initRegistrationWizard();
initPhoneOtp();
// The payment popup is also used by the research paper form on the home page.
initPaymentPopup();

/* ── Sponsor form submit ── */
document.getElementById('sponsorForm')?.addEventListener('submit', async e => {
  e.preventDefault();

  const form = e.currentTarget;
  const details = getSponsorPaymentDetails();

  if (!validatePhoneFields(form, 'sponsorMessage')) return;

  if (!validateSponsorPaymentFields(details, true)) return;

  const formData = new FormData(form);
  formData.set('feeAmount', String(details.feeAmount));
  formData.set('paymentStatus', details.requiresPayment ? 'pending-verification' : 'not-required');

  const submitButton = form.querySelector('button[type="submit"]');
  const originalSubmitText = submitButton ? submitButton.textContent : '';

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
  }

  showMessage('sponsorMessage', sponsorFormMode === 'stall' ? 'Submitting stall booking…' : 'Submitting sponsor inquiry…', '');

  try {
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch(`${API_BASE}/api/sponsor-inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || 'Inquiry failed.');
    }

    const submittedMode = sponsorFormMode;
    const submittedData = Object.fromEntries(formData.entries());
    const submittedTier = submittedData.sponsorTier || (submittedMode === 'stall' ? 'Stall Space' : 'Sponsorship Package');
    const submittedRefId = result.refId || result.id || `ICAIH-${Date.now().toString(36).toUpperCase()}`;

    showMessage(
      'sponsorMessage',
      result.message || (details.requiresPayment ? 'Inquiry submitted successfully. Payment is pending verification.' : 'Inquiry submitted successfully. Our team will contact you once the fee is confirmed.'),
      'ok'
    );

    form.reset();
    resetSponsorPaymentState();
    updateSponsorPaymentUI();
    closeSponsorModal();
    await waitForSuccessPopup();

    openSubmissionSuccessModal({
      tag: submittedMode === 'stall' ? 'Stall Booking Submitted' : 'Sponsor Form Submitted',
      title: submittedMode === 'stall' ? 'Stall Space Request Received!' : 'Sponsorship Request Received!',
      body: submittedMode === 'stall'
        ? 'Thank you for booking an exhibitor stall at <strong>ICAIH 2027</strong>. Your request has been received successfully.'
        : 'Thank you for your interest in sponsoring <strong>ICAIH 2027</strong>. Your sponsorship request has been received successfully.',
      details: [
        { label: 'Company Name', value: submittedData.companyName },
        { label: 'Contact Person', value: submittedData.contactPerson },
        { label: 'Email', value: submittedData.email },
        { label: submittedMode === 'stall' ? 'Stall Package' : 'Sponsorship Tier', value: submittedTier },
        { label: 'Package Amount', value: formatINR(details.feeAmount) },
        { label: 'Registration ID', value: submittedRefId },
        { label: 'Payment Status', value: 'Pending Verification' }
      ],
      note: submittedMode === 'stall'
        ? 'Your stall booking details have been saved. The ICAIH 2027 team will contact you regarding space allocation and setup instructions.'
        : 'Your sponsorship details have been saved. The ICAIH 2027 team will contact you regarding confirmation and branding requirements.'
    });
  } catch (error) {
    showMessage(
      'sponsorMessage',
      error.message || 'Unable to submit. Please try again.',
      'error'
    );
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalSubmitText || 'Submit Sponsor Inquiry';
    }
  }
});

/* ── Global ESC key ── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeSponsorModal();
    closeExhibitorModal();
    closeSuccessModal();
    closeSubmissionSuccessModal();
  }
});
/* ════════════════════════════════════════════════════════════════
   APPLY NOW: COMPETITION APPLICATION + RESEARCH PAPER SUBMISSION
   ════════════════════════════════════════════════════════════════ */

const APPLICATION_CATEGORY_OPTIONS = {
  'pre-conference-competition': [
    'School Student', 'UG Student', 'PG Student', 'Medical Student', 'Engineering Student',
    'Nursing Student', 'Pharmacy Student', 'Research Scholar', 'PhD Scholar',
    'Faculty / Researcher', 'Startup / Innovator', 'Other'
  ],
  'research-paper': [
    'UG Student', 'PG Student', 'Research Scholar', 'Faculty Member',
    'Doctor / Healthcare Professional', 'Industry Professional', 'Startup Founder', 'Other'
  ]
};

const APPLICATION_LABELS = {
  'pre-conference-competition': 'Pre-Conference Competitions Application Form',
  'research-paper': 'Research Paper Submission Form — Individual ₹2000 | Team ₹2500 (Deadline: 10 January 2027)',
  'award-nomination': 'ICAIH 2027 International Awards Nomination Form'
};

// Research paper submission fees (single config — keep in sync with backend PAPER_FEES)
const PAPER_FEES = { individual: 2000, team: 2500 };

// Fields that are optional only on the Research Paper form
const RESEARCH_PAPER_OPTIONAL_FIELDS = new Set([
  'designation',
  'shortDescription',
  'keywords',
  'applicantConfirmationName',
  'applicantConfirmationDate',
  'signatureName'
]);

const APPLICATION_FIELD_CLASS = {
  'pre-conference-competition': 'pre-competition-fields',
  'research-paper': 'research-paper-fields',
  'award-nomination': 'award-nomination-fields'
};

const RESEARCH_PAPER_THEMES = {
  'AI in Clinical Care': [
    'AI-Augmented Clinical Decision Making',
    'AI-Powered Diagnostics & Early Detection',
    'Precision Medicine & Personalized Care',
    'Multimodal AI in Healthcare',
    'AI in Critical Care & Emergency Medicine',
    'AI in Chronic Disease Management'
  ],
  'AI in Pharmaceutical Sciences': [
    'AI in Drug Discovery & Development',
    'AI-Driven Clinical Trials',
    'AI for Pharmacovigilance & Drug Safety',
    'AI in Medical Affairs & Scientific Communications',
    'AI for Regulatory Intelligence & Compliance'
  ],
  'AI for Public Health & Population Health': [
    'AI for Disease Surveillance & Outbreak Prediction',
    'AI for Public Health Decision-Making',
    'AI for Rural & Underserved Communities',
    'Population Health Analytics & Predictive Intelligence',
    'AI for Health Equity'
  ],
  'Emerging Frontiers': [
    'AI & Digital Twins',
    'AI-Powered Robotics',
    'Agentic AI in Healthcare',
    'AI and Longevity Science',
    'Quantum Computing & AI for Healthcare',
    'Future of Healthcare in the Age of Artificial General Intelligence (AGI)'
  ],
  'AI in Hospitals & Health Systems': [
    'AI-Enabled Smart Hospitals',
    'AI for Hospital Operations & Resource Optimization',
    'AI for Workforce Productivity & Burnout Reduction',
    'AI in Quality Improvement & Patient Safety'
  ],
  'AI for Nursing & Allied Health Professionals': [
    'AI-Augmented Nursing Practice',
    'AI for Allied Health Workforce Transformation',
    'AI-Powered Clinical Training & Simulation',
    'Future Skills for Healthcare Professionals in the AI Era'
  ],
  'AI in Diagnostics': [
    'AI in Radiology',
    'AI in Pathology',
    'AI in Genomics & Precision Diagnostics',
    'AI in Ophthalmology',
    'AI in Laboratory Medicine'
  ],
  'Generative AI in Healthcare': [
    'Large Language Models (LLMs) in Healthcare',
    'Generative AI for Clinicians',
    'Ambient AI & Clinical Documentation',
    'AI Agents & Autonomous Healthcare Workflows',
    'Generative AI for Medical Education & Training',
    'AI-Powered Knowledge Management'
  ],
  'AI for Patients & Consumers': [
    'AI-Powered Patient Engagement',
    'Virtual Health Assistants & Digital Humans',
    'AI in Mental Health & Wellbeing',
    'AI for Behaviour Change & Preventive Care',
    'AI for Remote Monitoring & Home Healthcare'
  ],
  'Responsible & Trustworthy AI': [
    'AI Governance in Healthcare',
    'Ethical AI & Responsible Innovation',
    'Explainable AI in Clinical Practice',
    'Bias, Fairness & Transparency in Healthcare AI',
    'Cybersecurity for AI-Powered Health Systems'
  ]
};

function getSafeApplicationType(type) {
  return Object.prototype.hasOwnProperty.call(APPLICATION_LABELS, type) ? type : 'pre-conference-competition';
}

function isMobileApplicationView() {
  return window.matchMedia('(max-width: 640px)').matches;
}

function showApplicationPicker() {
  const modal = document.getElementById('applicationModal');
  if (!modal || !isMobileApplicationView()) return;

  modal.classList.add('mobile-application-picker');
  modal.classList.remove('mobile-application-form-page');

  // On the mobile selection screen no form is selected yet.
  // The blue active state is applied only after the user taps a form.
  document.querySelectorAll('.application-tab').forEach(tab => {
    tab.classList.remove('active');
    tab.setAttribute('aria-selected', 'false');
  });

  const header = document.getElementById('mobileApplicationPageHeader');
  if (header) header.setAttribute('aria-hidden', 'true');
  modal.scrollTo({ top: 0, behavior: 'smooth' });
}

function showApplicationFormPage(type) {
  const modal = document.getElementById('applicationModal');
  if (!modal || !isMobileApplicationView()) return;
  modal.classList.remove('mobile-application-picker');
  modal.classList.add('mobile-application-form-page');
  const title = document.getElementById('mobileApplicationPageTitle');
  if (title) title.textContent = APPLICATION_LABELS[getSafeApplicationType(type)];
  const header = document.getElementById('mobileApplicationPageHeader');
  if (header) header.setAttribute('aria-hidden', 'false');
  modal.scrollTo({ top: 0, behavior: 'smooth' });
  window.setTimeout(() => {
    document.getElementById('mobileApplicationPageHeader')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 80);
}

function getPaperSubmissionType() {
  return document.querySelector('.research-paper-fields input[name="paperSubmissionType"]:checked:not(:disabled)')?.value || '';
}

function getPaperTeamMembers() {
  const value = document.querySelector('.research-paper-fields textarea[name="paperTeamMemberNames"]:not(:disabled)')?.value || '';
  return value.split(/[\n,;]+/).map(name => name.trim()).filter(Boolean);
}

function updatePaperTeamBlock() {
  const block = document.getElementById('paperTeamBlock');
  if (!block) return;
  const isTeam = getPaperSubmissionType() === 'Team';
  block.hidden = !isTeam;
  if (!isTeam) {
    const textarea = block.querySelector('textarea');
    if (textarea) {
      textarea.value = '';
      textarea.required = false;
      textarea.classList.remove('field-error');
    }
  }
}

function calculatePaperFee() {
  const type = getPaperSubmissionType();
  const isTeam = type === 'Team';
  const members = getPaperTeamMembers();
  return {
    type,
    isTeam,
    memberCount: members.length,
    members,
    amount: isTeam ? PAPER_FEES.team : PAPER_FEES.individual
  };
}

/* Research paper multi-file upload — accumulated selection so files can be added
   in several picks without losing the previous ones (kept in sync with the
   input via DataTransfer so FormData picks them all up). */
const PAPER_FILE_MAX_COUNT = 5;
const PAPER_FILE_MAX_EACH = 5 * 1024 * 1024;
const PAPER_FILE_MAX_TOTAL = 10 * 1024 * 1024;
const PAPER_FILE_EXT = /\.(pdf|doc|docx|ppt|pptx)$/i;
const paperSelectedFiles = [];

function getPaperFileInput() {
  return document.querySelector('.research-paper-fields input[name="paperFile"]');
}

function syncPaperFileInput() {
  const input = getPaperFileInput();
  if (!input) return;
  const dt = new DataTransfer();
  paperSelectedFiles.forEach(file => dt.items.add(file));
  input.files = dt.files;
}

function formatPaperFileSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function showPaperFileError(message) {
  const el = document.getElementById('paperFileError');
  if (el) el.textContent = message || '';
}

function renderPaperFileList() {
  const list = document.getElementById('paperFileList');
  if (!list) return;
  list.innerHTML = '';

  paperSelectedFiles.forEach((file, index) => {
    const item = document.createElement('li');
    item.className = 'paper-file-item';

    const name = document.createElement('span');
    name.className = 'paper-file-name';
    name.textContent = `${file.name} (${formatPaperFileSize(file.size)})`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'paper-file-remove';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
    removeBtn.addEventListener('click', () => {
      paperSelectedFiles.splice(index, 1);
      syncPaperFileInput();
      renderPaperFileList();
      showPaperFileError('');
    });

    item.appendChild(name);
    item.appendChild(removeBtn);
    list.appendChild(item);
  });
}

function addPaperFiles(newFiles) {
  showPaperFileError('');
  const rejected = [];

  Array.from(newFiles || []).forEach(file => {
    if (!PAPER_FILE_EXT.test(file.name)) {
      rejected.push(`${file.name}: only PDF, DOC, DOCX, PPT and PPTX files are allowed.`);
      return;
    }
    if (file.size > PAPER_FILE_MAX_EACH) {
      rejected.push(`${file.name} is larger than 5 MB.`);
      return;
    }
    if (paperSelectedFiles.some(existing => existing.name === file.name && existing.size === file.size)) {
      rejected.push(`${file.name} is already added.`);
      return;
    }
    if (paperSelectedFiles.length >= PAPER_FILE_MAX_COUNT) {
      rejected.push(`${file.name}: you can upload a maximum of 5 files.`);
      return;
    }
    if (paperSelectedFiles.reduce((sum, f) => sum + f.size, 0) + file.size > PAPER_FILE_MAX_TOTAL) {
      rejected.push(`${file.name}: the total size of all files must be 10 MB or less.`);
      return;
    }
    paperSelectedFiles.push(file);
  });

  if (rejected.length) showPaperFileError(rejected.join(' '));

  syncPaperFileInput();
  renderPaperFileList();
}

function clearPaperFiles() {
  paperSelectedFiles.length = 0;
  syncPaperFileInput();
  renderPaperFileList();
  showPaperFileError('');
}

function openApplicationModal() {
  const modal = document.getElementById('applicationModal');
  if (!modal) return;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setApplicationType(document.getElementById('applicationType')?.value || 'pre-conference-competition');
  if (isMobileApplicationView()) showApplicationPicker();
}

function closeApplicationModal() {
  const modal = document.getElementById('applicationModal');
  if (!modal) return;

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function setInactiveApplicationFields() {
  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  const activeClass = APPLICATION_FIELD_CLASS[applicationType];
  const typedClasses = Object.values(APPLICATION_FIELD_CLASS);

  typedClasses.forEach(className => {
    const disabled = className !== activeClass;
    document.querySelectorAll(`.${className} input, .${className} select, .${className} textarea`).forEach(field => {
      field.disabled = disabled;
    });
  });

  document.querySelectorAll('.non-award-fields input, .non-award-fields select, .non-award-fields textarea').forEach(field => {
    field.disabled = applicationType === 'award-nomination';
  });

  document.querySelectorAll('.office-use-section input, .office-use-section textarea').forEach(field => {
    field.disabled = true;
  });

  document.querySelectorAll('input[name="participationType"], input[name="teamMembersCount"], input[name="teamMemberNames"], input[name="individualMemberName"]').forEach(field => {
    field.disabled = true;
    field.required = false;
  });
}

function setApplicationType(type) {
  const safeType = getSafeApplicationType(type);
  const applicationTypeInput = document.getElementById('applicationType');
  const submitButton = document.getElementById('applicationSubmitBtn');

  if (applicationTypeInput) applicationTypeInput.value = safeType;

  document.body.classList.toggle('application-competition-mode', safeType === 'pre-conference-competition');
  document.body.classList.toggle('application-research-mode', safeType === 'research-paper');
  document.body.classList.toggle('application-award-mode', safeType === 'award-nomination');

  document.querySelectorAll('.application-tab').forEach(tab => {
    const isActive = tab.dataset.applicationType === safeType;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  if (submitButton) {
    submitButton.textContent = safeType === 'research-paper'
      ? 'Submit Research Paper'
      : safeType === 'award-nomination'
        ? 'Submit Award Nomination'
        : 'Submit Competition Application';
  }

  const panel = document.querySelector('.application-form-scroll');
  if (panel) panel.scrollTop = 0;

  setInactiveApplicationFields();
  setConditionalOtherFields();
  updatePaperTeamBlock();
  renderResearchPaperSubtopics();
  applyApplicationRequiredFields();
  updateApplicationFileMailLinks();
  syncPreConferenceSubmissionTitle();
  applyApplicationRequiredFields();
}

function validateApplicationFiles(form) {
  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  const isResearch = applicationType === 'research-paper';
  const maxBytes = isResearch ? PAPER_FILE_MAX_EACH : 15 * 1024 * 1024;
  const maxLabel = isResearch ? '5 MB' : '15 MB';
  const allowedExt = isResearch
    ? PAPER_FILE_EXT
    : /\.(pdf|doc|docx|ppt|pptx|png|jpg|jpeg)$/i;
  const errorText = isResearch
    ? 'Invalid file type. Accepted formats for research paper: PDF, DOC, DOCX, PPT, PPTX.'
    : 'Invalid file type. Accepted formats: PDF, DOC, DOCX, PPT, PPTX, PNG, JPG.';
  const fileInputs = Array.from(form.querySelectorAll('input[type="file"]:not(:disabled)'));
  const files = isResearch
    ? paperSelectedFiles.slice()
    : fileInputs.flatMap(input => Array.from(input.files || []));

  if (isResearch) {
    if (!files.length) {
      showPaperFileError('Please upload your full paper and abstract.');
      showMessage('applicationMessage', 'Please upload your full research paper and one-page abstract (PDF, DOC, DOCX, PPT or PPTX).', 'error');
      return false;
    }

    if (files.length > PAPER_FILE_MAX_COUNT) {
      showPaperFileError('You can upload a maximum of 5 files.');
      showMessage('applicationMessage', 'You can upload a maximum of 5 files for the research paper.', 'error');
      return false;
    }

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > PAPER_FILE_MAX_TOTAL) {
      showPaperFileError('The total size of all files must be 10 MB or less.');
      showMessage('applicationMessage', 'The total size of all uploaded files must be 10 MB or less.', 'error');
      return false;
    }
  }

  for (const file of files) {
    if (file.size > maxBytes) {
      showMessage('applicationMessage', `${file.name} is larger than ${maxLabel}.`, 'error');
      return false;
    }

    if (!allowedExt.test(file.name)) {
      showMessage('applicationMessage', errorText, 'error');
      return false;
    }
  }

  return true;
}


function isVisibleApplicationElement(element) {
  if (!element || element.disabled) return false;
  return Boolean(element.offsetParent || element.getClientRects().length);
}

function getResearchPaperThemeValue() {
  const field = document.querySelector(
    '.research-paper-fields select[name="topicTheme"]:not(:disabled), .research-paper-fields input[name="topicTheme"]:checked:not(:disabled)'
  );
  return field ? field.value : '';
}

function renderResearchPaperSubtopics() {
  const container = document.getElementById('researchPaperSubtopicOptions');
  const hint = document.getElementById('researchPaperSubtopicHint');
  if (!container) return;

  container.innerHTML = '';

  const theme = getResearchPaperThemeValue();
  const subtopics = RESEARCH_PAPER_THEMES[theme];

  const wireSubtopicField = field => {
    field.addEventListener('input', () => {
      field.classList.remove('field-error');
      setConditionalOtherFields();
      applyApplicationRequiredFields();
      updateApplicationFileMailLinks();
    });
    field.addEventListener('change', () => {
      field.classList.remove('field-error');
      setConditionalOtherFields();
      applyApplicationRequiredFields();
      updateApplicationFileMailLinks();
    });
  };

  if (subtopics) {
    subtopics.forEach(subtopic => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'topicSubtopic';
      input.value = subtopic;
      wireSubtopicField(input);
      label.appendChild(input);
      label.appendChild(document.createTextNode(` ${subtopic}`));
      container.appendChild(label);
    });
    if (hint) hint.hidden = true;
  } else {
    if (theme === 'Other') {
      const label = document.createElement('label');
      label.className = 'subtopic-free-text';
      const span = document.createElement('span');
      span.textContent = 'Subtopic / Topic Area';
      const input = document.createElement('input');
      input.type = 'text';
      input.name = 'topicSubtopic';
      input.placeholder = 'Specify your subtopic or topic area';
      wireSubtopicField(input);
      label.appendChild(span);
      label.appendChild(input);
      container.appendChild(label);
      if (hint) {
        hint.hidden = false;
        hint.textContent = 'Other theme selected — please specify the subtopic or topic area.';
      }
    } else {
      if (hint) {
        hint.hidden = false;
        hint.textContent = 'Please select a Research Paper Theme above to view the relevant subtopics.';
      }
    }
  }

  if (typeof applyApplicationRequiredFields === 'function') applyApplicationRequiredFields();
}

function setConditionalOtherFields() {
  document.querySelectorAll('#applicationForm .inline-other').forEach(label => {
    const radio = label.querySelector('input[type="radio"]');
    const textInput = label.querySelector('input:not([type="radio"])');
    if (!radio || !textInput) return;

    const active = !radio.disabled && radio.checked;
    textInput.disabled = radio.disabled || !active;
    textInput.required = active;
    if (!active) textInput.value = '';
  });
}

function addRequiredStar(target) {
  if (!target || target.querySelector('[data-auto-required-star]') || target.querySelector('.required-star')) return;
  target.insertAdjacentHTML('beforeend', ' <b class="required-star" data-auto-required-star>*</b>');
}

function removeAutoRequiredStars(scope) {
  scope.querySelectorAll('[data-auto-required-star]').forEach(star => star.remove());
}

function applyApplicationRequiredFields() {
  const form = document.getElementById('applicationForm');
  if (!form) return;

  removeAutoRequiredStars(form);
  setConditionalOtherFields();

  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);

  const fields = Array.from(form.querySelectorAll('input, select, textarea'))
    .filter(field => field.name !== 'participationType' && field.name !== 'individualMemberName' && field.name !== 'teamMembersCount' && field.name !== 'teamMemberNames');

  fields.forEach(field => {
    if (field.type === 'hidden' || field.disabled) return;

    if (applicationType === 'research-paper' && RESEARCH_PAPER_OPTIONAL_FIELDS.has(field.name)) {
      field.required = false;
      return;
    }

    const visible = isVisibleApplicationElement(field);
    if (!visible) {
      field.required = false;
      return;
    }

    if (field.type === 'file') {
      const requiredFile = field.hasAttribute('data-required-file');
      field.required = requiredFile;
      if (requiredFile) addRequiredStar(field.closest('label')?.querySelector('span'));
      return;
    }

    if (field.type === 'radio') {
      const block = field.closest('.choice-block');
      addRequiredStar(block?.querySelector('.choice-title'));
      field.required = true;
      return;
    }

    if (field.type === 'checkbox') {
      const group = field.closest('.choice-block');
      if (group) {
        addRequiredStar(group.querySelector('.choice-title'));
      } else {
        addRequiredStar(field.closest('label')?.querySelector('span'));
        field.required = true;
      }
      return;
    }

    field.required = true;
    addRequiredStar(field.closest('label')?.querySelector('span'));
  });
}

function getFieldLabel(field) {
  const label = field.closest('label');
  if (!label) return field.name || 'This field';
  const span = label.querySelector('span');
  return (span ? span.textContent : label.textContent).replace('*', '').trim() || field.name || 'This field';
}

function validateActiveApplicationRequiredFields(form) {
  applyApplicationRequiredFields();

  const controls = Array.from(form.querySelectorAll('input, select, textarea'))
    .filter(field => field.type !== 'hidden' && isVisibleApplicationElement(field));

  const firstEmpty = controls.find(field => {
    if (field.type === 'radio') return false;
    if (field.type === 'file') return field.required && !(field.files && field.files.length);
    if (field.type === 'checkbox') return field.required && !field.checked;
    return field.required && !String(field.value || '').trim();
  });

  if (firstEmpty) {
    firstEmpty.classList.add('field-error');
    firstEmpty.focus({ preventScroll: false });
    showMessage('applicationMessage', `${getFieldLabel(firstEmpty)} is required. Please fill all required fields marked in red.`, 'error');
    return false;
  }

  const radioNames = [...new Set(controls.filter(field => field.type === 'radio' && field.required && field.name !== 'participationType').map(field => field.name))];
  for (const name of radioNames) {
    const group = controls.filter(field => field.type === 'radio' && field.name === name);
    if (!group.some(field => field.checked)) {
      const first = group[0];
      first.focus({ preventScroll: false });
      const title = first.closest('.choice-block')?.querySelector('.choice-title')?.textContent.replace('*', '').trim() || 'Please select one option';
      showMessage('applicationMessage', `${title} is required. Please select one option.`, 'error');
      return false;
    }
  }

  const checkboxGroups = [...new Set(controls
    .filter(field => field.type === 'checkbox' && field.closest('.choice-block'))
    .map(field => field.name))];

  for (const name of checkboxGroups) {
    const group = controls.filter(field => field.type === 'checkbox' && field.name === name);
    if (group.length && !group.some(field => field.checked)) {
      const first = group[0];
      first.focus({ preventScroll: false });
      const title = first.closest('.choice-block')?.querySelector('.choice-title')?.textContent.replace('*', '').trim() || 'Please select at least one option';
      showMessage('applicationMessage', `${title} is required. Please select at least one option.`, 'error');
      return false;
    }
  }

  if (!form.checkValidity()) {
    form.reportValidity();
    showMessage('applicationMessage', 'Please fill all required fields marked in red before submitting.', 'error');
    return false;
  }

  return true;
}

document.getElementById('openApplicationModal')?.addEventListener('click', openApplicationModal);
document.getElementById('openApplicationModalNav')?.addEventListener('click', openApplicationModal);
function openCompetitionFromButton() {
  navLinks?.classList.remove('open');
  openApplicationModal();
}

document.getElementById('openCompetitionModalNav')?.addEventListener('click', openCompetitionFromButton);
document.getElementById('openCompetitionModalHero')?.addEventListener('click', openCompetitionFromButton);
document.getElementById('openCompetitionModalFooter')?.addEventListener('click', openApplicationModal);
document.getElementById('openResearchAwardsCompetitionBtn')?.addEventListener('click', () => {
  openApplicationModal();
  setApplicationType('research-paper');
  showApplicationFormPage('research-paper');
});
document.getElementById('closeApplicationModal')?.addEventListener('click', closeApplicationModal);

document.getElementById('applicationModal')?.addEventListener('click', e => {
  if (e.target.id === 'applicationModal') closeApplicationModal();
});

document.querySelectorAll('.application-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const type = tab.dataset.applicationType;
    setApplicationType(type);
    showApplicationFormPage(type);
  });
});

document.getElementById('mobileApplicationBackBtn')?.addEventListener('click', showApplicationPicker);

window.addEventListener('resize', () => {
  const modal = document.getElementById('applicationModal');
  if (!modal?.classList.contains('open')) return;
  if (isMobileApplicationView()) {
    if (!modal.classList.contains('mobile-application-form-page')) showApplicationPicker();
  } else {
    modal.classList.remove('mobile-application-picker', 'mobile-application-form-page');
    document.getElementById('mobileApplicationPageHeader')?.setAttribute('aria-hidden', 'true');
  }
});

function clearApplicationForm() {
  const form = document.getElementById('applicationForm');
  const currentType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  if (!form) return;

  form.reset();
  setApplicationType(currentType);
  showMessage('applicationMessage', '', '');

  const formScroll = document.querySelector('.application-form-scroll');
  if (formScroll) formScroll.scrollTop = 0;
}

document.getElementById('applicationClearBtn')?.addEventListener('click', clearApplicationForm);

function setParticipationType(type) {
  const safeType = type === 'Team' ? 'Team' : 'Individual';
  document.body.classList.toggle('participation-team', safeType === 'Team');
  document.body.classList.toggle('participation-individual', safeType !== 'Team');

  const selected = document.querySelector(`input[name="participationType"][value="${safeType}"]:not(:disabled)`);
  if (selected) selected.checked = true;

  const teamCount = document.querySelector('input[name="teamMembersCount"]:not(:disabled)');
  const teamMembers = document.querySelector('textarea[name="teamMemberNames"]:not(:disabled)');
  const individualMember = document.querySelector('input[name="individualMemberName"]:not(:disabled)');

  if (safeType === 'Team') {
    if (teamCount) teamCount.disabled = false;
    if (teamMembers) teamMembers.disabled = false;
    if (individualMember) individualMember.disabled = true;
  } else {
    if (teamCount) {
      teamCount.value = '';
      teamCount.disabled = true;
    }
    if (teamMembers) {
      teamMembers.value = '';
      teamMembers.disabled = true;
    }
    if (individualMember) individualMember.disabled = false;
  }

  if (typeof applyApplicationRequiredFields === 'function') applyApplicationRequiredFields();
}

function syncPreConferenceSubmissionTitle() {
  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  const hiddenTitle = document.getElementById('applicationSubmissionTitle');
  if (!hiddenTitle) return;

  if (applicationType === 'research-paper') {
    const presentationType = document.querySelector('input[name="presentationType"]:checked:not(:disabled)')?.value || '';
    const topic = getResearchPaperThemeValue();
    hiddenTitle.value = presentationType || topic || 'Research Paper Submission';
    return;
  }

  if (applicationType === 'award-nomination') {
    const awardCategory = document.querySelector('input[name="awardCategory"]:checked:not(:disabled)')?.value || '';
    hiddenTitle.value = awardCategory || 'ICAIH 2027 International Awards Nomination';
    return;
  }

  const selectedCompetition = document.querySelector('input[name="competitionCategory"]:checked:not(:disabled)')?.value || '';
  const selectedTopic = document.querySelector('.pre-competition-fields input[name="topicTheme"]:checked:not(:disabled)')?.value || '';
  hiddenTitle.value = selectedCompetition || selectedTopic || 'Pre-Conference Competition Submission';
}

function buildSafeFileName(value, fallback = 'Topic') {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || fallback;
}

function getActiveApplicationTopic() {
  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  if (applicationType === 'research-paper') {
    return getResearchPaperThemeValue()
      || document.querySelector('input[name="presentationType"]:checked:not(:disabled)')?.value
      || 'Research_Topic';
  }
  if (applicationType === 'award-nomination') {
    return document.querySelector('input[name="awardCategory"]:checked:not(:disabled)')?.value || 'Award_Category';
  }
  return document.querySelector('.pre-competition-fields input[name="topicTheme"]:checked:not(:disabled)')?.value
    || document.querySelector('input[name="competitionCategory"]:checked:not(:disabled)')?.value
    || 'Competition_Topic';
}

function getTypedApplicationFileName(defaultName) {
  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  const selector = applicationType === 'research-paper'
    ? 'input[name="emailFileNameResearch"]'
    : applicationType === 'award-nomination'
      ? 'input[name="emailFileNameAward"]'
      : 'input[name="emailFileNamePre"]';
  const typedName = document.querySelector(selector)?.value?.trim();
  return typedName || defaultName;
}

function updateApplicationFileMailLinks() {
  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);
  const enteredName = document.querySelector('input[name="fullName"]:not(:disabled)')?.value || '';
  const fullName = String(enteredName).trim() || 'YourName';
  const topic = getActiveApplicationTopic();
  const suggestedBase = `${buildSafeFileName(fullName, 'YourName')}_${buildSafeFileName(topic, 'Topic')}`;
  const suggestedName = `${suggestedBase}.pdf`;
  const finalFileName = getTypedApplicationFileName(suggestedName);
  const formName = APPLICATION_LABELS[applicationType];
  const subject = `ICAIH 2027 ${formName} - Supporting File - ${finalFileName}`;
  const body = [
    `Dear ICAIH 2027 Team,`,
    ``,
    `I am sending my supporting file for the ${formName}.`,
    ``,
    `Applicant Name: ${fullName}`,
    `Topic / Category: ${topic}`,
    `File Name: ${finalFileName}`,
    ``,
    `I will attach the file(s) in this email and send it.`,
    ``,
    `Regards,`,
    `${fullName}`
  ].join('\n');

  document.querySelectorAll('[data-file-mail-link]').forEach(link => {
    const mailToUrl = `mailto:Info@icaih.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    link.href = mailToUrl;
    link.removeAttribute('target');
    link.removeAttribute('rel');
    link.dataset.mailToUrl = mailToUrl;
    link.setAttribute('aria-label', `Open mail app and send files to Info@icaih.in for ${formName}`);
  });

  document.querySelectorAll('[data-file-name-format]').forEach(item => {
    item.textContent = suggestedBase;
  });
  document.querySelectorAll('[data-file-name-example]').forEach(item => {
    item.textContent = suggestedName;
  });
}

function isMobileOrTabletDevice() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints && navigator.maxTouchPoints > 1 && window.innerWidth <= 1024);
}

function parseMailtoUrl(mailToUrl) {
  const value = String(mailToUrl || '');
  const withoutScheme = value.replace(/^mailto:/i, '');
  const [toPart, queryPart = ''] = withoutScheme.split('?');
  const params = new URLSearchParams(queryPart);
  return {
    to: decodeURIComponent(toPart || ''),
    subject: params.get('subject') || '',
    body: params.get('body') || ''
  };
}

function buildGmailComposeUrl(mailToUrl) {
  const mail = parseMailtoUrl(mailToUrl);
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: mail.to,
    su: mail.subject,
    body: mail.body
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

function openEmailCompose(mailToUrl) {
  if (!mailToUrl) return;

  if (isMobileOrTabletDevice()) {
    window.location.href = mailToUrl;
    return;
  }

  window.open(buildGmailComposeUrl(mailToUrl), '_blank', 'noopener,noreferrer');
}

document.querySelectorAll('a[href^="mailto:"], [data-file-mail-link]').forEach(link => {
  link.addEventListener('click', event => {
    if (link.matches('[data-file-mail-link]')) {
      updateApplicationFileMailLinks();
    }
    const mailToUrl = link.dataset.mailToUrl || link.getAttribute('href');
    if (!mailToUrl) return;
    event.preventDefault();
    openEmailCompose(mailToUrl);
  });
});

document.querySelectorAll('input[name="competitionCategory"], input[name="presentationType"], input[name="awardCategory"], input[name="topicTheme"], select[name="topicTheme"]').forEach(input => {
  input.addEventListener('change', syncPreConferenceSubmissionTitle);
});

document.querySelectorAll('.research-paper-fields input[name="topicTheme"], .research-paper-fields select[name="topicTheme"]').forEach(input => {
  input.addEventListener('change', renderResearchPaperSubtopics);
});

document.querySelectorAll('input[name="paperSubmissionType"]').forEach(input => {
  input.addEventListener('change', () => {
    updatePaperTeamBlock();
    applyApplicationRequiredFields();
  });
});

getPaperFileInput()?.addEventListener('change', e => {
  addPaperFiles(e.target.files);
});

document.querySelectorAll('#applicationForm input, #applicationForm select, #applicationForm textarea').forEach(field => {
  field.addEventListener('input', () => {
    field.classList.remove('field-error');
    syncPreConferenceSubmissionTitle();
    setConditionalOtherFields();
    applyApplicationRequiredFields();
    updateApplicationFileMailLinks();
  });
  field.addEventListener('change', () => {
    field.classList.remove('field-error');
    syncPreConferenceSubmissionTitle();
    setConditionalOtherFields();
    applyApplicationRequiredFields();
    updateApplicationFileMailLinks();
  });
});

setApplicationType('pre-conference-competition');
syncPreConferenceSubmissionTitle();
updateApplicationFileMailLinks();

// Deadline for research paper submissions only; competitions and awards stay open (end of day, Asia/Kolkata)
const APPLICATION_SUBMISSION_DEADLINE = new Date('2027-01-10T23:59:59+05:30');

document.getElementById('applicationForm')?.addEventListener('submit', async e => {
  e.preventDefault();

  const form = e.currentTarget;

  if (getSafeApplicationType(document.getElementById('applicationType')?.value) === 'research-paper'
    && Date.now() > APPLICATION_SUBMISSION_DEADLINE.getTime()) {
    openCompetitionClosedModal();
    return;
  }

  if (!validateActiveApplicationRequiredFields(form)) return;
  if (!validatePhoneFields(form, 'applicationMessage')) return;
  if (!validateApplicationFiles(form)) return;

  const applicationType = getSafeApplicationType(document.getElementById('applicationType')?.value);

  if (applicationType === 'research-paper') {
    const paper = calculatePaperFee();

    if (!paper.type) {
      showMessage('applicationMessage', 'Please select a submission type: Individual or Team (3–4 members).', 'error');
      return;
    }

    if (paper.isTeam && (paper.memberCount < 3 || paper.memberCount > 4)) {
      showMessage('applicationMessage', 'Team submissions must include 3 to 4 member names (including the applicant).', 'error');
      const teamInput = form.querySelector('textarea[name="paperTeamMemberNames"]');
      if (teamInput) {
        teamInput.classList.add('field-error');
        teamInput.focus({ preventScroll: true });
      }
      return;
    }

    openPaymentPopup({
      context: 'paper',
      lines: [
        [
          paper.isTeam
            ? `Research paper submission – Team (${paper.memberCount} members):`
            : 'Research paper submission – Individual:',
          `₹${paper.amount}`
        ]
      ],
      total: paper.amount,
      submitLabel: 'I have paid – Submit Paper',
      upiNote: 'ICAIH%202027%20Research%20Paper%20Submission',
      onSubmit: () => {
        const utrHidden = document.getElementById('applicationUtrNumber');
        const paymentUtr = document.getElementById('paymentUtr');
        if (utrHidden) utrHidden.value = paymentUtr ? paymentUtr.value.trim() : '';
        submitApplicationForm(form);
      }
    });
    return;
  }

  submitApplicationForm(form);
});

async function submitApplicationForm(form) {
  const submitButton = document.getElementById('applicationSubmitBtn');
  const originalSubmitText = submitButton ? submitButton.textContent : '';

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
  }

  updateApplicationFileMailLinks();
  showMessage('applicationMessage', 'Submitting application…', '');

  try {
    syncPreConferenceSubmissionTitle();
    const formData = new FormData(form);
    const normalizedApplicationMobile = String(
      formData.get('mobile') || formData.get('phone') || formData.get('phoneNumber') || formData.get('mobileNumber') || ''
    ).replace(/\D/g, '');
    formData.set('mobile', normalizedApplicationMobile);
    formData.set('phone', normalizedApplicationMobile);
    const applicationType = getSafeApplicationType(formData.get('applicationType'));

    const declarationNamesByType = {
      'pre-conference-competition': ['declarationConfirmed', 'competitionDeclarationRules', 'competitionDeclarationPresent', 'competitionDeclarationTrue'],
      'research-paper': ['declarationConfirmed', 'researchDeclarationPresent', 'researchDeclarationRules', 'researchDeclarationTrue'],
      'award-nomination': ['declarationConfirmed']
    };
    const activeDeclarationNames = declarationNamesByType[applicationType] || [];
    const allActiveDeclarationsChecked = activeDeclarationNames.length > 0 && activeDeclarationNames.every(name =>
      Array.from(form.querySelectorAll(`input[name="${name}"]`))
        .some(field => !field.disabled && field.checked)
    );

    activeDeclarationNames.forEach(name => {
      formData.delete(name);
      const checkedField = Array.from(form.querySelectorAll(`input[name="${name}"]`))
        .find(field => !field.disabled && field.checked);
      formData.set(name, checkedField ? 'true' : 'false');
    });

    if (applicationType === 'pre-conference-competition') {
      formData.set('competitionDeclarationsConfirmed', allActiveDeclarationsChecked ? 'true' : 'false');
    } else if (applicationType === 'research-paper') {
      formData.set('researchDeclarationsConfirmed', allActiveDeclarationsChecked ? 'true' : 'false');
    }

    if (applicationType === 'award-nomination') {
      const awardCategory = formData.get('awardCategory') || 'ICAIH 2027 International Awards Nomination';
      formData.set('competitionCategory', awardCategory);
      formData.set('participantCategory', 'Awards Nominee');
      formData.set('topicTheme', awardCategory);
    }

    const response = await fetch(`${API_BASE}/api/applications`, {
      method: 'POST',
      body: formData
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || 'Application submission failed. Please check the backend terminal error, MySQL connection, and file format.');
    }

    const submittedType = getSafeApplicationType(formData.get('applicationType'));
    const submittedData = Object.fromEntries(formData.entries());
    const submittedRefId = result.refId || result.id || `ICAIH-${Date.now().toString(36).toUpperCase()}`;
    const submittedLabel = APPLICATION_LABELS[submittedType] || 'Application';
    const successConfigByType = {
      'pre-conference-competition': {
        tag: 'Competition Form Submitted',
        title: 'Competition Application Received!',
        body: 'Thank you for applying for the <strong>ICAIH 2027 Pre-Conference Competition</strong>. Your form has been submitted successfully.',
        preConference: true,
        categoryLabel: 'Competition Category',
        categoryValue: submittedData.competitionCategory || submittedData.submissionTitle,
        note: 'Your competition application has been saved. The competition coordinator will review the submission and contact you if further information is required.'
      },
      'research-paper': {
        tag: 'Research Paper Submitted',
        title: 'Research Paper Submission Received!',
        body: 'Thank you for submitting your research paper to <strong>ICAIH 2027</strong>. Your form, uploaded paper, and payment details have been received successfully.',
        categoryLabel: 'Submission Type',
        categoryValue: submittedData.paperSubmissionType || submittedData.topicTheme || submittedData.submissionTitle,
        note: 'Your research paper submission has been saved and your payment is pending verification by the ICAIH team. The review committee will evaluate it and communicate the next steps by email. Top-ranked papers receive cash awards up to ₹3,00,000 plus a compulsory certificate.'
      },
      'award-nomination': {
        tag: 'Award Nomination Submitted',
        title: 'Award Nomination Received!',
        body: 'Thank you for submitting an <strong>ICAIH 2027 International Award Nomination</strong>. The nomination has been received successfully.',
        categoryLabel: 'Award Category',
        categoryValue: submittedData.awardCategory || submittedData.competitionCategory || submittedData.submissionTitle,
        note: 'The award nomination has been saved. The ICAIH 2027 awards committee will review the details and contact the nominee or applicant if required.'
      }
    };
    const successConfig = successConfigByType[submittedType];

    const successDetails = [
      { label: 'Applicant Name', value: submittedData.fullName || submittedData.nomineeName },
      { label: 'Email', value: submittedData.email },
      { label: 'Form Type', value: submittedLabel },
      { label: successConfig.categoryLabel, value: successConfig.categoryValue },
      { label: 'Registration ID', value: submittedRefId },
      { label: 'Submission Status', value: 'Received Successfully' }
    ];

    if (submittedType === 'research-paper') {
      successDetails.push(
        { label: 'Amount Payable', value: result.feeAmount ? formatINR(result.feeAmount) : '' },
        { label: 'UPI UTR Number', value: submittedData.utrNumber },
        { label: 'Payment Status', value: 'Pending verification' }
      );
    }

    showMessage(
      'applicationMessage',
      `${result.message || 'Form submitted successfully. Confirmation emails have been sent to the applicant and conference team.'} Registration ID: ${submittedRefId}`,
      'ok'
    );

    resetApplicationFormState(form, submittedType);
    closeApplicationModal();
    await waitForSuccessPopup();

    openSubmissionSuccessModal({
      tag: successConfig.tag,
      title: successConfig.title,
      body: successConfig.body,
      details: successDetails,
      note: successConfig.note
    });
  } catch (error) {
    showMessage('applicationMessage', error.message || 'Unable to submit. Please start the backend with npm start and check the terminal error.', 'error');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalSubmitText || 'Submit Application';
    }
  }
}

/* Add Apply Now modal to ESC close behavior */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeApplicationModal();
    closeSubmissionSuccessModal();
  }
});


/* ICAIH 2027 Guidelines navigation actions */
function openApplicationTypeFromGuidelines(type) {
  openApplicationModal();
  setApplicationType(type);
}

function openSponsorFromGuidelines(tier, mode = 'sponsor') {
  openSponsorModal(mode, tier);
  if (tier) {
    document.getElementById('sponsorTier')?.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

document.querySelectorAll('[data-guideline-action]').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.dataset.guidelineAction;
    if (action === 'competition') {
      openApplicationTypeFromGuidelines('pre-conference-competition');
    } else if (action === 'research') {
      openApplicationTypeFromGuidelines('research-paper');
    } else if (action === 'award') {
      openApplicationTypeFromGuidelines('award-nomination');
    } else if (action === 'sponsor') {
      openSponsorFromGuidelines('', 'sponsor');
    } else if (action === 'stall') {
      openExhibitorModal('Standard Pavilion');
    }
  });
});


document.addEventListener('change', function(e) {
  // No TSI membership number handling required
});


/* Registration page: competition dropdown, topic dropdowns and the choice made
   on the home page (/registration?group=icaih or ?entry=a03&theme=01). */
(function initTopicRegistration() {
  const form = document.getElementById('registrationForm');
  const summary = document.getElementById('registrationSelection');
  const themeSelect = document.getElementById('regA03Theme');
  const subtopicSelect = document.getElementById('regA03Subtopic');
  const posterSelect = document.getElementById('regM05Topic');
  const essaySelect = document.getElementById('regM01Topic');
  const typeSelect = document.getElementById('regA03Type');
  const picker = document.getElementById('competitionPicker');
  const pickerLabel = document.getElementById('competitionPickerLabel');
  if (!form || !summary || !picker || !themeSelect || !subtopicSelect || !posterSelect || !essaySelect || !typeSelect) return;

  /* Sub-topic dropdown lists only the sub-topics of the chosen theme. */
  const allSubtopics = Array.from(subtopicSelect.options).slice(1).map(option => option.value);
  const fillSubtopics = () => {
    const number = themeSelect.value.slice(0, 2);
    const current = subtopicSelect.value;
    const choices = number ? allSubtopics.filter(value => value.startsWith(`${number} `)) : [];
    subtopicSelect.replaceChildren(
      new Option(number ? 'Select sub-topic' : 'Select a research theme first', ''),
      ...choices.map(value => new Option(value.replace(/^\d+ · /, ''), value))
    );
    subtopicSelect.value = choices.includes(current) ? current : '';
  };

  const PAPER = 'AI healthcare research paper';
  const groups = [
    { match: 'M05', selects: [[posterSelect, 'Choose your poster topic']] },
    { match: 'M01', selects: [[essaySelect, 'Choose your essay topic']] },
    { match: PAPER, selects: [[themeSelect, 'Research theme'], [subtopicSelect, 'Choose your sub-topic'], [typeSelect, 'Individual or team']] }
  ];

  const checkedCompetitions = () => Array.from(
    form.querySelectorAll('input[name="medusynapseCompetitions"]:checked, input[name="icaihCompetitions"]:checked, input[name="researchPaper"]:checked')
  );

  /* Dropdown of the competitions that are not chosen yet. When a main title's
     Register button was used, only that title's competitions are listed. */
  const titles = [
    { key: 'medusynapse', names: ['medusynapseCompetitions'], label: 'MEDUSYNAPSE 2027 · Mother Tongue' },
    { key: 'workshops', names: ['workshops', 'ccareWorkshop'], label: 'Workshops' },
    { key: 'icaih', names: ['icaihCompetitions'], label: 'ICAIH 2027 · AI in Healthcare' },
    { key: 'paper', names: ['researchPaper'], label: 'Research paper (optional, separate from competitions)' }
  ];
  let activeTitle = null;
  const fillPicker = checked => {
    const shown = activeTitle ? [activeTitle] : titles;
    if (checked.length) pickerLabel.textContent = 'Add another choice (optional)';
    else pickerLabel.textContent = activeTitle ? (activeTitle.key === 'workshops' ? 'Choose your workshop' : `Choose your competition – ${activeTitle.label}`) : 'Choose a competition, workshop or research paper';
    picker.replaceChildren(new Option(activeTitle?.key === 'workshops' ? 'Select workshop' : 'Select', ''), ...shown.map(title => {
      const group = document.createElement('optgroup');
      group.label = title.label;
      title.names.forEach(name => form.querySelectorAll(`input[name="${name}"]:not(:checked)`).forEach(input => {
        const option = new Option(input.value, input.value);
        option.dataset.field = name;
        group.append(option);
      }));
      return group;
    }).filter(group => group.children.length));
  };

  let shownKey = '';
  const updateSummary = () => {
    const checked = checkedCompetitions();
    const choices = [...checked, ...form.querySelectorAll('input[name="workshops"]:checked, input[name="ccareWorkshop"]:checked')];
    fillPicker(choices);
    updateFeeSummary();
    updateFeeSummary('Declaration');

    // Topics step: show only the boxes of the selected competitions.
    form.querySelectorAll('[data-topic-for]').forEach(box => {
      const codes = box.dataset.topicFor.split(' ');
      box.hidden = !checked.some(input => codes.includes(input.value.split(' ')[0]));
    });
    const ideas = checked.filter(input => input.name === 'icaihCompetitions').map(input => input.value);
    const ideaTitle = document.getElementById('ideaTopicTitle');
    if (ideaTitle) ideaTitle.replaceChildren(...ideas.flatMap((name, i) => (i ? [document.createElement('br'), name] : [name])));
    const topicNote = document.getElementById('topicStepNote');
    if (topicNote) topicNote.hidden = checked.length > 0;

    // A topic must be chosen for each selected competition that has a topic list.
    groups.forEach(group => {
      const active = checked.some(input => input.value.startsWith(group.match));
      group.selects.forEach(([select]) => {
        const field = select.closest('.registration-field');
        if (!field) return;
        field.dataset.required = String(active);
        if (!active && field.querySelector('.field-error')) validateRegistrationField(field);
      });
    });

    const key = `${choices.map(input => input.value).join('|')}#${themeSelect.value}`;
    if (key !== shownKey) {
      shownKey = key;
      const focusedId = document.activeElement?.dataset?.mirrorOf;
      summary.querySelector('ul').replaceChildren(...choices.map(input => {
        const item = document.createElement('li');
        const name = document.createElement('b');
        name.textContent = input.value;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'registration-remove';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', `Remove ${input.value}`);
        remove.addEventListener('click', () => {
          input.checked = false;
          input.dispatchEvent(new Event('change', { bubbles: true }));
        });
        const header = document.createElement('div');
        header.className = 'registration-choice';
        header.append(name, remove);
        item.appendChild(header);
        const group = groups.find(entry => input.value.startsWith(entry.match));
        group?.selects.forEach(([select, title]) => {
          const label = document.createElement('label');
          const text = document.createElement('span');
          text.textContent = title;
          const mirror = document.createElement('select');
          mirror.dataset.mirrorOf = select.id;
          mirror.append(...Array.from(select.options).map(option => new Option(option.text, option.value)));
          mirror.addEventListener('change', event => {
            event.stopPropagation();
            select.value = mirror.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          });
          label.append(text, mirror);
          item.appendChild(label);
          const code = input.value.split(' ')[0];
          if (document.getElementById(`guide-${code}`)) {
            const guide = document.createElement('div');
            guide.dataset.guide = code;
            guide.dataset.guideSelect = select.id;
            guide.hidden = true;
            item.appendChild(guide);
          }
        });
        return item;
      }));
      if (focusedId) summary.querySelector(`[data-mirror-of="${focusedId}"]`)?.focus();
    }
    summary.querySelectorAll('select[data-mirror-of]').forEach(mirror => {
      mirror.value = document.getElementById(mirror.dataset.mirrorOf).value;
    });

    // Competition guidelines open below the topic as soon as a topic is chosen.
    document.querySelectorAll('[data-guide]').forEach(guide => {
      const chosen = Boolean(document.getElementById(guide.dataset.guideSelect)?.value);
      const template = document.getElementById(`guide-${guide.dataset.guide}`);
      if (chosen && !guide.childElementCount && template) guide.append(template.content.cloneNode(true));
      guide.hidden = !chosen;
    });
  };

  const tick = (name, startsWith) => {
    const input = Array.from(form.querySelectorAll(`input[name="${name}"]`)).find(item => item.value.startsWith(startsWith));
    if (!input || input.checked) return;
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const register = (competition, theme) => {
    const isMother = competition.startsWith('M');
    if (!form.querySelector('input[name="conferences"][value^="Both"]')?.checked) {
      tick('conferences', isMother ? 'MEDUSYNAPSE' : 'ICAIH');
    }
    let field = isMother ? 'medusynapseCompetitions' : 'icaihCompetitions';
    if (competition.startsWith(PAPER)) field = 'researchPaper';
    tick(field, competition);
    if (theme && themeSelect.value !== theme) {
      themeSelect.value = theme;
      themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
    updateSummary();
  };

  const registerWorkshop = (field, value = '') => {
    if (!form.querySelector('input[name="conferences"]:checked')) tick('conferences', 'ICAIH');
    tick(field, value);
    updateSummary();
  };

  // Runs before the summary refresh, so its dropdown shows the new sub-topics.
  themeSelect.addEventListener('change', fillSubtopics);
  form.addEventListener('change', updateSummary);
  form.addEventListener('reset', () => setTimeout(() => { fillSubtopics(); updateSummary(); }));
  picker.addEventListener('change', event => {
    event.stopPropagation();
    if (!picker.value) return;
    const field = picker.selectedOptions[0].dataset.field;
    if (['workshops', 'ccareWorkshop'].includes(field)) registerWorkshop(field, picker.value);
    else register(picker.value);
  });

  const params = new URLSearchParams(window.location.search);
  activeTitle = titles.find(title => title.key === params.get('group')) || null;
  fillSubtopics();
  updateSummary();
  const entry = { m01: 'M01', m05: 'M05', a02: 'M01', a03: PAPER }[params.get('entry')];
  if (entry) {
    const theme = Array.from(themeSelect.options).find(option => option.value && option.value.slice(0, 2) === params.get('theme'));
    register(entry, theme?.value);
  }
  if (params.get('workshop') === 'ccare') registerWorkshop('ccareWorkshop');
  const uploadType = params.get('upload');
  const uploadForm = document.getElementById('entryUploadForm');
  if (uploadForm && ['M01', 'M05'].includes(uploadType)) {
    uploadForm.elements.entryType.value = uploadType;
    window.addEventListener('load', () => setTimeout(() => document.getElementById('upload-entry').scrollIntoView({ block: 'center' }), 150));
  }
  if (window.location.search) history.replaceState(null, '', window.location.pathname);
})();

/* Scroll to page sections without adding #section names to the web address. */
(function keepAddressClean() {
  const clearHash = () => {
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank') return;
    const href = link.getAttribute('href');

    if (href === '/' && ['/', '/index.html'].includes(window.location.pathname)) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      clearHash();
      return;
    }
    if (href.length < 2 || href[0] !== '#') return;
    const section = document.getElementById(href.slice(1));
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    clearHash();
  });

  // Links from other pages (such as /#sponsors) still open at the right section.
  window.addEventListener('load', () => setTimeout(clearHash, 600));
  window.addEventListener('hashchange', () => setTimeout(clearHash, 600));
})();
