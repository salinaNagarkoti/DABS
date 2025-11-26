import React, { useContext, useState, useEffect } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const MyAppoinments = () => {
    const { backendUrl, token, getDoctorsData } = useContext(AppContext)
    const [appoinments, setAppoinments] = useState([])
    const navigate = useNavigate()

    const months = [
        '',
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sept',
        'Oct',
        'Nov',
        'Dec',
    ]

    // 📅 Format appointment date
    const slotDateFormat = (slotDate) => {
        const dateArray = slotDate.split('_')
        return dateArray[0] + ' ' + months[Number(dateArray[1])] + ' ' + dateArray[2]
    }

    // 📋 Fetch user appointments
    const getUserAppoinments = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/appoinments', {
                headers: { token },
            })

            if (data.success) {
                setAppoinments(data.appoinments.reverse())
                console.log('Appointments:', data.appoinments)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // ❌ Cancel appointment
    const cancelAppoinment = async (appoinmentId) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/cancel-appoinment',
                { appoinmentId },
                { headers: { token } }
            )
            if (data.success) {
                toast.success(data.message)
                getUserAppoinments()
                getDoctorsData()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // 💳 Initialize Khalti payment session
    const appoinnmentKhalti = async (appoinmentId) => {
        // try {
        //     const { data } = await axios.post(
        //         `${backendUrl}/api/user/khalti/initiate`,
        //         { appoinmentId },
        //         { headers: { token } }
        //     );

        //     if (data.success && data.payment_url) {
        //         // 🔥 Redirect user to Khalti payment page
        //         window.location.href = data.payment_url;
        //     } else {
        //         toast.error(data.message || "Unable to initialize Khalti payment.");
        //     }

        // } catch (error) {
        //     console.log(error);
        //     toast.error("Payment initialization failed.");
        // }
        const res = await axios.post(
            `${backendUrl}/api/user/khalti/initiate`,
            { appoinmentId },
            { headers: { token } }
        );

        if (res.data.success) {
            const { payment_url, pidx } = res.data;

            // Append amount (in rupees) to return_url
            const returnUrl = new URL(payment_url);
            returnUrl.searchParams.append("amount", appointment.amount); // appointment.amount = 500

            window.location.href = returnUrl.toString();
        }
    };





    // 🔁 Fetch appointments on page load
    useEffect(() => {
        if (token) {
            getUserAppoinments()
        }
    }, [token])

    const handleCashInHand = async (appoinmentId) => {
        try {
            const { data } = await axios.post(
                `${backendUrl}/api/user/payment/cash`,
                { appoinmentId },
                { headers: { token } }
            )

            if (data.success) {
                toast.success('Cash payment recorded')
                getUserAppoinments()
            } else {
                toast.error(data.message || 'Unable to record cash payment')
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    return (
        <div>
            <p className="pb-3 mt-12 font-medium text-zinc-700 border-b">
                My Appointments
            </p>
            <div>
                {appoinments.map((item, index) => (
                    <div
                        className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b"
                        key={index}
                    >
                        <div>
                            <img
                                className="w-32 bg-indigo-50"
                                src={item.docData.image}
                                alt="doctor"
                            />
                        </div>

                        <div className="flex-1 text-sm text-zinc-600">
                            <p className="text-neutral-800 font-semibold">
                                {item.docData.name}
                            </p>
                            <p>{item.docData.speciality}</p>
                            <p className="text-zinc-700 font-medium mt-1">Address:</p>
                            <p className="text-xs">{item.docData.address.line1}</p>
                            <p className="text-xs">{item.docData.address.line2}</p>
                            <p className="text-xs mt-1">
                                <span className="text-sm text-neutral-700 font-medium">
                                    Date & Time:
                                </span>{' '}
                                {slotDateFormat(item.slotDate)} | {item.slotTime}
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 justify-end">
                            {/* Paid */}
                            {!item.cancelled && item.payment && !item.isCompleted && (
                                <button className="sm:min-w-48 py-2 border rounded text-stone-500 bg-indigo-50">
                                    Paid
                                </button>
                            )}

                            {/* Pay Online */}
                            {!item.cancelled && !item.payment && !item.isCompleted && (
                                <button
                                    onClick={() => handleCashInHand(item._id)}
                                    className="text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300"
                                >
                                    Cash in Hand
                                </button>
                            )}
                            {!item.cancelled && !item.payment && !item.isCompleted && (
                                <button
                                    onClick={() => appoinnmentKhalti(item._id)}
                                    className="text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300"
                                >
                                    Pay Online
                                </button>
                            )}

                            {/* Cancel Appointment */}
                            {!item.cancelled && !item.isCompleted && !item.payment && (
                                <button
                                    onClick={() => cancelAppoinment(item._id)}
                                    className="text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-red-600 hover:text-white transition-all duration-300"
                                >
                                    Cancel Appointment
                                </button>
                            )}

                            {/* Cancelled */}
                            {item.cancelled && !item.isCompleted && (
                                <button className="sm:min-w-48 py-2 border border-red-500 rounded text-red-500">
                                    Appointment Cancelled
                                </button>
                            )}

                            {/* Completed */}
                            {item.isCompleted && (
                                <button className="sm:min-w-48 py-2 border border-green-500 rounded text-green-500">
                                    Completed
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyAppoinments
