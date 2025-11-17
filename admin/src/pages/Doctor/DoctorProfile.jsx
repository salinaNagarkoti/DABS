import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'

function DoctorProfile() {
    const { dToken, profileData, setProfileData, getProfileData, backendUrl } = useContext(DoctorContext)
    const { currency } = useContext(AppContext)

    const [isEdit, setIsEdit] = useState(false)
    const [localProfile, setLocalProfile] = useState(null)

    useEffect(() => {
        if (profileData) setLocalProfile(profileData)
    }, [profileData])

    useEffect(() => {
        if (dToken) getProfileData()
    }, [dToken])

    const updateProfile = async () => {
        try {
            if (!localProfile) return toast.error('Nothing to save')

            const updateData = {
                address: localProfile.address,
                fees: Number(localProfile.fees),
                available: !!localProfile.available
            }

            const { data } = await axios.post(backendUrl + '/api/doctor/update-profile', updateData, {
                headers: { dtoken: dToken }
            })

            if (data.success) {
                toast.success(data.message)
                setIsEdit(false)
                await getProfileData()
            } else {
                toast.error(data.message || 'Update failed')
            }
        } catch (error) {
            console.error(error)
            toast.error(error.message || 'Update error')
        }
    }

    const setLocalField = (updater) => {
        setLocalProfile(prev => {
            if (!prev) return prev
            const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
            setProfileData && setProfileData(next)
            return next
        })
    }

    if (!profileData || !localProfile) return <div className='m-5'>Loading profile...</div>

    return (
        <div className='min-h-[calc(100vh-200px)] w-full bg-gradient-to-br from-blue-50 via-white to-purple-50 py-10 px-4'>
            <div className='max-w-4xl mx-auto'>
                <div className='bg-white/90 backdrop-blur rounded-3xl shadow-2xl border border-white/60 overflow-hidden'>
                    <div className='p-6 sm:p-10 flex flex-col gap-10'>

                        <section className='flex flex-col sm:flex-row items-start sm:items-center gap-6'>
                            <div className='relative'>
                                <img
                                    className='w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover ring-4 ring-blue-100'
                                    src={profileData.image}
                                    alt={localProfile.name}
                                />
                            </div>

                            <div className='flex-1 flex flex-col gap-2'>
                                {isEdit ? (
                                    <input
                                        className='text-3xl font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 max-w-md focus:outline-none focus:ring-2 focus:ring-primary/60'
                                        type='text'
                                        value={localProfile.name}
                                        onChange={(e) => setLocalField(prev => ({ ...prev, name: e.target.value }))}
                                    />
                                ) : (
                                    <h1 className='text-3xl sm:text-4xl font-semibold text-gray-900'>{localProfile.name}</h1>
                                )}
                                <div className='flex items-center gap-2 text-gray-600 flex-wrap'>
                                    <p className='text-sm sm:text-base'>{localProfile.degree} · {localProfile.speciality}</p>
                                    <span className='px-3 py-1 border text-xs rounded-full bg-blue-50 text-blue-600'>{localProfile.experience}</span>
                                </div>
                                <div className='flex flex-wrap gap-3 text-xs sm:text-sm text-gray-600'>
                                    <span className='px-3 py-1 bg-green-50 text-green-600 rounded-full'>Doctor Panel</span>
                                    <span className={`px-3 py-1 rounded-full ${localProfile.available ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                        {localProfile.available ? 'Available' : 'Not Available'}
                                    </span>
                                </div>
                            </div>
                        </section>

                        <div className='grid md:grid-cols-2 gap-6'>
                            <section className='p-5 rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-blue-50/30 shadow-sm'>
                                <div className='flex items-center justify-between mb-4'>
                                    <h2 className='text-lg font-semibold text-gray-900'>Professional Info</h2>
                                    <span className='text-xs uppercase tracking-wide text-gray-400'>Profile</span>
                                </div>

                                <div className='space-y-5 text-sm text-gray-600'>
                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>About</p>
                                        {isEdit ? (
                                            <textarea
                                                className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                rows={4}
                                                value={localProfile.about}
                                                onChange={(e) => setLocalField(prev => ({ ...prev, about: e.target.value }))}
                                            />
                                        ) : (
                                            <p className='leading-6 text-gray-700'>{localProfile.about}</p>
                                        )}
                                    </div>

                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Appointment Fee</p>
                                        <div className='text-lg font-semibold text-gray-800'>
                                            {currency}
                                            {isEdit ? (
                                                <input
                                                    type='number'
                                                    className='ml-2 border rounded-lg px-3 py-1 w-32 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                    value={localProfile.fees}
                                                    onChange={(e) => setLocalField(prev => ({ ...prev, fees: e.target.value }))}
                                                />
                                            ) : (
                                                localProfile.fees
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className='p-5 rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-purple-50/30 shadow-sm'>
                                <div className='flex items-center justify-between mb-4'>
                                    <h2 className='text-lg font-semibold text-gray-900'>Clinic Information</h2>
                                    <span className='text-xs uppercase tracking-wide text-gray-400'>Contact</span>
                                </div>

                                <div className='space-y-4 text-sm text-gray-600'>
                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Address</p>
                                        {isEdit ? (
                                            <div className='space-y-2'>
                                                <input
                                                    className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                    type='text'
                                                    value={localProfile.address?.line1 || ''}
                                                    placeholder='Address line 1'
                                                    onChange={(e) => setLocalField(prev => ({
                                                        ...prev,
                                                        address: { ...prev.address, line1: e.target.value }
                                                    }))}
                                                />
                                                <input
                                                    className='w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/60'
                                                    type='text'
                                                    value={localProfile.address?.line2 || ''}
                                                    placeholder='Address line 2'
                                                    onChange={(e) => setLocalField(prev => ({
                                                        ...prev,
                                                        address: { ...prev.address, line2: e.target.value }
                                                    }))}
                                                />
                                            </div>
                                        ) : (
                                            <p className='font-medium text-gray-700 leading-6 whitespace-pre-line'>
                                                {[localProfile.address?.line1, localProfile.address?.line2].filter(Boolean).join('\n') || 'Not provided'}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <p className='text-xs text-gray-400 mb-1'>Availability</p>
                                        <label className='flex items-center gap-2 text-sm font-medium text-gray-700'>
                                            <input
                                                type='checkbox'
                                                className='w-4 h-4'
                                                checked={!!localProfile.available}
                                                onChange={(e) => isEdit && setLocalField(prev => ({ ...prev, available: e.target.checked }))}
                                                disabled={!isEdit}
                                            />
                                            Accepting appointments
                                        </label>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className='flex flex-wrap gap-4 justify-end'>
                            {isEdit && (
                                <button
                                    onClick={() => {
                                        setIsEdit(false)
                                        setLocalProfile(profileData)
                                    }}
                                    className='px-6 py-2.5 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition'
                                >
                                    Reset
                                </button>
                            )}
                            <button
                                onClick={isEdit ? updateProfile : () => setIsEdit(true)}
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

export default DoctorProfile