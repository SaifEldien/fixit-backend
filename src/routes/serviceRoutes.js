const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const auth = require('../middleware/auth'); 
const { ROLES } = require('../utils/constants');

router.get('/nearby', auth([ROLES.CLIENT]), serviceController.getNearbyTechs);
module.exports = router;


module.exports = router;