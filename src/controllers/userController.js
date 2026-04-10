const User = require('../models/User');

exports.updateProfileImage = async (req, res) => {
    try {
        const { imageUrl } = req.body;

        if (!imageUrl) {
            return res.status(400).json({ msg: 'Image URL is required' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId, 
            { profileImage: imageUrl }, 
            { new: true }
        ).select('-password');

        res.json({ success: true, user });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { fullName, email, specialization, bio, location , status } = req.body;
        
        let updateData = {};
        if (fullName) updateData.fullName = fullName;
        if (email) updateData.email = email;
        if (specialization) updateData.specialization = specialization;
        if (bio) updateData.bio = bio;
        if (location) updateData.location = location;
        if (status) updateData.status = status;


        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { $set: updateData },
            { new: true, runValidators: true } 
        ).select('-password');

        res.json({
            success: true,
            msg: 'Profile updated successfully',
            user
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ msg: 'Email already exists' });
        }
        res.status(500).send('Server Error');
    }
};

exports.updateLastLocation = async (req, res) => {
    try {
        const { lat, lng } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            {
                location: {
                    type: 'Point',
                    coordinates: [parseFloat(lng), parseFloat(lat)]
                }
            },
            { new: true }
        );

        res.json({ success: true, location: user.location });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.findUserByContact = async (req, res) => {
    try {
        const { contact } = req.params;

        const user = await User.findOne({
            $or: [
                { email: contact.toLowerCase() },
                { phone: contact }
            ]
        }).select('-password');

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                msg: 'User not found' 
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

