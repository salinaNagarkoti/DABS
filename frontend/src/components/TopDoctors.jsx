import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import DoctorCard from './DoctorCard'

const TopDoctors = () => {
    const navigate = useNavigate()
    const { doctors } = useContext(AppContext)
    return (
        <>
            <DoctorCard doctorData={doctors.slice(0, 10)} title="Top Doctors to Book" description="Simply browse through our extensive list of trusted doctors." />
        </>
    )
}

export default TopDoctors