const router = require('express').Router();
const auth = require('../middleware/auth');
const { addReview } = require('../controllers/reviewController');
const Review = require('../models/Review');
const { ROLES } = require('../utils/constants');
router.post('/', auth(ROLES.CLIENT), addReview);

router.get('/tech/:techId', async (req, res) => {
    const reviews = await Review.find({ technician: req.params.techId })
        .populate('client', 'fullName profileImage')
        .sort('-createdAt');
    res.json(reviews);
});

module.exports = router;