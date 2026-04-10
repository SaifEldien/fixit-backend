const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { updateProfileImage , updateProfile ,updateLastLocation , findUserByContact } = require('../controllers/userController');
const { ROLES } = require('../utils/constants');

router.put('/profile-image', auth([ROLES.TECHNICIAN, ROLES.CLIENT]), updateProfileImage);

router.put('/profile', auth([ROLES.TECHNICIAN, ROLES.CLIENT]), updateProfile); 

router.put('/update-location', auth([ROLES.TECHNICIAN, ROLES.CLIENT]), updateLastLocation);

router.get('/find/:contact', auth(), findUserByContact);

router.post('/update-fcm', async (req, res) => {
    try {
      const { userId, fcmToken } = req.body;
  
      await User.findByIdAndUpdate(userId, { fcmToken: fcmToken });
  
      res.status(200).json({ success: true, message: "Token updated successfully" });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

module.exports = router;