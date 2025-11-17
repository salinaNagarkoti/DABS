import doctorModel from "../models/doctorModel.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import appoinmentModel from "../models/AppoinmentModel.js"

const rankDoctorsByKeywords = (doctors, query) => {
    const queryWords = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!queryWords.length) return doctors

    return doctors
        .map(doc => {
            const searchableText = [
                doc.name,
                doc.speciality,
                doc.degree,
                doc.experience,
                doc.about
            ].filter(Boolean).join(' ').toLowerCase()

            let score = 0
            queryWords.forEach(word => {
                if (searchableText.includes(word)) {
                    score += 1
                }
            })

            return { ...doc, search_score: score }
        })
        .filter(doc => doc.search_score > 0)
        .sort((a, b) => b.search_score - a.search_score)
}


const changeAvailability = async (req, res) => {
    try {
        const { docId } = req.body
        const docData = await doctorModel.findById(docId)
        await doctorModel.findByIdAndUpdate(docId, { available: !docData.available })
        res.json({ success: true, message: 'Availability Changed' })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}

const doctorList = async (req, res) => {
    try {
        const doctors = await doctorModel.find({}).select(['-password', '-email'])

        res.json({ success: true, doctors })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//API for doctor login

const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body
        const doctor = await doctorModel.findOne({ email })

        if (!doctor) {
            return res.json({ success: false, message: 'Invalid credentials' })
        }
        const isMatch = await bcrypt.compare(password, doctor.password)

        if (isMatch) {
            const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET)

            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: 'Invalid credentials' })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })

    }
}

// API to get appoinments for doctor panel
const appoinmentsDoctor = async (req, res) => {
    try {
        const docId = req.docId
        const appoinments = await appoinmentModel.find({ docId })

        res.json({ success: true, appoinments })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//API to mark appoinment completed for doctor panel

const appoinmentComplete = async (req, res) => {
    try {
        const docId = req.docId
        const { appoinmentId } = req.body

        const appoinmentData = await appoinmentModel.findById(appoinmentId)

        if (appoinmentData && appoinmentData.docId === docId) {
            await appoinmentModel.findByIdAndUpdate(appoinmentId, { isCompleted: true })
            return res.json({ success: true, message: 'Appoinment Completed' })
        } else {
            return res.json({ success: false, message: 'Mark Failed' })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//API to cancel appoinment  for doctor panel

const appoinmentCancel = async (req, res) => {
    try {
        const docId = req.docId
        const { appoinmentId } = req.body

        const appoinmentData = await appoinmentModel.findById(appoinmentId)

        if (appoinmentData && appoinmentData.docId === docId) {
            await appoinmentModel.findByIdAndUpdate(appoinmentId, { cancelled: true })
            return res.json({ success: true, message: 'Appoinment Cancelled' })
        } else {
            return res.json({ success: false, message: 'Cancellation Failed' })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//API to get dashboard data for doctor panel
const doctorDashboard = async (req, res) => {
    try {

        const docId = req.docId
        const appoinments = await appoinmentModel.find({ docId })

        let earnings = 0

        appoinments.map((item) => {
            if (item.isCompleted || item.payment) {
                earnings += item.amount
            }
        })

        let patients = []

        appoinments.map((item) => {
            if (!patients.includes(item.userId)) {
                patients.push(item.userId)
            }
        })
        const dashData = {
            earnings,
            appoinments: appoinments.length,
            patients: patients.length,
            latestAppoinments: appoinments.reverse().slice(0, 5)
        }

        res.json({ success: true, dashData })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//API to get doctor profile for Doctor Panel
const doctorProfile = async (req, res) => {
    try {
        const docId = req.docId
        const profileData = await doctorModel.findById(docId).select('-password')

        res.json({ success: true, profileData })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// aPI to update doctor profile data from doctor panel

const updateDoctorProfile = async (req, res) => {
    try {
        const docId = req.docId
        const { fees, address, available } = req.body

        await doctorModel.findByIdAndUpdate(docId, { fees, address, available })
        res.json({ success: true, message: 'Profile Updated' })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

const searchDoctors = async (req, res) => {
    try {
        const { q = '', speciality } = req.query

        let doctors = await doctorModel.find({})
            .select(['-password', '-email'])
            .lean()

        if (speciality) {
            const specialityNormalized = speciality.toLowerCase()
            doctors = doctors.filter(doc => doc.speciality && doc.speciality.toLowerCase() === specialityNormalized)
        }

        const rankedDoctors = q.trim()
            ? rankDoctorsByKeywords(doctors, q)
            : doctors

        res.json({ success: true, doctors: rankedDoctors })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}


export {
    changeAvailability,
    doctorList,
    loginDoctor,
    appoinmentsDoctor,
    appoinmentComplete,
    appoinmentCancel,
    doctorDashboard,
    doctorProfile,
    updateDoctorProfile,
    searchDoctors
}