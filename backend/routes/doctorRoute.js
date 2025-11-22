import express from 'express'
import { doctorList, loginDoctor, appoinmentsDoctor, appoinmentComplete, appoinmentCancel, doctorDashboard, doctorProfile, updateDoctorProfile, searchDoctors, getTopDoctors } from '../controllers/doctorController.js'
import authDoctor from '../middlewares/authDoctor.js'

const doctorRouter = express.Router()

doctorRouter.get('/list', doctorList)
doctorRouter.get('/search', searchDoctors)
doctorRouter.get('/top', getTopDoctors)
doctorRouter.post('/login', loginDoctor)
doctorRouter.get('/appoinments', authDoctor, appoinmentsDoctor)
doctorRouter.post('/complete-appoinment', authDoctor, appoinmentComplete)
doctorRouter.get('/cancel-appoinment', authDoctor, appoinmentCancel)
doctorRouter.get('/dashboard', authDoctor, doctorDashboard)
doctorRouter.get('/profile', authDoctor, doctorProfile)
doctorRouter.post('/update-profile', authDoctor, updateDoctorProfile)
export default doctorRouter