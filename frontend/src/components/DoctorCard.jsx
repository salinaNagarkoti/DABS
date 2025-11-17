import React from 'react'
import { useNavigate } from 'react-router-dom';

function DoctorCard({ doctorData = [], title, description, showCta = true }) {
    const navigate = useNavigate()
    // Simply browse through our extensive list of trusted doctors.

    return (
        <div className='flex flex-col items-center gap-4 text-gray-900 md:mx-10 w-full'>
            {title && (
                <h1 className='text-3xl font-medium text-center'>{title}</h1>
            )}
            {description && (
                <p className='sm:w-1/3 text-center text-sm'>{description}</p>
            )}

            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-5 gap-y-6 px-3 sm:px-0'>
                {doctorData.slice(0, 10).map((item, index) => (
                    <div
                        key={item._id || index}
                        onClick={() => { navigate(`/appoinment/${item._id}`); scrollTo(0, 0) }}
                        className='border border-blue-200 rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-2 transition-all duration-300 bg-white flex flex-col h-full shadow-sm'
                    >
                        <div className='flex items-center justify-center pt-6'>
                            <img
                                className="w-48 h-48 rounded-2xl object-cover"
                                src={item.image}
                                alt={item.name}
                            />
                        </div>

                        <div className='p-4 flex flex-col gap-2 flex-1'>
                            <div className={`flex items-center gap-2 text-sm ${item.available ? 'text-green-500' : 'text-gray-500'}`}>
                                <span className={`w-2 h-2 rounded-full ${item.available ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                <span>{item.available ? 'Available' : 'Not Available'}</span>
                            </div>
                            <p className='text-gray-900 text-lg font-medium line-clamp-1'>{item.name}</p>
                            <p className='text-gray-600 text-sm line-clamp-1'>{item.speciality}</p>
                        </div>
                    </div>
                ))}
            </div>

            {showCta && (
                <button
                    onClick={() => { navigate('/doctors'); scrollTo(0, 0) }}
                    className='bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10 hover:bg-blue-100 transition'
                >
                    more
                </button>
            )}
        </div>
    )
}

export default DoctorCard