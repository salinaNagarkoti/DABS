import validator from 'validator'
import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import { v2 as cloudinary } from 'cloudinary'
import doctorModel from '../models/doctorModel.js'
import appoinmentModel from '../models/AppoinmentModel.js'
import axios from 'axios'

//api to register user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !password || !email) {
            return res.json({ success: false, massage: "Missing Details" })
        }
        //validating email format 
        if (!validator.isEmail(email)) {
            return res.json({ success: false, massage: "Enter a vaild Email " })
        }
        //validating storng password
        if (password.length < 8) {
            return res.json({ success: false, massage: "Enter a strong Password " })
        }

        //hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashedpassword = await bcrypt.hash(password, salt)

        const userData = {
            name,
            email,
            password: hashedpassword
        }

        const newUser = new userModel(userData)
        const user = await newUser.save()

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)

        res.json({ success: true, token })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })

    }
}

//api for user login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: 'User doesnot exist' })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (isMatch) {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid Credentials" })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//api to get user profile data

const getProfile = async (req, res) => {
    try {
        const { userId } = req.user
        const userData = await userModel.findById(userId).select('-password')
        res.json({ success: true, userData })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//api to update user profile 

const updateProfile = async (req, res) => {
    try {
        const { userId } = req.user
        const { name, phone, address, dob, gender } = req.body
        const imageFile = req.file
        if (!name || !phone || !address || !dob || !gender) {
            return res.json({ success: false, message: "Data Missing" })
        }
        await userModel.findByIdAndUpdate(userId, { name, phone, address: JSON.parse(address), dob, gender })

        if (imageFile) {
            //upload image to cloudinary
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })
            const imageURL = imageUpload.secure_url

            await userModel.findByIdAndUpdate(userId, { image: imageURL })

        }

        res.json({ success: true, message: "Profile Updated" })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//API to book appoinment
const bookAppoinment = async (req, res) => {
    try {

        const { userId } = req.user
        const { docId, slotDate, slotTime } = req.body
        const docData = await doctorModel.findById(docId).select('-password')

        if (!docData.available) {
            return res.json({ success: false, message: 'Doctor not available' })
        }
        let slots_booked = docData.slots_booked || {}

        //checking for slot availability
        if (slots_booked[slotDate]) {
            if (slots_booked[slotDate].includes(slotTime)) {
                return res.json({ success: false, message: 'Slot not available' })
            } else {
                slots_booked[slotDate].push(slotTime)
            }
        } else {
            slots_booked[slotDate] = []
            slots_booked[slotDate].push(slotTime)
            //slots_booked[slotDate] = [slotTime]

        }

        const userData = await userModel.findById(userId).select('-password')

        delete docData.slots_booked

        const appoinmentData = {
            userId,
            docId,
            userData,
            docData,
            amount: docData.fees,
            slotTime,
            slotDate,
            date: Date.now()
        }

        const newAppoinment = new appoinmentModel(appoinmentData)
        await newAppoinment.save()

        //save new slots data in docData
        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'appoinment Booked' })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// API to get user appoinments for frontend my-appoinments page
const listAppoinment = async (req, res) => {
    try {
        const { userId } = req.user
        const appoinments = await appoinmentModel.find({ userId })

        res.json({ success: true, appoinments })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// Api to cancel appoinment

const cancelAppoinment = async (req, res) => {
    try {
        const { userId } = req.user
        const { appoinmentId } = req.body
        const appoinmentData = await appoinmentModel.findById(appoinmentId)

        //verify appoinment user
        if (appoinmentData.userId !== userId) {
            return res.json({ success: false, message: "Unauthorized action" })
        }
        await appoinmentModel.findByIdAndUpdate(appoinmentId, { cancelled: true })

        //releasing doctor slot

        const { docId, slotDate, slotTime } = appoinmentData

        const doctorData = await doctorModel.findById(docId)

        let slots_booked = doctorData.slots_booked
        slots_booked[slotDate] = slots_booked[slotDate].filter(e => e !== slotTime)

        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appoinment Cancelled' })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}




/* ---------------------------------------------------
    KHALTI PAYMENT - INITIATE
--------------------------------------------------- */


const khaltiInitiate = async (req, res) => {
    try {
        const { appoinmentId } = req.body;
        const appoinmentData = await appoinmentModel.findById(appoinmentId);

        if (!appoinmentData || appoinmentData.cancelled) {
            return res.json({ success: false, message: "Appointment invalid" });
        }

        const payload = {
            return_url: "http://localhost:5173/payment-success",
            website_url: "http://localhost:5173",
            amount: appoinmentData.amount * 100,
            purchase_order_id: appoinmentId,
            purchase_order_name: "Doctor Appointment",
        };

        const response = await axios.post(
            "https://a.khalti.com/api/v2/epayment/initiate/",
            payload,
            {
                headers: {
                    Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
                    "Content-Type": "application/json",
                },
            }
        );

        res.json({
            success: true,
            payment_url: response.data.payment_url,
            pidx: response.data.pidx,
        });
    } catch (error) {
        console.log("KHALTI INIT ERROR:", error.response?.data || error);
        res.json({ success: false, message: "Payment Initialization Failed" });
    }
};







//API to verify payment of khalti

// VERIFY KHALTI PAYMENT
const khaltiVerify = async (req, res) => {
    try {
        const { pidx } = req.body;

        if (!pidx) {
            return res.json({ success: false, message: "Missing pidx" });
        }

        const response = await axios.post(
            "https://a.khalti.com/api/v2/epayment/lookup/",
            { pidx },
            {
                headers: {
                    Authorization: `Key ${process.env.KHALTI_KEY_SECRET}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (response.data.status === "Completed") {
            const appointmentId = response.data.purchase_order_id;

            await appoinmentModel.findByIdAndUpdate(appointmentId, {
                payment: true,
            });

            return res.json({ success: true });
        }

        res.json({ success: false, message: "Payment not completed" });
    } catch (error) {
        console.log("KHALTI INITIATE ERROR:");
        console.log(error.response?.data || error);   // <-- ADD THIS
        res.json({ success: false, message: error.message });
    }

};





export { registerUser, loginUser, getProfile, updateProfile, bookAppoinment, listAppoinment, cancelAppoinment, khaltiInitiate, khaltiVerify }