const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../utils/constants');


exports.register = async (req, res) => {
    try {
        const { fullName, phone, email, password, role, lat, lng, specialization } = req.body;

        let user = await User.findOne({ $or: [{ phone }, { email }] });
        if (user) {
            return res.status(400).json({ 
                success: false, 
                msg: 'Phone number or Email already registered' 
            });
        }

        user = new User({
            fullName,
            phone,
            email,
            password,
            role: role || ROLES.CLIENT,
            specialization: role === ROLES.TECHNICIAN ? specialization : 'none',
            isOnline: role === ROLES.TECHNICIAN, 
            location: {
                type: 'Point',
                coordinates: [
                    lng ? parseFloat(lng) : 0, 
                    lat ? parseFloat(lat) : 0
                ]
            }
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                specialization: user.specialization
            }
        });

    } catch (err) {
        console.error("Registration Error:", err.message);
        res.status(500).json({ success: false, msg: 'Server Error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({ msg: 'Please provide phone and password' });
        }

        const user = await User.findOne({ phone }).select('+password');

        if (!user) {
            return res.status(401).json({ msg: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(401).json({ msg: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET);

        res.json({ success: true, token, user });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


exports.forgotPasswordForEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ msg: "User not found" });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        user.resetPasswordOTP = otp;
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
        await user.save();

        const message = `Your FixIt password reset code is: ${otp}. It expires in 10 minutes.`;

        try {
            await sendEmail({
                email: user.email,
                subject: 'FixIt Password Reset OTP',
                message
            });
            res.json({ success: true, msg: 'OTP sent to email' });
        } catch (err) {
            user.resetPasswordOTP = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();
            return res.status(500).json({ msg: 'Email could not be sent' });
        }
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.resetPasswordForEmail = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        const user = await User.findOne({
            email,
            resetPasswordOTP: otp,
            resetPasswordExpires: { $gt: Date.now() } 
        });

        if (!user) return res.status(400).json({ msg: 'Invalid or expired OTP' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        user.resetPasswordOTP = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ success: true, msg: 'Password reset successful' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};


exports.forgotPasswordForPhone = async (req, res) => {
    try {
        const { phone } = req.body;
        const user = await User.findOne({ phone });

        if (!user) return res.status(404).json({ msg: "Phone number not found" });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        user.resetPasswordOTP = otp;
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; 
        await user.save();
        console.log(`📱 SMS OTP for ${phone}: ${otp}`);

        res.json({ 
            success: true, 
            msg: 'OTP sent to your phone (Check Server Console for now)',
            otp: process.env.NODE_ENV === 'development' ? otp : undefined 
        });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
};

exports.resetPasswordForPhone = async (req, res) => {
    try {
        const { phone, otp, newPassword } = req.body;

        const user = await User.findOne({
            phone,
            resetPasswordOTP: otp,
            resetPasswordExpires: { $gt: Date.now() } 
        });

        if (!user) return res.status(400).json({ msg: 'Invalid or expired OTP' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        user.resetPasswordOTP = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ success: true, msg: 'Password reset successfully via phone' });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
};