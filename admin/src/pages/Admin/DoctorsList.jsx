import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'

const DoctorsList = () => {
    const { doctors, aToken, getAllDoctors, changeAvailability } = useContext(AdminContext)

    useEffect(() => {
        if (aToken) {
            getAllDoctors()
        }
    }, [aToken])
    return (
        <div className='flex flex-col items-center gap-4 text-gray-900 md:mx-10 w-full'>
            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-5 gap-y-6 px-3 sm:px-0'>
                {doctors.slice(0, 10).map((item, index) => (
                    <div
                        key={item._id || index}
                        className='border border-blue-200 rounded-2xl overflow-hidden relative cursor-pointer hover:-translate-y-2 transition-all duration-300 bg-white flex flex-col h-full shadow-sm'
                    >
                        <span className={`absolute top-4 right-4 w-3 h-3 rounded-full ${item.available ? 'bg-green-500' : 'bg-red-400'}`}></span>
                        <div className='flex items-center justify-center pt-6'>
                            <img
                                className="w-48 h-48 rounded-2xl object-cover"
                                src={item.image}
                                alt={item.name}
                            />
                        </div>

                        <div className='p-4 flex flex-col gap-2 flex-1'>
                            <p className='text-gray-900 text-lg font-medium line-clamp-1'>{item.name}</p>
                            <p className='text-gray-600 text-sm line-clamp-1'>{item.speciality}</p>
                            <div className='mt-2 flex items-center gap-1 text-sm' onChange={() => changeAvailability(item._id)}>
                                <input type="checkbox" checked={item.available} />
                                <label>Available</label>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* {showCta && (
            <button
                onClick={() => { navigate('/doctors'); scrollTo(0, 0) }}
                className='bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10 hover:bg-blue-100 transition'
            >
                more
            </button>
        )}  */}
        </div>
    )
}

export default DoctorsList