import mongoose from 'mongoose';

const doctorRatingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    }
}, { timestamps: true });

doctorRatingSchema.index({ userId: 1, doctorId: 1 }, { unique: true });

export default mongoose.model('DoctorRating', doctorRatingSchema);