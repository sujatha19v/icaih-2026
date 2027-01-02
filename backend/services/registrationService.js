const RegistrationModel = require('../models/registrationModel');
const SubmissionLookupModel = require('../models/submissionLookupModel');
const { sendRegistrationEmails } = require('./emailService');
const OtpService = require('./otpService');
const PassService = require('./passService');

function isEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
}

function sanitize(val) {
  return String(val || '').trim();
}

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}


// New fee configuration for ICAIH 2027
const FEES = {
  ug: 1000,
  pg: 1500,
  nursing: 500,
  faculty: 2000
};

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

function getCategoryRegistrationFee(participantCategory) {
  if (UG_STUDENT_CATEGORIES.has(participantCategory)) return FEES.ug;
  if (PG_STUDENT_CATEGORIES.has(participantCategory)) return FEES.pg;
  if (NURSING_PARAMEDICAL_CATEGORIES.has(participantCategory)) return FEES.nursing;
  return FEES.faculty;
}

// Research paper fees. The research paper is separate from the competitions, which are free to enter.
const PAPER_FEES = { individual: 2000, team: 2500 };

function getFormAnswer(formData, label) {
  if (!Array.isArray(formData)) return '';
  const value = sanitize(formData.find(item => item && item.label === label)?.value);
  return value === '-' ? '' : value;
}

// One fee for each workshop, by the person's category. The same fees apply to every workshop.
const WORKSHOP_FEES = { 'MBBS UG': 300, 'PG & Faculty': 500, 'Nursing & Paramedical': 200, 'Other than medical': 100 };
const workshopRate = category => (Object.prototype.hasOwnProperty.call(WORKSHOP_FEES, category) ? WORKSHOP_FEES[category] : 0);

function getWorkshopFees(formData, sentCount) {
  const names = getFormAnswer(formData, 'Workshops').split(' | ').filter(Boolean);
  const regular = names.length || Number(sentCount || 0);
  const ccare = Boolean(getFormAnswer(formData, 'CCARE ECG & ABG Workshop'));
  const count = regular + (ccare ? 1 : 0);
  if (!count) return { count: 0, fee: 0, rate: 0, category: '', ccare };

  // A page opened before the fees changed does not send the category: keep the fee that it showed and collected.
  if (!Array.isArray(formData) || !formData.some(item => item?.label === 'Workshop – Fee category')) {
    const ccareFee = ccare ? workshopRate(getFormAnswer(formData, 'CCARE workshop – Fee category')) : 0;
    if (ccare && !ccareFee) throw { status: 400, message: 'Please choose your workshop fee.' };
    return { count, fee: regular * 750 + ccareFee, rate: 0, category: '', ccare };
  }

  const category = getFormAnswer(formData, 'Workshop – Fee category');
  const rate = workshopRate(category);
  if (!rate) throw { status: 400, message: 'Please choose your workshop fee.' };
  return { count, fee: count * rate, rate, category, ccare };
}

// Conference attendance, research paper and workshops are charged separately.
function calculateNewRegistrationFee({ participantCategory, workshopCount = 0, formData = null }) {
  const icaihEntries = getFormAnswer(formData, 'ICAIH 2027 – AI in Healthcare Competitions');
  const motherTongueEntries = getFormAnswer(formData, 'MEDUSYNAPSE 2027 – Mother Tongue Competitions');
  // Older copies of the form sent the paper as a competition. A03 is now a different, free competition.
  const hasPaper = Boolean(getFormAnswer(formData, 'Research paper presentation')) || icaihEntries.includes('AI healthcare research paper');
  const hasEntries = Boolean(icaihEntries || motherTongueEntries || hasPaper);
  const attendance = getFormAnswer(formData, 'Will you attend the conference?');
  const isAttending = attendance ? attendance.startsWith('Yes') : !hasEntries;
  const workshops = getWorkshopFees(formData, workshopCount);

  if (!isAttending && !hasEntries && !workshops.count) {
    throw { status: 400, message: 'Please choose a competition, research paper or workshop, or select that you will attend the conference.' };
  }

  const conferenceFee = isAttending ? getCategoryRegistrationFee(participantCategory) : 0;
  let paperFee = 0;
  if (hasPaper) {
    const paperType = getFormAnswer(formData, 'Research paper – Submission type') || getFormAnswer(formData, 'A03 – Submission type');
    paperFee = paperType.startsWith('Team') ? PAPER_FEES.team : PAPER_FEES.individual;
  }
  const workshopFee = workshops.fee;
  const registrationFee = conferenceFee + paperFee;

  return {
    conferenceFee,
    paperFee,
    registrationFee,
    workshopFee,
    workshopRate: workshops.rate,
    workshopCategory: workshops.category,
    ccare: workshops.ccare,
    totalFee: registrationFee + workshopFee,
    workshopCount: workshops.count
  };
}

