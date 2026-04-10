const geoService = require('../services/geoService');

exports.getNearbyTechs = async (req, res) => {
    try {
        const { lat, lng, distance } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({ msg: 'Please provide lat and lng' });
        }

        const technicians = await geoService.findNearbyTechnicians(lat, lng, distance);

        res.json({
            success: true,
            count: technicians.length,
            data: technicians
        });

        
    } catch (err) {
        res.status(500).send('Server Error');
    }
};