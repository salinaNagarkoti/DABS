import React, { useEffect, useState } from 'react'
import { useContext } from 'react'
import { AppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import DoctorCard from './DoctorCard'
import axios from 'axios'

const RelatedDoctors = ({ speciality, docId }) => {

    const { backendUrl } = useContext(AppContext)
    const navigate = useNavigate()

    const [relDoc, setRelDocs] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchRelatedDoctors = async () => {
            if (!speciality) {
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                const { data } = await axios.get(`${backendUrl}/api/doctor/top`, {
                    params: {
                        category: speciality,
                        limit: 8,
                        excludeId: docId
                    }
                })
                if (data.success) {
                    setRelDocs(data.doctors)
                }
            } catch (error) {
                console.error('Error fetching related doctors:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchRelatedDoctors()
    }, [speciality, docId, backendUrl])

    if (loading) {
        return (
            <div className='flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10'>
                <p className='text-gray-500'>Loading related doctors...</p>
            </div>
        )
    }

    if (relDoc.length === 0) {
        return null
    }

    return (
        <DoctorCard
            title={'Related Doctors'}
            description={'Doctors with similar speciality and expertise.'}
            doctorData={relDoc} />
    )
}

export default RelatedDoctors