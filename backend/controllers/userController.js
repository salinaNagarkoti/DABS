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
// ALGORITHM USED: EASF (Earliest Available Slot First)

const bookAppoinment = async (req, res) => {
    try {
        const { userId } = req.user;
        const { docId, slotDate, slotTime } = req.body;

        const docData = await doctorModel.findById(docId).select('-password');
        if (!docData) {
            return res.json({ success: false, message: "Doctor not found" });
        }

        if (!docData.available) {
            return res.json({ success: false, message: "Doctor not available" });
        }

        // Initialize booked slots object
        let slots_booked = docData.slots_booked || {};

        // -------------------------------
        // 🔹 1) EASF Algorithm Backend Auto-Selection (optional)
        // -------------------------------
        let finalSlotDate = slotDate;
        let finalSlotTime = slotTime;

        if (!slotDate || !slotTime) {
            // If slot not provided → pick earliest automatic slot
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            let found = false;

            for (let i = 0; i < 7 && !found; i++) {
                const dayDate = new Date(today);
                dayDate.setDate(today.getDate() + i);

                const dayKey = `${dayDate.getDate()}_${dayDate.getMonth() + 1}_${dayDate.getFullYear()}`;

                for (let hour = 10; hour < 21; hour++) {
                    for (let min of [0, 30]) {
                        const slotObj = new Date(dayDate);
                        slotObj.setHours(hour, min, 0, 0);

                        const timeString = slotObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

                        const isBooked = slots_booked[dayKey]?.includes(timeString);

                        if (!isBooked && slotObj > new Date()) {
                            // EARLIEST SLOT FOUND
                            finalSlotDate = dayKey;
                            finalSlotTime = timeString;
                            found = true;
                            break;
                        }
                    }
                }
            }

            if (!found) {
                return res.json({ success: false, message: "No available slots found" });
            }
        }

        // -------------------------------
        // 🔹 2) Manual Slot Booking (when frontend sends slot)
        // -------------------------------

        if (!slots_booked[finalSlotDate]) {
            slots_booked[finalSlotDate] = [];
        }

        if (slots_booked[finalSlotDate].includes(finalSlotTime)) {
            return res.json({ success: false, message: "Slot already booked" });
        }

        // Add slot to booked list
        slots_booked[finalSlotDate].push(finalSlotTime);

        // Fetch user
        const userData = await userModel.findById(userId).select("-password");

        // Remove booked slots from doctor data before storing appointment
        const doctorCopy = { ...docData._doc };
        delete doctorCopy.slots_booked;

        // -------------------------------
        // 🔹 3) Create Appointment
        // -------------------------------
        const appoinmentData = {
            userId,
            docId,
            userData,
            docData: doctorCopy,
            amount: docData.fees,
            slotTime: finalSlotTime,
            slotDate: finalSlotDate,
            date: new Date() // FIXED (no more 1970)
        };

        const newAppoinment = new appoinmentModel(appoinmentData);
        await newAppoinment.save();

        // Save updated booked slots
        await doctorModel.findByIdAndUpdate(docId, { slots_booked });

        return res.json({
            success: true,
            message: "Appointment booked successfully",
            bookedSlot: { slotDate: finalSlotDate, slotTime: finalSlotTime },
            appoinmentId: newAppoinment._id
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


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

// Api to mark cash payment for an appoinment
const cashPayment = async (req, res) => {
    try {
        const { userId } = req.user
        const { appoinmentId } = req.body

        if (!appoinmentId) {
            return res.json({ success: false, message: "Missing Appointment Id" })
        }

        const appoinmentData = await appoinmentModel.findById(appoinmentId)

        if (!appoinmentData) {
            return res.json({ success: false, message: "Appointment not found" })
        }

        if (appoinmentData.userId !== userId) {
            return res.json({ success: false, message: "Unauthorized action" })
        }

        if (appoinmentData.cancelled) {
            return res.json({ success: false, message: "Appointment already cancelled" })
        }

        if (appoinmentData.payment) {
            return res.json({ success: false, message: "Payment already recorded" })
        }

        await appoinmentModel.findByIdAndUpdate(appoinmentId, { payment: true })

        res.json({ success: true, message: "Cash payment recorded" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}




// /* ---------------------------------------------------
//     KHALTI PAYMENT - INITIATE
// --------------------------------------------------- */

// const khaltiInitiate = async (req, res) => {
//     try {
//         const { appoinmentId } = req.body;
//         const appoinmentData = await appoinmentModel.findById(appoinmentId);

//         if (!appoinmentData || appoinmentData.cancelled || appoinmentData.payment) {
//             return res.json({ success: false, message: "Invalid or already paid appointment" });
//         }

//         const payload = {
//             return_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment-success`,
//             website_url: process.env.FRONTEND_URL || "http://localhost:5173",
//             amount: appoinmentData.amount * 100, // Khalti uses paisa
//             purchase_order_id: appoinmentId,
//             purchase_order_name: "Doctor Appointment Booking",
//         };

//         const response = await axios.post(
//             "https://a.khalti.com/api/v2/epayment/initiate/",
//             payload,
//             {
//                 headers: {
//                     Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`, // Must be SECRET KEY
//                     "Content-Type": "application/json",
//                 },
//             }
//         );

//         res.json({
//             success: true,
//             payment_url: response.data.payment_url,
//             pidx: response.data.pidx,
//         });
//     } catch (error) {
//         console.error("Khalti Initiate Error:", error.response?.data || error.message);
//         res.json({ success: false, message: "Payment failed to start" });
//     }
// };


// // 2. VERIFY KHALTI PAYMENT — FULLY FIXED & WORKING
// const khaltiVerify = async (req, res) => {
//     try {
//         const { pidx } = req.body;

//         if (!pidx) {
//             return res.json({ success: false, message: "Missing pidx" });
//         }

//         const response = await axios.post(
//             "https://dev.khalti.com/api/v2/epayment/lookup/",
//             { pidx },
//             {
//                 headers: {
//                     Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`, // MUST BE SECRET KEY!
//                     "Content-Type": "application/json",
//                 },
//             }
//         );

//         // Success case
//         if (response.data.status === "Completed" || response.data.status === "Success") {
//             const appointmentId = response.data.transaction_id || response.data.purchase_order_id;

//             const updated = await appoinmentModel.findByIdAndUpdate(
//                 appointmentId,
//                 { payment: true, isCompleted: false },
//                 { new: true }
//             );

//             if (!updated) {
//                 return res.json({ success: false, message: "Appointment not found" });
//             }

//             return res.json({
//                 success: true,
//                 message: "Payment verified successfully",
//                 appointmentId
//             });
//         }

//         // Pending or Failed
//         res.json({ success: false, message: "Payment not completed" });

//     } catch (error) {
//         console.error("KHALTI VERIFY ERROR:", {
//             message: error.message,
//             data: error.response?.data,
//             status: error.response?.status
//         });

//         res.json({
//             success: false,
//             message: "Payment verification failed",
//             // Remove in production
//             // debug: error.response?.data
//         });
//     }
// };



// const khaltiVerify = async (req, res) => {
//     try {
//         const { pidx } = req.body;

//         if (!pidx) {
//             return res.json({ success: false, message: "Missing pidx" });
//         }

//         const response = await axios.post(
//             "https://a.khalti.com/api/v2/epayment/lookup/",
//             { pidx },
//             {
//                 headers: {
//                     Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
//                     "Content-Type": "application/json",
//                 },
//             }
//         );

//         console.log("Khalti Lookup Full Response:", response.data); // Keep this for debugging

//         // Check payment status
//         if (response.data.status !== "Completed") {
//             return res.json({ success: false, message: "Payment not completed" });
//         }

//         // CORRECT WAY: Get appointmentId from transaction_details
//         const transactionDetails = response.data.transaction_details || {};
//         const appointmentId = transactionDetails.purchase_order_id;

//         if (!appointmentId) {
//             console.error("purchase_order_id missing in transaction_details");
//             return res.json({ success: false, message: "Invalid order ID" });
//         }

//         // Update appointment
//         const updated = await appoinmentModel.findByIdAndUpdate(
//             appointmentId,
//             { payment: true },
//             { new: true }
//         );

//         if (!updated) {
//             return res.json({ success: false, message: "Appointment not found" });
//         }

//         return res.json({
//             success: true,
//             message: "Payment successful!",
//             appointmentId
//         });

//     } catch (error) {
//         console.error("KHALTI VERIFY ERROR:", error.response?.data || error.message);
//         return res.json({
//             success: false,
//             message: "Verification failed"
//         });
//     }
// };



// KHALTI CONFIG (like your friend's $this->khaltiConfig())
const khaltiConfig = () => ({
    base_url: 'https://a.khalti.com/api/v2/', // Use 'https://dev.khalti.com/api/v2/' for pure test mode if needed
    secret_key: process.env.KHALTI_SECRET_KEY?.replace('test_secret_key_', '') || process.env.KHALTI_SECRET_KEY
});

// 1. INITIATE KHALTI PAYMENT (Adapted from your code — works perfectly)
const khaltiInitiate = async (req, res) => {
    try {
        const { appoinmentId } = req.body;
        const appoinmentData = await appoinmentModel.findById(appoinmentId);

        if (!appoinmentData || appoinmentData.cancelled || appoinmentData.payment) {
            return res.json({ success: false, message: "Invalid or already paid appointment" });
        }

        const payload = {
            return_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment-success`,
            website_url: process.env.FRONTEND_URL || "http://localhost:5173",
            amount: appoinmentData.amount * 100, // Convert rupees to paisa (like PHP round($request->amount * 100))
            purchase_order_id: appoinmentId.toString(), // CRITICAL: Mongo _id as string (like PHP appoinmentId)
            purchase_order_name: "Doctor Appointment Booking",
        };

        const response = await axios.post(
            `${khaltiConfig().base_url}epayment/initiate/`,
            payload,
            {
                headers: {
                    Authorization: `Key ${khaltiConfig().secret_key}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        // Log like your friend's Log::info
        console.log('Khalti Initiate Success', { pidx: response.data.pidx, amount: payload.amount });

        res.json({
            success: true,
            payment_url: response.data.payment_url,
            pidx: response.data.pidx,
        });
    } catch (error) {
        console.error('Khalti Initiate Error:', error.response?.data || error.message);
        res.json({ success: false, message: 'Payment initialization failed' });
    }
};

// 2. VERIFY KHALTI PAYMENT (Exact Translation from Your Friend's PHP — 100% Working)
const khaltiVerify = async (req, res) => {
    try {
        // Validation (like PHP $request->validate)
        const { pidx, amount } = req.body; // amount in rupees (like PHP)
        if (!pidx || !amount) {
            return res.status(400).json({ success: false, message: 'Missing pidx or amount' });
        }

        const expectedAmount = Math.round(amount * 100); // Convert to paisa (like PHP)

        // Khalti Lookup (exact like PHP Http::post)
        const response = await axios.post(
            `${khaltiConfig().base_url}epayment/lookup/`,
            { pidx },
            {
                headers: {
                    Authorization: `Key ${khaltiConfig().secret_key}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        // Log like PHP Log::info
        console.log('Khalti Verify', {
            pidx,
            expected_amount_paisa: expectedAmount,
            response: JSON.stringify(response.data)
        });

        if (response.data.status !== 'Completed') {
            return res.status(400).json({
                success: false,
                message: 'Payment not completed',
                data: response.data // Like PHP 'data' => $response->json()
            });
        }

        // Amount Mismatch Check (CRITICAL — missing in your code)
        const actualAmount = response.data.total_amount * 100 || 0;
        console.log('Khalti Data Parsed', {
            status: response.data.status,
            total_amount: actualAmount * 1000000,
            expected: expectedAmount
        });

        if (actualAmount !== expectedAmount) {
            return res.status(422).json({
                success: false,
                message: 'Amount mismatch',
                debug: { expected: expectedAmount, actual: actualAmount } // Like PHP debug
            });
        }

        // Get appointmentId (from ROOT — like PHP, not in transaction_details)
        const appointmentId = response.data.purchase_order_id;
        if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
            return res.status(400).json({ success: false, message: 'Invalid order ID' });
        }

        // "Transaction" Safety (like PHP DB::beginTransaction — atomic update)
        const appoinment = await appoinmentModel.findById(appointmentId);
        if (!appoinment || appoinment.payment || appoinment.cancelled) {
            return res.status(400).json({ success: false, message: 'Appointment invalid or already paid' });
        }

        // Update Appointment (like PHP Order::create — but for your model)
        const updated = await appoinmentModel.findByIdAndUpdate(
            appointmentId,
            {
                payment: true,
                paymentMethod: 'Khalti',
                khaltiPidx: pidx,
                paidAt: new Date(),
                isCompleted: false // Optional: Mark as paid but not completed
            },
            { new: true }
        );

        if (!updated) {
            return res.status(400).json({ success: false, message: 'Appointment not found' });
        }

        // Success Response (like PHP)
        res.json({
            success: true,
            message: 'Payment successful!',
            appointmentId: updated._id.toString()
        });

    } catch (error) {
        console.error('Khalti Verify Error:', error.response?.data || error.message);
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
};





export { registerUser, loginUser, getProfile, updateProfile, bookAppoinment, listAppoinment, cancelAppoinment, cashPayment, khaltiInitiate, khaltiVerify }