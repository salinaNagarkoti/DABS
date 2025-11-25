import express from 'express'
import { registerUser, loginUser, getProfile, updateProfile, bookAppoinment, listAppoinment, cancelAppoinment, cashPayment, khaltiInitiate, khaltiVerify } from '../controllers/userController.js'
import authUser from '../middlewares/authUser.js'
import upload from '../middlewares/multer.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)

userRouter.get('/get-profile', authUser, getProfile)
userRouter.post('/update-profile', authUser, upload.single('image'), updateProfile)
userRouter.post('/book-appoinment', authUser, bookAppoinment)
userRouter.get('/appoinments', authUser, listAppoinment)
userRouter.post('/cancel-appoinment', authUser, cancelAppoinment)
userRouter.post('/payment/cash', authUser, cashPayment)
userRouter.post('/khalti/initiate', authUser, khaltiInitiate)
userRouter.post('/khalti/verify', authUser, khaltiVerify)
export default userRouter