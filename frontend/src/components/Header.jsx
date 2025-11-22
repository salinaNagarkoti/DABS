import React from 'react'
import { assets } from '../assets/assets'

const Header = () => {
    return (
        <div className='relative flex flex-col md:flex-row flex-wrap bg-primary rounded-lg overflow-hidden shadow-2xl'>
            {/* Hospital Background with Opacity */}
            <div
                className='absolute inset-0 bg-cover bg-center bg-no-repeat'
                style={{
                    backgroundImage: `url(${assets.hospital})`,
                    opacity: 0.5
                }}
            />

            {/* Gradient Overlay for better text readability */}
            <div />

            {/* Content Container */}
            <div className='relative z-10 flex flex-col md:flex-row w-full px-6 md:px-10 lg:px-20'>
                {/* Left Side - Content */}
                <div className='md:w-1/2 flex flex-col items-start justify-center gap-6 py-12 md:py-16 lg:py-20'>
                    {/* Main Heading */}
                    <div className='space-y-3'>
                        <h1 className='text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-white font-bold leading-tight tracking-tight'>
                            Book Appointment <br />
                            <span className='text-blue-100'>With Trusted Doctors</span>
                        </h1>
                        <div className='h-1 w-20 bg-white/80 rounded-full' />
                    </div>

                    {/* Description Section */}
                    <div className='flex flex-col sm:flex-row items-start sm:items-center gap-4 text-white/95 max-w-lg'>
                        <div className='flex-shrink-0'>
                            <img
                                className='w-24 sm:w-28 drop-shadow-lg'
                                src={assets.group_profiles}
                                alt="Trusted doctors"
                            />
                        </div>
                        <p className='text-sm sm:text-base font-light leading-relaxed'>
                            Simply browse through our extensive list of trusted doctors,{' '}
                            <br className='hidden sm:block' />
                            schedule your appointment hassle-free with just a few clicks.
                        </p>
                    </div>

                    {/* CTA Button */}
                    <a
                        href="#speciality"
                        className='group flex items-center gap-2 bg-white hover:bg-blue-50 text-gray-800 hover:text-primary px-8 py-4 rounded-full text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 mt-2'
                    >
                        <span>Book Appointment</span>
                        <img
                            className='w-4 h-4 transition-transform duration-300 group-hover:translate-x-1'
                            src={assets.arrow_icon}
                            alt="arrow"
                        />
                    </a>

                    {/* Trust Indicators */}
                    <div className='flex items-center gap-6 mt-4 text-white/80 text-xs sm:text-sm'>
                        <div className='flex items-center gap-2'>
                            <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse' />
                            <span>100+ Verified Doctors</span>
                        </div>
                        <div className='flex items-center gap-2'>
                            <div className='w-2 h-2 bg-blue-300 rounded-full animate-pulse' />
                            <span>24/7 Support</span>
                        </div>
                    </div>
                </div>

                {/* Right Side - Image */}
                <div className='md:w-1/2 relative flex items-end justify-center md:justify-end pt-8 md:pt-0'>
                    <div className='relative w-full max-w-md md:max-w-lg'>
                        <div className='absolute inset-0 bg-gradient-to-t from-primary/50 to-transparent rounded-lg blur-sm' />
                        <img
                            className='relative w-full h-auto rounded-lg drop-shadow-2xl transform hover:scale-105 transition-transform duration-500'
                            src={assets.header_img}
                            alt="Healthcare professionals"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Header