// Legacy fee configuration (kept for backward compatibility with old form)
const ROLE_FEES = {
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

function getBulkOfferForCount(count) {
  if (!Number.isInteger(count) || count < 1) return null;
  if (count <= 4) return BULK_OFFERS['1-4'];
  if (count <= 24) return BULK_OFFERS['5-24'];
  if (count <= 49) return BULK_OFFERS['25-49'];
  return BULK_OFFERS['50-plus'];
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

function calculatePayment({ role, bulkOffer, studentCount }) {
  if (role === 'Bulk Booking') {
    const rawCount = String(studentCount ?? '').trim();
    if (!/^\d+$/.test(rawCount)) {
      throw { status: 400, message: 'Please enter the number of students using whole numbers only.' };
    }

    const count = Number(rawCount);
    const offer = getBulkOfferForCount(count);

    if (!offer) {
      throw { status: 400, message: 'Please enter at least 1 student.' };
    }

    const baseTotal = count * ROLE_FEES.Student;
    const discountAmount = Math.round(baseTotal * offer.discount / 100);

    return {
      feeAmount: baseTotal - discountAmount,
      discountPercent: offer.discount,
      bulkOffer: offer.label,
      studentCount: count
    };
  }

  const baseFee = Number(ROLE_FEES[role] ?? 1999);
  const isOnlineAttendee = role === 'Online Attendee';
  const isTSIMember = role === 'TSI Member';
  const earlyBirdActive = (isOnlineAttendee || isTSIMember) ? false : isEarlyBirdActive();

  return {
    feeAmount: (isOnlineAttendee || isTSIMember) ? baseFee : applyEarlyBirdDiscount(baseFee),
    discountPercent: !isOnlineAttendee && !isTSIMember && earlyBirdActive && baseFee > 0 ? EARLY_BIRD_DISCOUNT_PERCENT : 0,
    bulkOffer: '',
    studentCount: null
  };
}

const RegistrationService = {
  async register(body) {
    const name = sanitize(body.name);
    const email = sanitize(body.email).toLowerCase();
    const phone = sanitize(body.phone);
    const organization = sanitize(body.organization);
    const isWizardRegistration =
      body.registrationVersion === 'icaih-medusynapse-2027' || Array.isArray(body.formData);
    let role = sanitize(
      body.role ||
      body.registrationRole ||
      body.feeCategory ||
      body.roleCategory ||
      ''
    ) || 'Delegate';

    const normalizedRole = role.toLowerCase().replace(/\s+/g, ' ').trim();
    const roleMap = {
      'tsi member': 'TSI Member',
      'student': 'Student',
      'delegate': 'Delegate',
      'startup founder': 'Startup Founder',
      'industry expert': 'Industry Expert',
      'research scholar': 'Research Scholar',
      'online attendee': 'Online Attendee',
      'bulk booking': 'Bulk Booking',
      'student bulk booking': 'Bulk Booking',
      'student bulk': 'Bulk Booking'
    };
    role = roleMap[normalizedRole] || role;
    const category = isWizardRegistration
      ? 'ICAIH 2027 & MEDUSYNAPSE 2027'
      : (sanitize(body.category) || 'General');

    const requiredFields = [
      ['Full Name', name],
      ['Email Address', email],
      ['Phone Number', phone],
      ['Organization / Institution', organization]
    ];
    const missingField = requiredFields.find(([, value]) => !value);

    if (missingField) {
      throw { status: 400, message: `${missingField[0]} is required.` };
    }

    if (!isEmail(email)) {
      throw { status: 400, message: 'Please enter a valid email address.' };
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      throw { status: 400, message: 'Please enter a valid 10 digit phone number.' };
    }

    const phoneVerified = OtpService.isEnabled();
    if (phoneVerified && !OtpService.isVerified(phone, body.phoneVerificationToken)) {
      throw { status: 400, code: 'PHONE_NOT_VERIFIED', message: 'Please verify your mobile number with the OTP.' };
    }

    // Validate UTR if provided
    const utrNumber = sanitize(body.utrNumber || '');
    if (utrNumber && !/^\d{12}$/.test(utrNumber)) {
      throw { status: 400, message: 'Please enter a valid 12-digit UTR number.' };
    }

    let payment;
    let requiresPayment;

    if (isWizardRegistration) {
      // Check for workshops-only registration
      const conferences = body.conferences || '';
      const workshops = body.workshops || '';
      const workshopCount = body.workshopCount || 0;
      
      if (!conferences && workshops) {
        throw { status: 400, message: 'Conference registration is mandatory to attend workshops.' };
      }

      // Calculate fee using new rules
      const participantCategory = body.participantCategory || 'General Public';
      payment = calculateNewRegistrationFee({ participantCategory, workshopCount, formData: body.formData });
      payment.feeAmount = payment.totalFee;
      requiresPayment = Number(payment.totalFee || 0) > 0;
    } else {
      if (role === 'TSI Member') {
        ROLE_FEES['TSI Member'] = 500;
      }

      if (role !== 'Bulk Booking' && !Object.prototype.hasOwnProperty.call(ROLE_FEES, role)) {
        throw { status: 400, message: 'Please select a valid registration fee category.' };
      }

      payment = calculatePayment({
        role,
        bulkOffer: sanitize(body.bulkOffer),
        studentCount: body.studentCount
      });
      requiresPayment = Number(payment.feeAmount || 0) > 0;
    }
    const existing = await SubmissionLookupModel.findRegistrationByEmail(email);
    if (existing) {
      throw {
        status: 409,
        message: `You have already registered using this email address. Registration ID: ${existing.ref_id}.`
      };
    }



    const paymentStatus = requiresPayment ? 'pending' : 'not-required';

    const registrationData = {
      name,
      email,
      phone,
      organization,
      role,
      category,
      feeAmount: payment.feeAmount,
      discountPercent: payment.discountPercent || 0,
      bulkOffer: payment.bulkOffer || '',
      studentCount: payment.studentCount || null,
      workshopCount: payment.workshopCount || null,
      registrationFee: payment.registrationFee || 0,
      conferenceFee: payment.conferenceFee || 0,
      paperFee: payment.paperFee || 0,
      workshopFee: payment.workshopFee || 0,
      paymentConfirmed: false,
      paymentStatus,
      paymentMethod: '',
      utrNumber: utrNumber || null,
      ccare: payment.ccare || false,
      workshopRate: payment.workshopRate || 0,
      workshopCategory: payment.workshopCategory || '',
      formData: isWizardRegistration
        ? (phoneVerified && Array.isArray(body.formData)
          ? [...body.formData, { section: '1. Personal Details', label: 'Mobile number verified by OTP', value: 'Yes' }]
          : body.formData)
        : null
    };

    const passToken = PassService.newToken();
    const { refId } = await RegistrationModel.create({ ...registrationData, passToken });
    
    // Send email in background - don't fail the request if email fails
    PassService.qrPng(refId, passToken).catch(() => null).then(passQr =>
      sendRegistrationEmails({ ...registrationData, refId, passQr, passQrUrl: PassService.qrUrl(passToken) })
    ).catch(err => {
      console.error('Registration email failed (data saved):', err);
    });

    return {
      message: requiresPayment
        ? `Registration submitted successfully. Amount payable: ${formatINR(payment.totalFee)}. Payment is pending.`
        : 'Registration submitted successfully.',
      id: refId,
      passQrUrl: PassService.qrUrl(passToken),
      feeAmount: payment.feeAmount,
      paymentStatus,
      emailStatus: 'Email being sent to Info@icaih.in'
    };
  },

  async getAllRegistrations() {
    return RegistrationModel.findAll();
  },
};

module.exports = RegistrationService;
