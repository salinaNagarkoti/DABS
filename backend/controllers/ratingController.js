import { calculateDoctorAverageRating } from '../Helpers/ratingHelper.js';
import DoctorRating from '../models/DoctorRating.js';
import Doctor from '../models/doctorModel.js';
import mongoose from 'mongoose';

export const getDoctorRating = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const doctor = await Doctor.findById(doctorId).select('averageRating totalReviews');
        res.json({
            success: true,
            averageRating: doctor?.averageRating || 0,
            totalReviews: doctor?.totalReviews || 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const submitDoctorRating = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const { rating } = req.body;
        const userId = req.userId;

        if (!rating || rating < 1 || rating > 5) {
            return res.json({ success: false, message: 'Invalid rating' });
        }

        const docId = new mongoose.Types.ObjectId(doctorId);
        const usrId = new mongoose.Types.ObjectId(userId);

        await DoctorRating.findOneAndUpdate(
            { userId: usrId, doctorId: docId },
            { rating: Number(rating) },
            { upsert: true, new: true }
        );

        await calculateDoctorAverageRating(doctorId);

        res.json({ success: true, message: 'Rated!' });
    } catch (error) {
        console.error('Rating Error:', error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};