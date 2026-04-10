const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  technician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  serviceType: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },

  status: {
    type: String,
    default: 'pending'
  },
  price: {
    type: Number,
    default: 0
  },
  hours: {
    type: Number,
    default: 0
  },
  scheduledAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  cancelledBy: {
    type: String,
    enum: ['client', 'technician', 'none'],
    default: 'none'
  },
  cancelReason: {
    type: String,
    default: ''
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

BookingSchema.index({ location: "2dsphere" });
BookingSchema.index({ techCurrentLocation: "2dsphere" });

module.exports = mongoose.model('Booking', BookingSchema);