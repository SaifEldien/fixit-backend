const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); 
const { 
    createBooking, 
    updateBookingStatus, 
    getClientHistory,  
    getTechHistory,
    getTasks,
    getAvailableBookings
} = require('../controllers/bookingController');
const { ROLES } = require('../utils/constants');

router.post('/create', auth([ROLES.CLIENT]), createBooking);

router.get('/available', auth([ROLES.TECHNICIAN,ROLES.CLIENT]), getAvailableBookings);

router.put('/status', auth([ROLES.TECHNICIAN, ROLES.CLIENT]), updateBookingStatus);

router.get('/client/history', auth([ROLES.CLIENT]), getClientHistory);

router.get('/tech/history', auth([ROLES.TECHNICIAN]), getTechHistory);


module.exports = router;