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

    // 💳 Initialize khalti Checkout session
    const appoinnmentKhalti = async (appoinmentId) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/payment-khalti',   // ✔ correct route
                { appoinmentId },
                { headers: { token } }
            );

            if (data.success && data.sessionUrl) {
                // Redirect user to Khalti checkout page
                window.location.href = data.sessionUrl;
            } else {
                toast.error(data.message || 'Failed to initialize payment session.');
            }

        } catch (error) {
            console.log(error);
            toast.error('Payment initialization failed.');
        }
    };


    // 🔁 Fetch appointments on page load
    useEffect(() => {
        if (token) {
            getUserAppoinments()
        }
    }, [token])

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
                                    onClick={() => appoinnmentKhalti(item._id)}
                                    className="text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300"
                                >
                                    Pay Online
                                </button>
                            )}

                            {/* Cancel Appointment */}
                            {!item.cancelled && !item.isCompleted && (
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













// import React, { useContext } from 'react'
// import { AppContext } from '../context/AppContext'
// import { useState } from 'react'
// import axios from 'axios'
// import { toast } from 'react-toastify'
// import { useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'

// const MyAppoinments = () => {

//     const { backendUrl, token, getDoctorsData } = useContext(AppContext)

//     const [appoinments, setAppoinments] = useState([])
//     const months = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"]



//     const slotDateFormat = (slotDate) => {
//         const dateArray = slotDate.split('_')
//         return dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2]
//     }
//     const navigate = useNavigate()

//     const getUserAppoinments = async () => {
//         try {
//             const { data } = await axios.get(backendUrl + '/api/user/appoinments', { headers: { token } })

//             if (data.success) {
//                 setAppoinments(data.appoinments.reverse())
//                 console.log(data.appoinments);

//             }

//         } catch (error) {
//             console.log(error);
//             toast.error(error.message)

//         }
//     }

//     const cancelAppoinment = async (appoinmentId) => {
//         try {

//             const { data } = await axios.post(backendUrl + '/api/user/cancel-appoinment', { appoinmentId }, { headers: { token } })
//             if (data.success) {
//                 toast.success(data.message)
//                 getUserAppoinments()
//                 getDoctorsData()
//             } else {
//                 toast.error(data.message)
//             }


//         } catch (error) {
//             console.log(error);
//             toast.error(error.message)

//         }
//     }

//     const initPay = (order) => {
//         const options = {
//             key: import.meta.env.VITE_STRIPE_KEY_ID = "ramdom#secret",
//             amount: order.amount,
//             currency: order.currency,
//             name: 'Appoinment Payment',
//             description: 'Appoinment Payment',
//             order_id: order.id,
//             receipt: order.receipt,
//             handler: async (response) => {
//                 console.log(response);

//                 try {
//                     const { data } = await axios.post(backendUrl + '/api/user/verifyStripe', response, { headers: { token } })
//                     if (data.success) {
//                         getUserAppoinments()
//                         navigate('/my-appoinments')
//                     }
//                 } catch (error) {
//                     console.log(error);
//                     toast.error(error.message)

//                 }

//             }
//         }
//         const rzp = new window.Stripe(options)
//         rzp.open()
//     }

//     const appoinnmentStripe = async (appoinmentId) => {
//         try {
//             const { data } = await axios.post(
//                 backendUrl + '/api/user/payment-stripe',
//                 { appoinmentId },
//                 { headers: { token } }
//             )

//             if (data.success && data.sessionUrl) {
//                 // Redirect to Stripe-hosted checkout
//                 window.location.href = data.sessionUrl
//             } else {
//                 toast.error(data.message || 'Unable to initialize payment.')
//             }
//         } catch (error) {
//             console.error(error)
//             toast.error('Payment initialization failed.')
//         }
//     }



//     // const appoinnmentStripe = async (appoinmentId) => {
//     //     try {
//     //         const { data } = await axios.post(backendUrl + '/api/user/payment-stripe', { appoinmentId }, { headers: { token } })

//     //         if (data.success) {
//     //             initPay(data.order)

//     //         }
//     //     } catch (error) {

//     //     }
//     // }

//     useEffect(() => {
//         if (token) {
//             getUserAppoinments()
//         }
//     }, [token])

//     return (
//         <div>
//             <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My Appoinment</p>
//             <div>
//                 {appoinments.map((item, index) => (
//                     <div className='grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b' key={index}>
//                         <div>
//                             <img className='w-32 bg-indigo-50' src={item.docData.image} alt="" />
//                         </div>
//                         <div className='flex-1 text-sm text-zinc-600'>
//                             <p className='text-neutral-800 font-semibold'>{item.docData.name}</p>
//                             <p>{item.docData.speciality}</p>
//                             <p className='text-zinc-700 font-medium mt-1'>Address:</p>
//                             <p className='text-xs'>{item.docData.address.line1}</p>
//                             <p className='text-xs'>{item.docData.address.line2}</p>
//                             <p className='text-xs mt-1'><span className='text-sm text-neutral-700 font-medium'>Date & Time:</span>{slotDateFormat(item.slotDate)} | {item.slotTime} </p>
//                         </div>
//                         <div></div>
//                         <div className='flex flex-col gap-2 justify-end'>
//                             {!item.cancelled && item.payment && !item.isCompleted && <button className='sm:min-w-48 py-2 border rounded text-stone-500 bg-indigo-50'>Paid</button>}
//                             {!item.cancelled && !item.payment && !item.isCompleted && <button onClick={() => appoinnmentStripe(item._id)} className=' text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300'>Pay Online</button>}
//                             {!item.cancelled && !item.isCompleted && <button onClick={() => cancelAppoinment(item._id)} className=' text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded hover:bg-red-600 hover:text-white transition-all duration-300 '>Cancel Appoinment</button>}
//                             {item.cancelled && !item.isCompleted && <button className='sm:min-w-48 py-2 border border-red-500 rounded text-red-500'>Appoinment cancelled</button>}
//                             {item.isCompleted && <button className='sm:min-w-48 py-2 border border-green-500 rounded text-green-500'>Completed</button>}
//                         </div>
//                     </div>
//                 ))}
//             </div>
//         </div>
//     )
// }

// export default MyAppoinments