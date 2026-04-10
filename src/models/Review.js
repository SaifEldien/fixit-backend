const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxLength: 300 },
    createdAt: { type: Date, default: Date.now }
});

reviewSchema.index({ client: 1, booking: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);