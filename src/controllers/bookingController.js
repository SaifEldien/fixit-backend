const Booking = require('../models/Booking');
const User = require('../models/User'); 



exports.createBooking = async (req, res) => {
    try {
        const { technicianId,technician ,serviceType,price,hours, description, lat, lng } = req.body;

        if (!lat || !lng) {
            return res.status(400).json({ msg: 'Location (lat and lng) is required' });
        }

        const newBooking = new Booking({
            client: req.user.userId,
            technician: technicianId || technician || null, 
            serviceType,
            description,
            price,
            hours,
            location: {
                type: 'Point',
                coordinates: [parseFloat(lng), parseFloat(lat)]
            }
        });

        const booking = await newBooking.save();
        res.status(201).json({ success: true, booking });
        
    } catch (err) {
        console.error("🔥 Create Booking Error:", err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateBookingStatus = async (req, res) => {
    try {
        const { bookingId, status, price, hours, cancelReason } = req.body;
        const userId = req.user.userId;
        const userRole = req.user.role;

        let booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ msg: 'Booking not found' });

        if (userRole === 'client') {
            if (booking.client.toString() !== userId) return res.status(401).json({ msg: 'Not authorized' });

            if (status === 'cancelled') {
                if (['started', 'completed'].includes(booking.status)) {
                    return res.status(400).json({ msg: 'Cannot cancel after work has started or finished' });
                }
                booking.status = 'cancelled';
                booking.cancelledBy = 'client';
                booking.cancelReason = cancelReason || 'Cancelled by user';
            } 
            else if (status === 'confirmed' && booking.status === 'accepted') {
                booking.status = 'confirmed';
            }
            else {
                return res.status(400).json({ msg: 'Invalid action for client' });
            }
        }

        else if (userRole === 'technician') {
            if (status === 'accepted' && booking.status === 'pending') {
                if (booking.technician && booking.technician.toString() !== userId) {
                    return res.status(403).json({ msg: 'This job is assigned to another technician' });
                }
                booking.technician = userId;
                booking.status = 'accepted';
            } 
            
            else if (booking.technician && booking.technician.toString() === userId) {
                
                const validTransitions = {
                    'accepted': ['onway', 'on-way', 'cancelled'],
                    'confirmed': ['onway', 'on-way', 'cancelled'], 
                    'onway': ['started', 'cancelled'],
                    'on-way': ['started', 'cancelled'],
                    'started': ['completed'],
                };

                if (!validTransitions[booking.status]?.includes(status)) {
                    return res.status(400).json({ msg: `Cannot move from ${booking.status} to ${status}` });
                }

                if (status === 'completed') {
                    booking.completedAt = Date.now();
                }

                if (status === 'cancelled') {
                    booking.status = 'pending';
                    booking.technician = null;
                    booking.cancelledBy = 'technician';
                    booking.cancelReason = cancelReason || 'Technician backed out';
                } else {
                    booking.status = status;
                }

                if (booking.status !== 'completed') {
                    if (price) booking.price = price;
                    if (hours) booking.hours = hours;
                }
            } 
            else {
                return res.status(401).json({ msg: 'Not authorized for this booking' });
            }
        }

        await booking.save();

        const io = req.app.get('socketio');
        const targetRoom = userRole === 'client' ? booking.technician?.toString() : booking.client.toString();
        
        if (targetRoom && io) {
            io.to(targetRoom).emit('booking-status-updated', {
                bookingId: booking._id,
                newStatus: booking.status,
                updatedBy: userRole,
                price: booking.price,
                hours: booking.hours,
                completedAt: booking.completedAt
            });
        }

        res.json({ success: true, booking });

    } catch (err) {
        console.error("🔥 Update Status Error:", err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};


exports.getClientHistory = async (req, res) => {
    try {
        const history = await Booking.find({ client: req.user.userId })
            .populate('technician', 'fullName specialization profileImage phone')
            .sort({ createdAt: -1 }); 

        res.json({
            success: true,
            results: history.length,
            data: history
        });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};
exports.getAvailableBookings = async (req, res) => {
    try {
        const { lat, lng, radius } = req.query;
        const userId = req.user.userId;
        const userRole = req.user.role;

        let query = {};

        if (userRole === 'client') {
            query = { 
                client: userId, 
                status: { $nin: ['cancelled', 'completed'] } 
            };
        } 
else if (userRole === 'technician') {
    const tech = await User.findById(userId).select('specialization');
    if (!tech) return res.status(404).json({ msg: 'Technician not found' });

    const specRoot = tech.specialization.toLowerCase().trim()
        .replace(/ing$|er$|ian$|y$/, '');

    const generalSpecs = ['all', 'other', 'general',"Other" ,null, ''];

    query = {
        $or: [
            {
                status: 'pending',
                serviceType: {
                    $in: [
                        new RegExp(`^${specRoot}`, 'i'), 
                        ...generalSpecs
                    ] 
                },
                $or: [{ technician: null }, { technician: userId }]
            },
            {
                technician: userId,
                status: { $in: ['accepted', 'confirmed', 'onway', 'started'] }
            }
        ]
    };
}

        if (lat && lng) {
            query.location = {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [parseFloat(lng), parseFloat(lat)]
                    },
                    $maxDistance: (parseInt(radius) || 100) * 1000
                }
            };
        }

        const jobs = await Booking.find(query)
            .populate('client technician', 'fullName profileImage phone')
            .sort({ updatedAt: -1 });

        res.json({
            success: true,
            results: jobs.length,
            allJobs: jobs,
            data: userRole === 'client' ? jobs : {
                available: jobs.filter(j => ['pending', 'accepted', 'confirmed'].includes(j.status)),
                active: jobs.filter(j => ['onway', 'started'].includes(j.status))
            }
        });

    } catch (err) {
        console.error("🔥 Get Bookings Error:", err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.getTechHistory = async (req, res) => {
    try {
        const history = await Booking.find({ technician: req.user.userId })
            .populate('client', 'fullName phone profileImage')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            results: history.length,
            data: history
        });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};



