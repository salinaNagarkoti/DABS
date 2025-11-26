import express from 'express';
import { submitDoctorRating, getDoctorRating } from '../controllers/ratingController.js';
import authUser from '../middlewares/authUser.js';

const router = express.Router();

router.post('/doctor/:doctorId', authUser, submitDoctorRating);
router.get('/doctor/:doctorId', getDoctorRating);

export default router;