import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

function DoctorCard({ doctorData = [], title, description, showCta = true }) {
    const navigate = useNavigate();
    const { backendUrl, token, userData, getDoctorsData } = useContext(AppContext);

    // Local state for hover & selected rating per doctor
    const [hoveredRating, setHoveredRating] = useState({});
    const [selectedRating, setSelectedRating] = useState({});

    // Submit rating
    const submitRating = async (doctorId, rating) => {
        if (!token) {
            toast.warn('Please login to rate');
            return navigate('/login');
        }

        try {
            const { data } = await axios.post(
                `${backendUrl}/api/rating/doctor/${doctorId}`,
                { rating },
                { headers: { token } }
            );

            if (data.success) {
                toast.success('Thank you for rating!');
                setSelectedRating(prev => ({ ...prev, [doctorId]: rating }));
                getDoctorsData?.(); // Refresh doctors list to update average
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to rate');
        }
    };

    // Render interactive stars
    const renderStars = (doctorId, currentAvg = 0) => {
        const userRating = selectedRating[doctorId] || 0;
        const displayRating = userRating > 0 ? userRating : currentAvg;
        const hoverRating = hoveredRating[doctorId] || 0;

        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            submitRating(doctorId, star);
                        }}
                        onMouseEnter={() => setHoveredRating(prev => ({ ...prev, [doctorId]: star }))}
                        onMouseLeave={() => setHoveredRating(prev => ({ ...prev, [doctorId]: 0 }))}
                        className="transition-all duration-200 transform hover:scale-110"
                    >
                        <span
                            className={`text-2xl ${star <= (hoverRating || displayRating)
                                ? 'text-yellow-500 drop-shadow-md'
                                : 'text-gray-300'
                                }`}
                        >
                            ★
                        </span>
                    </button>
                ))}
                {displayRating > 0 && (
                    <span className="ml-2 text-sm font-medium text-gray-600">
                        {displayRating.toFixed(1)}
                    </span>
                )}
            </div>
        );
    };

    return (
        <div className='flex flex-col items-center gap-4 text-gray-900 md:mx-10 w-full'>
            {title && <h1 className='text-3xl font-medium text-center'>{title}</h1>}
            {description && <p className='sm:w-1/3 text-center text-sm'>{description}</p>}

            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-5 gap-y-6 px-3 sm:px-0'>
                {doctorData?.map((item) => (
                    <div
                        key={item._id}
                        onClick={() => { navigate(`/appoinment/${item._id}`); window.scrollTo(0, 0); }}
                        className='border border-blue-200 rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-2 transition-all duration-300 bg-white flex flex-col h-full shadow-sm'
                    >
                        <div className='flex items-center justify-center pt-6'>
                            <img
                                className="w-48 h-48 rounded-2xl object-cover"
                                src={item.image}
                                alt={item.name}
                            />
                        </div>

                        <div className='p-4 flex flex-col gap-3 flex-1'>
                            {/* Availability */}
                            <div className={`flex items-center gap-2 text-sm ${item.available ? 'text-green-500' : 'text-gray-500'}`}>
                                <span className={`w-2 h-2 rounded-full ${item.available ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                <span>{item.available ? 'Available' : 'Not Available'}</span>
                            </div>

                            {/* Name & Speciality */}
                            <p className='text-gray-900 text-lg font-medium line-clamp-1'>{item.name}</p>
                            <p className='text-gray-600 text-sm line-clamp-1'>{item.speciality}</p>

                            {/* Interactive Star Rating */}
                            <div className="mt-2">
                                {renderStars(item._id, item.averageRating)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showCta && (
                <button
                    onClick={() => { navigate('/doctors'); window.scrollTo(0, 0); }}
                    className='bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10 hover:bg-blue-100 transition'
                >
                    more
                </button>
            )}
        </div>
    );
}

export default DoctorCard;