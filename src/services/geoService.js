const User = require('../models/User');
const { ROLES } = require('../utils/constants');

exports.findNearbyTechnicians = async (lat, lng, maxDistanceInMeters = 5000) => {
    return await User.find({
        role: ROLES.TECHNICIAN,
        location: {
            $near: {
                $geometry: {
                    type: "Point",
                    coordinates: [parseFloat(lng), parseFloat(lat)]
                },
                $maxDistance: maxDistanceInMeters
            }
        }
    }).select('fullName specialization rating location isOnline');
};

