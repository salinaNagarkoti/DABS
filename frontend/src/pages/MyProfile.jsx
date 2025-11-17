import React, { useContext, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import axios from 'axios'
import { toast } from 'react-toastify'

const MyProfile = () => {

    const { userData, setUserData, token, backendUrl, loadUserProfileData } = useContext(AppContext)

    const [isEdit, setIsEdit] = useState(false)
    const [image, setImage] = useState(false)

    const updateUserProfileData = async () => {

        try {
            const formData = new FormData()

            formData.append('name', userData.name)
            formData.append('phone', userData.phone)
            formData.append('address', JSON.stringify(userData.address))
            formData.append('gender', userData.gender)
            formData.append('dob', userData.dob)

            image && formData.append('image', image)

            const { data } = await axios.post(backendUrl + '/api/user/update-profile', formData, { headers: { token } })

            if (data.success) {
                toast.success(data.message)
                await loadUserProfileData()
                setIsEdit(false)
                setImage(false)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message)

        }
    }


    return userData && (
        <div className='min-h-[calc(100vh-200px)] w-full bg-gradient-to-br from-blue-50 via-white to-purple-50 py-10 px-4'>
            <div className='max-w-4xl mx-auto'>
                <div className='bg-white/90 backdrop-blur rounded-3xl shadow-2xl border border-white/60 overflow-hidden'>
                    <div className='p-6 sm:p-10 flex flex-col gap-10'>

                        {/* Header */}
                        <section className='flex flex-col sm:flex-row items-start sm:items-center gap-6'>
                            <div className='relative'>
                                {isEdit ? (
                                    <label htmlFor="image">
                                        <div className='cursor-pointer group'>
                                            <img
                                                className='w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover ring-4 ring-blue-100 opacity-90 group-hover:opacity-100 transition'
                                                src={image ? URL.createObjectURL(image) : userData.image}
                                                alt={userData.name}
                                            />
                                            <div className='absolute inset-0 bg-black/30 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-white text-xs'>
                                                Change Photo
                                            </div>
                                        </div>
                                        <input onChange={(e) => setImage(e.target.files[0])} type="file" id='image' hidden />
                                    </label>
                                ) : (
                                    <img
                                        className='w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover ring-4 ring-blue-100'
                                        src={userData.image}
                                        alt={userData.name}
                                    />
                                )}
                            </div>

                            <div className='flex-1 flex flex-col gap-2'>
                                {isEdit ? (
                                    <input
                                        className='text-3xl font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 max-w-md focus:outline-none focus:ring-2 focus:ring-primary/60'
                                        type="text"
                                        value={userData.name}
                                        onChange={(e) => setUserData(prev => ({ ...prev, name: e.target.value }))}
                                    />
                                ) : (
                                    <h1 className='text-3xl sm:text-4xl font-semibold text-gray-900'>{userData.name}</h1>
                                )}
                                <p className='text-gray-500 text-sm sm:text-base'>Member since {new Date(userData.date || Date.now()).toLocaleDateString()}</p>
                                <div className='flex flex-wrap gap-3 text-xs sm:text-sm text-gray-600'>
                                    <span className='px-3 py-1 bg-blue-50 text-blue-600 rounded-full'>Verified Patient</span>
                                    <span className='px-3 py-1 bg-purple-50 text-purple-600 rounded-full'>{userData.gender || 'N/A'}</span>
                                </div>
                            </div>
                        </section>

                        <div className='grid md:grid-cols-2 gap-6'>

                            {/* Contact Information */}
                            <section className='p-5 rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-blue-50/30 shadow-sm'>
                                <div className='flex items-center justify-between mb-4'>
                                    <h2 className='text-lg font-semibold text-gray-900'>Contact Information</h2>
                                    <span className='text-xs uppercase tracking-wide text-gray-400'>Primary</span>
                                </div>

                                <div className='space-y-4 text-sm text-gray-600'>
                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Email</p>
                                        <p className='font-medium text-blue-600 break-all'>{userData.email}</p>
                                    </div>

                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Phone</p>
                                        {isEdit ? (
                                            <input
                                                className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                type="text"
                                                value={userData.phone}
                                                onChange={(e) => setUserData(prev => ({ ...prev, phone: e.target.value }))}
                                            />
                                        ) : (
                                            <p className='font-medium'>{userData.phone || 'Not provided'}</p>
                                        )}
                                    </div>

                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Address</p>
                                        {isEdit ? (
                                            <div className='space-y-2'>
                                                <input
                                                    className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                    type="text"
                                                    value={userData.address?.line1 || ''}
                                                    placeholder='Address line 1'
                                                    onChange={(e) => setUserData(prev => ({
                                                        ...prev,
                                                        address: { ...prev.address, line1: e.target.value }
                                                    }))}
                                                />
                                                <input
                                                    className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                    type="text"
                                                    value={userData.address?.line2 || ''}
                                                    placeholder='Address line 2'
                                                    onChange={(e) => setUserData(prev => ({
                                                        ...prev,
                                                        address: { ...prev.address, line2: e.target.value }
                                                    }))}
                                                />
                                            </div>
                                        ) : (
                                            <p className='font-medium text-gray-700 leading-6 whitespace-pre-line'>
                                                {[userData.address?.line1, userData.address?.line2].filter(Boolean).join('\n') || 'Not provided'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>

                            {/* Basic Information */}
                            <section className='p-5 rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-purple-50/30 shadow-sm'>
                                <div className='flex items-center justify-between mb-4'>
                                    <h2 className='text-lg font-semibold text-gray-900'>Basic Information</h2>
                                    <span className='text-xs uppercase tracking-wide text-gray-400'>Personal</span>
                                </div>

                                <div className='space-y-4 text-sm text-gray-600'>
                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Gender</p>
                                        {isEdit ? (
                                            <select
                                                className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                value={userData.gender || ''}
                                                onChange={(e) => setUserData(prev => ({ ...prev, gender: e.target.value }))}
                                            >
                                                <option value="">Select gender</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        ) : (
                                            <p className='font-medium'>{userData.gender || 'Not specified'}</p>
                                        )}
                                    </div>

                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Date of Birth</p>
                                        {isEdit ? (
                                            <input
                                                type="date"
                                                className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                value={userData.dob || ''}
                                                onChange={(e) => setUserData(prev => ({ ...prev, dob: e.target.value }))}
                                            />
                                        ) : (
                                            <p className='font-medium'>{userData.dob || 'Not specified'}</p>
                                        )}
                                    </div>

                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Patient ID</p>
                                        <p className='font-mono text-sm text-gray-500'>#{userData._id?.slice(-6) || 'N/A'}</p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Action Buttons */}
                        <div className='flex flex-wrap gap-4 justify-end'>
                            {isEdit && (
                                <button
                                    onClick={() => {
                                        setIsEdit(false)
                                        setImage(false)
                                        loadUserProfileData()
                                    }}
                                    className='px-6 py-2.5 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition'
                                >
                                    Reset
                                </button>
                            )}
                            <button
                                onClick={isEdit ? updateUserProfileData : () => setIsEdit(true)}
                                className='px-8 py-3 rounded-full bg-primary text-white font-semibold shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition'
                            >
                                {isEdit ? 'Save Changes' : 'Edit Profile'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MyProfile