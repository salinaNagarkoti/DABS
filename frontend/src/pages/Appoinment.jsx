import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors'
import { toast } from 'react-toastify'
import axios from 'axios'

const Appoinment = () => {

    const { docId } = useParams()
    const { doctors, currencySymbol, backendUrl, token, getDoctorsData } = useContext(AppContext)
    const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

    const navigate = useNavigate()

    const [docInfo, setDocInfo] = useState(null)
    const [docSlots, setDocSlots] = useState([])
    const [slotIndex, setSlotIndex] = useState(0)
    const [slotTime, setSlotTime] = useState('')


    const fetchDocInfo = async () => {
        const docInfo = doctors.find(doc => doc._id === docId)
        setDocInfo(docInfo)


    }

    const getAvailableSlots = () => {
        if (!docInfo) {
            setDocSlots([])
            return
        }

        const slotsData = []
        const today = new Date()
        const now = new Date()

        for (let i = 0; i < 7; i++) {
            const dayDate = new Date(today)
            dayDate.setHours(0, 0, 0, 0)
            dayDate.setDate(today.getDate() + i)

            const daySlots = []
            const slotCursor = new Date(dayDate)
            slotCursor.setHours(10, 0, 0, 0)
            const endTime = new Date(dayDate)
            endTime.setHours(21, 0, 0, 0)

            while (slotCursor < endTime) {
                const slotDateKey = `${slotCursor.getDate()}_${slotCursor.getMonth() + 1}_${slotCursor.getFullYear()}`
                const formattedTime = slotCursor.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

                const isBooked = !!docInfo.slots_booked?.[slotDateKey]?.includes(formattedTime)
                const isPast = slotCursor <= now

                daySlots.push({
                    datetime: new Date(slotCursor),
                    time: formattedTime,
                    disabled: isBooked || isPast
                })

                slotCursor.setMinutes(slotCursor.getMinutes() + 30)
            }

            slotsData.push({
                date: new Date(dayDate),
                slots: daySlots
            })
        }

        const todayIndex = slotsData.findIndex(day => {
            const isToday = day.date.toDateString() === new Date().toDateString()
            const hasEnabled = day.slots.some(slot => !slot.disabled)
            return isToday && hasEnabled
        })

        const fallbackIndex = slotsData.findIndex(day => day.slots.some(slot => !slot.disabled))

        setDocSlots(slotsData)
        setSlotIndex(todayIndex !== -1 ? todayIndex : fallbackIndex !== -1 ? fallbackIndex : 0)
        setSlotTime('')
    }


    const buildSlotPayload = () => {
        const day = docSlots[slotIndex]
        const selectedSlot = day?.slots.find(slot => slot.time === slotTime && !slot.disabled)

        if (!selectedSlot) {
            return null
        }

        const date = selectedSlot.datetime
        const dayNum = date.getDate()
        const month = date.getMonth() + 1
        const year = date.getFullYear()

        return {
            slotDate: `${dayNum}_${month}_${year}`,
            slotTime: selectedSlot.time
        }
    }

    const bookAppoinment = async () => {
        if (!token) {
            toast.warn('Login to book appoinment ')
            return navigate('/login')
        }

        const slotPayload = buildSlotPayload()
        if (!slotPayload) {
            toast.warn('Please select an available slot')
            return
        }

        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/book-appoinment',
                { docId, ...slotPayload },
                { headers: { token } }
            )
            if (data.success) {
                toast.success(data.message)
                getDoctorsData()
                navigate('/my-appoinments')
            } else {
                toast.error(data.message)
            }


        } catch (error) {
            console.log(error)
            toast.error(error.message)

        }
    }

    const cashInHand = async () => {
        if (!token) {
            toast.warn('Login to book appoinment ')
            return navigate('/login')
        }

        const slotPayload = buildSlotPayload()
        if (!slotPayload) {
            toast.warn('Please select an available slot')
            return
        }

        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/book-appoinment',
                { docId, ...slotPayload },
                { headers: { token } }
            )

            if (!data.success) {
                toast.error(data.message)
                return
            }

            const appoinmentId = data.appoinmentId

            if (!appoinmentId) {
                toast.warn('Appointment booked. Please confirm cash payment later from My Appointments.')
                getDoctorsData()
                return navigate('/my-appoinments')
            }

            const cashResponse = await axios.post(
                `${backendUrl}/api/user/payment/cash`,
                { appoinmentId },
                { headers: { token } }
            )

            if (cashResponse.data.success) {
                toast.success('Appointment booked with cash payment')
            } else {
                toast.warn(cashResponse.data.message || 'Appointment booked. Please mark cash payment later from My Appointments.')
            }

            getDoctorsData()
            navigate('/my-appoinments')
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    useEffect(() => {
        fetchDocInfo()
    }, [doctors, docId])

    // useEffect(() => {
    //     if (docInfo && docInfo.slots_booked) {
    //         getAvailableSlots();
    //     }
    // }, [docInfo]);


    useEffect(() => {
        if (docInfo) {
            getAvailableSlots()
        }
    }, [docInfo])

    useEffect(() => {
        setSlotTime('')
    }, [slotIndex])

    const selectedDay = docSlots[slotIndex]
    const allSlotsDisabled = selectedDay ? selectedDay.slots.every(slot => slot.disabled) : true
    const canBook = !allSlotsDisabled && !!slotTime

    const [ratingInfo, setRatingInfo] = useState({ averageRating: 0, totalReviews: 0 });

    useEffect(() => {
        const fetchRating = async () => {
            try {
                const { data } = await axios.get(`${backendUrl}/api/rating/doctor/${docId}`);
                if (data.success) {
                    setRatingInfo({
                        averageRating: data.averageRating,
                        totalReviews: data.totalReviews
                    });
                }
            } catch (error) {
                console.log(error);
            }
        };
        if (docId) fetchRating();
    }, [docId, backendUrl]);

    return docInfo && (
        <div>
            {/*.......Doctors Details ........... */}
            <div className='flex flex-col sm:flex-row gap-4'>
                <div>
                    <img className='bg-primary w-full sm:max-w-72 rounded-lg ' src={docInfo.image} alt="" />
                </div>
                <div className='flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0'>
                    {/*....... Doc Info:name, degree, experience .......*/}
                    <p className='flex items-center gap-2 text-2xl font-medium text-gray-900'>
                        {docInfo.name}
                        <img className='w-5' src={assets.verified_icon} alt="" />
                    </p>
                    <div className='flex items-center gap-2 text-sm mt-1 text-gray-600'>
                        <p>{docInfo.degree} - {docInfo.speciality}</p>
                        <button className='py-0.5 px-2 border text-xs rounded-full'>{docInfo.experience}</button>
                    </div>
                    <div className='flex items-center gap-2 mt-2'>
                        <div className='flex items-center'>
                            {[...Array(5)].map((_, i) => (
                                <span key={i} className={i < Math.round(ratingInfo.averageRating) ? 'text-yellow-500' : 'text-gray-300'}>
                                    ★
                                </span>
                            ))}
                        </div>
                        <p className='text-sm text-gray-600'>
                            {ratingInfo.averageRating} ({ratingInfo.totalReviews} reviews)
                        </p>
                    </div>
                    {/*...... Doctor About ...... */}
                    <div>
                        <p className='flex items-center gap-1 text-sm font-medium text-gray-900 mt-3'>
                            About <img src={assets.info_icon} alt="" /></p>
                        <p className='text-sm text-gray-500 max-w-[700px] mt-1'>{docInfo.about}</p>
                    </div>
                    <p className='text-gray-500 font-medium mt-4'>
                        Appoinment fee: <span className='text-gray-600'>{currencySymbol}{docInfo.fees}</span>
                    </p>
                </div>
            </div>

            {/*........ Booking Slots ....... */}
            <div className='sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700'>
                <p>Booking Slots</p>
                <div className='flex gap-3 items-center w-full overflow-x-scroll mt-4'>
                    {
                        docSlots.map((day, index) => {
                            const isToday = day.date.toDateString() === new Date().toDateString()
                            return (
                                <button
                                    type='button'
                                    onClick={() => setSlotIndex(index)}
                                    key={index}
                                    className={`text-center py-4 px-3 min-w-[72px] rounded-full border transition ${slotIndex === index ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600'} ${isToday && slotIndex !== index ? 'border-primary/60 text-primary' : ''}`}
                                >
                                    <p className='text-xs'>{daysOfWeek[day.date.getDay()]}</p>
                                    <p className='text-lg font-semibold'>{day.date.getDate()}</p>
                                </button>
                            )
                        })
                    }
                </div>

                <div className='flex items-center gap-3 w-full overflow-x-scroll mt-4'>
                    {selectedDay?.slots.map((slot, index) => (
                        <button
                            type='button'
                            disabled={slot.disabled}
                            onClick={() => !slot.disabled && setSlotTime(slot.time)}
                            className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full border transition ${slot.disabled ? 'text-gray-300 border-gray-200 cursor-not-allowed bg-gray-100' : slot.time === slotTime ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-300'}`}
                            key={`${slot.time}-${index}`}
                        >
                            {slot.time.toLowerCase()}
                        </button>
                    ))}
                </div>
                <div className='flex flex-wrap gap-3 my-6'>
                    <button
                        disabled={!canBook}
                        onClick={bookAppoinment}
                        className={`bg-primary text-white text-sm font-light px-10 py-3 rounded-full ${!canBook ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        Book & Pay Later
                    </button>
                    <button
                        disabled={!canBook}
                        onClick={cashInHand}
                        className={`border border-primary text-primary text-sm font-light px-10 py-3 rounded-full ${!canBook ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary hover:text-white transition'}`}>
                        Book & Pay Cash
                    </button>
                </div>
            </div>

            {/*.... Listing related doctors... */}
            <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
        </div >
    )
}

export default Appoinment