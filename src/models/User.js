const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true },
  password: { 
    type: String, 
    required: [true, 'Please provide a password'], 
    minlength: 6,
    select: false
  },
  role: { 
    type: String, 
    enum: ['client', 'technician', 'admin'], 
    default: 'client' ,
    lowercase : true
  },
  status: { 
    type: String, 
    enum: ['available', 'working'], 
    default: 'available' ,
    lowercase : true
  },
  fcmToken: {
    type: String,
    default: null
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { 
      type: [Number],
      default: [0, 0] 
    }
  },
email: { 
  type: String, 
  unique: true, 
  sparse: true,
  trim: true, 
  lowercase: true 
},
profileImage: { type: String },
  specialization: { 
    type: String, 
    default: 'none' 
  },
  phoneVerificationOTP: String, 
  isPhoneVerified: { type: Boolean, default: false },
resetPasswordOTP: String,
resetPasswordExpires: Date,
  bio: { type: String, maxLength: 200 },
  isOnline: { type: Boolean, default: false },
  ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true }); 

userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);