const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  // Personal Details
  personalDetails: {
    fullName: { type: String, required: true },
    fatherName: { type: String, required: true },
    dob: { type: Date, required: true },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    mobile: { type: String, required: true, match: /^[0-9]{10}$/ },
    altMobile: { type: String, match: /^[0-9]{10}$/ },
    email: { type: String, required: true, lowercase: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    district: { type: String },
    pin: { type: String, required: true, match: /^[0-9]{6}$/ }
  },

  // Academic Details
  academicDetails: {
    college: { type: String, required: true },
    branch: { type: String, required: true },
    semester: { type: String, required: true },
    enrollment: { type: String }
  },

  // Payment Details
  paymentDetails: {
     selectedPlan: { type: String, required: true, enum: ['standard', 'special'] },
  amountPaid: { 
    type: String, 
    required: true,
    default: function() {
      return this.selectedPlan === "special" ? "₹500" : "₹3499";
    }
  },
    amountPaid: { type: String, required: true },
    finalPayable: { 
    type: String, 
    required: true,
    default: function() {
      return this.selectedPlan === "special" ? "₹2499" : "₹3499";
    }
  },
    transactionId: { type: String, required: true, unique: true },
    paymentDateTime: { type: String, required: true },
    screenshotName: { type: String },
    paymentScreenshot: { type: String },
    mode: { type: String, default: 'QR Code Payment' },
    paymentStatus: { type: String, default: 'pending', enum: ['pending', 'verified', 'rejected'] }
  },

  // System Details
  systemDetails: {
    registrationId: { 
      type: String, 
      required: true, 
      unique: true,
      default: function() {
        return `HT${Date.now()}${Math.random().toString(36).substr(2, 5)}`;
      }
    },
    submissionDate: { 
      type: String, 
      required: true,
      default: function() {
        return new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
    },
    batchStart: { 
      type: String, 
      required: true,
      default: '10th December 2025'
    },
    status: { type: String, default: 'active', enum: ['active', 'inactive', 'cancelled'] }
  }
}, {
  timestamps: true
});

// Index for better query performance
studentSchema.index({ 'personalDetails.email': 1 });
studentSchema.index({ 'personalDetails.mobile': 1 });
studentSchema.index({ 'paymentDetails.transactionId': 1 });
studentSchema.index({ 'systemDetails.registrationId': 1 });

module.exports = mongoose.model('Student', studentSchema);