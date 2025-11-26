import DoctorRating from '../models/DoctorRating.js';
import Doctor from '../models/doctorModel.js';
import mongoose from 'mongoose';

export const calculateDoctorAverageRating = async (doctorId) => {
    try {
        const result = await DoctorRating.aggregate([
            { $match: { doctorId: new mongoose.Types.ObjectId(doctorId) } },
            {
                $group: {
                    _id: null,
                    avg: { $avg: '$rating' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const avg = result.length > 0 ? result[0].avg : 0;
        const count = result.length > 0 ? result[0].count : 0;

        await Doctor.findByIdAndUpdate(doctorId, {
            averageRating: Number(avg.toFixed(1)),
            totalReviews: count
        });
    } catch (error) {
        console.error('Avg calculation error:', error);
    }
};