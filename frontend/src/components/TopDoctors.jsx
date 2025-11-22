import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import DoctorCard from './DoctorCard'
import axios from 'axios'

const TopDoctors = () => {
    const navigate = useNavigate()
    const { backendUrl } = useContext(AppContext)
    const [topDoctors, setTopDoctors] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchTopDoctors = async () => {
            try {
                setLoading(true)
                const { data } = await axios.get(`${backendUrl}/api/doctor/top`, {
                    params: {
                        limit: 10
                    }
                })
                if (data.success) {
                    setTopDoctors(data.doctors)
                }
            } catch (error) {
                console.error('Error fetching top doctors:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchTopDoctors()
    }, [backendUrl])

    if (loading) {
        return (
            <div className='flex flex-col items-center gap-4 text-gray-900 md:mx-10 w-full py-10'>
                <p className='text-gray-500'>Loading top doctors...</p>
            </div>
        )
    }

    return (
        <>
            <DoctorCard doctorData={topDoctors} title="Top Doctors to Book" description="Simply browse through our extensive list of trusted doctors." />
        </>
    )
}

export default TopDoctors