const SponsorModel = require('../models/sponsorModel');
const SubmissionLookupModel = require('../models/submissionLookupModel');
const { sendSponsorEmails } = require('./emailService');

function sanitize(val) {
  return String(val || '').trim();
}

function isEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
}


const SPONSOR_FEES = {
  'Title Sponsor': 3000000,
  'Co-Title Sponsor': 2000000,
  'Healthcare Innovation Sponsor': 1000000,
  'Platinum Sponsor': 500000,
  'AI Transformation Sponsor': 500000,
  'Gold Sponsor': 300000,
  'Delegate Kit Sponsor': 300000,
  'Knowledge Partner': 200000,
  'Technology Partner': 200000,
  'Healthcare Partner': 200000,
  'Silver Sponsor': 100000,
  'Associate Sponsor': 100000,
  'Premium Exhibitor': 39999,
  'Standard Exhibitor': 34999,
  'Standard Pavilion': 29999
};

const EXHIBITOR_STALL_TIERS = new Set(['Premium Exhibitor', 'Standard Exhibitor', 'Standard Pavilion']);

const SponsorService = {
  async submitInquiry(body) {
    const companyName = sanitize(body.companyName);
    const contactPerson = sanitize(body.contactPerson);
    const email = sanitize(body.email).toLowerCase();
    const sponsorTier = sanitize(body.sponsorTier);
    const message = sanitize(body.message);
    const designation = sanitize(body.designation);
    const productsServices = sanitize(body.productsServices || body.products_services);
    const website = sanitize(body.website);
    const utrNumber = String(body.utrNumber || body.utr_number || '').replace(/\D/g, '');
    const rawInquiryType = sanitize(body.inquiryType);
    const inquiryType = ['stall', 'exhibitor'].includes(rawInquiryType) ? rawInquiryType : 'sponsor';
    const isExhibitor = inquiryType === 'exhibitor';

    let phone = String(body.phone || '').replace(/\D/g, '');
    if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
    if (phone.length === 11 && phone.startsWith('0')) phone = phone.slice(1);

    const missingField = !companyName || !contactPerson || !email || !phone || !sponsorTier || (isExhibitor && !productsServices);
    if (missingField) {
      throw { status: 400, message: isExhibitor
        ? 'Company name, contact person, email, mobile number, stall package, and products / services to exhibit are required.'
        : 'Company name, contact person, email, phone, and sponsorship or stall tier are required.' };
    }

    if (!isEmail(email)) {
      throw { status: 400, message: 'Please enter a valid email address.' };
    }

    if (!/^\d{10}$/.test(phone)) {
      throw { status: 400, message: 'Please enter a valid 10 digit mobile number.' };
    }

    if (isExhibitor && !EXHIBITOR_STALL_TIERS.has(sponsorTier)) {
      throw { status: 400, message: 'Please select a valid stall package.' };
    }

    if (isExhibitor && !/^\d{12}$/.test(utrNumber)) {
      throw { status: 400, message: 'Please enter a valid 12 digit UPI Transaction ID / UTR number.' };
    }

    const existing = await SubmissionLookupModel.findSponsorByEmailAndType(email, inquiryType);
    if (existing) {
      throw {
        status: 409,
        message: `You have already submitted this form using this email address. Registration ID: ${existing.ref_id}.`
      };
    }

    const feeAmount = Number(SPONSOR_FEES[sponsorTier] || 0);

    if (!feeAmount) {
      throw { status: 400, message: 'Please select a valid sponsorship or stall tier.' };
    }


    const paymentStatus = 'pending-verification';

    const sponsorData = {
      companyName,
      contactPerson,
      email,
      phone,
      sponsorTier,
      feeAmount,
      paymentStatus,
      paymentMethod: '',
      message,
      inquiryType,
      designation,
      productsServices,
      website,
      utrNumber: isExhibitor ? utrNumber : ''
    };

    const { refId } = await SponsorModel.create(sponsorData);

    // Send email in background - don't fail the request if email fails
    sendSponsorEmails({
      ...sponsorData,
      refId
    }).catch(err => {
      console.error('Sponsor email failed (data saved):', err);
    });

    return {
      message: isExhibitor ? 'Exhibitor request submitted successfully. Payment is pending verification.' : inquiryType === 'stall' ? 'Stall booking submitted successfully. Payment is pending verification.' : 'Sponsor inquiry submitted successfully. Payment is pending verification.',
      id: refId,
      emailStatus: 'Email being sent to Info@icaih.in'
    };
  },

  async getAllInquiries() {
    return SponsorModel.findAll();
  }
};

module.exports = SponsorService;
