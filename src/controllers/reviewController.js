const Review = require('../models/Review');
const User = require('../models/User');
const Booking = require('../models/Booking');

exports.addReview = async (req, res) => {
    try {
        const { technicianId, bookingId, rating, comment } = req.body;
        const clientId = req.user.userId;

        const review = await Review.create({
            client: clientId.toString(),
            technician: technicianId.toString(),
            rating,
            comment
        });

        const reviews = await Review.find({ technician: technicianId });
        const avg = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

        await User.findByIdAndUpdate(technicianId, {
            ratingAvg: avg.toFixed(1),
            totalReviews: reviews.length
        });

        res.status(201).json({ success: true, data: review });
    } catch (err) {
        console.log(err);
        if (err.code === 11000) return res.status(400).json({ msg: 'Already reviewed' });
        res.status(500).send('Server Error');
    }
};