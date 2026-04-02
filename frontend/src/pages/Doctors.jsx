import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { AppContext } from '../context/AppContext';
import DoctorCard from '../components/DoctorCard';

const Doctors = () => {
    const { speciality } = useParams();
    const [filterDoc, setFilterDoc] = useState([]);
    const [showFilter, setShowFilter] = useState(false);
    const [search, setSearch] = useState('');

    const navigate = useNavigate();
    const { doctors, backendUrl } = useContext(AppContext);


    useEffect(() => {
        const applyFilter = async () => {
            let filtered = doctors;

            if (speciality) {
                const specialityNormalized = speciality.toLowerCase();
                filtered = filtered.filter(doc => doc.speciality && doc.speciality.toLowerCase() === specialityNormalized);
            }

            if (search.trim() !== "") {
                try {
                    const { data } = await axios.get(`${backendUrl}/api/doctor/search`, {
                        params: {
                            q: search,
                            speciality
                        }
                    });
                    if (data.success) {
                        filtered = data.doctors;
                    }
                } catch (error) {
                    console.log(error);
                }
            }

            setFilterDoc(filtered);
        };

        applyFilter();
    }, [doctors, speciality, search, backendUrl]);

    return (
        <div>
            <p className="text-gray-600">Browse through the doctors specialist.</p>
            <div className="flex flex-col sm:flex-row items-start gap-5 mt-5">
                {/* LEFT FILTER SECTION */}
                <div className="w-full sm:w-64 flex flex-col gap-4 text-sm text-gray-600 border-r pr-4 sticky top-2">
                    {/* SEARCH BAR */}
                    <input
                        type="text"
                        placeholder="Search doctor..."
                        className="border px-4 py-2 rounded-lg w-full"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {/* FILTER BUTTONS */}
                    <p onClick={() => speciality === 'General physician' ? navigate('/doctors') : navigate('/doctors/General physician')} className={`px-3 py-1.5 border rounded cursor-pointer transition-all ${speciality === 'General physician' ? 'bg-indigo-100 text-black' : ''}`}>General physician</p>

                    <p onClick={() => speciality === 'Gynecologist' ? navigate('/doctors') : navigate('/doctors/Gynecologist')} className={`px-3 py-1.5 border rounded cursor-pointer transition-all ${speciality === 'Gynecologist' ? 'bg-indigo-100 text-black' : ''}`} >Gynecologist</p>
                    <p onClick={() => speciality === 'Dermatologist' ? navigate('/doctors') : navigate('/doctors/Dermatologist')} className={`px-3 py-1.5 border rounded cursor-pointer transition-all ${speciality === 'Dermatologist' ? 'bg-indigo-100 text-black' : ''}`}>  Dermatologist</p>

                    <p onClick={() => speciality === 'Pediatricians' ? navigate('/doctors') : navigate('/doctors/Pediatricians')} className={`px-3 py-1.5 border rounded cursor-pointer transition-all ${speciality === 'Pediatricians' ? 'bg-indigo-100 text-black' : ''}`}>Pediatricians</p>

                    <p onClick={() => speciality === 'Neurologist' ? navigate('/doctors') : navigate('/doctors/Neurologist')} className={`px-3 py-1.5 border rounded cursor-pointer transition-all ${speciality === 'Neurologist' ? 'bg-indigo-100 text-black' : ''}`}> Neurologist</p>

                    <p onClick={() => speciality === 'Gastroenterologist' ? navigate('/doctors') : navigate('/doctors/Gastroenterologist')} className={`px-3 py-1.5 border rounded cursor-pointer transition-all ${speciality === 'Gastroenterologist' ? 'bg-indigo-100 text-black' : ''}`}>Gastroenterologist</p>
                </div>

                {/* DOCTOR CARD LIST */}
                <DoctorCard doctorData={filterDoc} />

            </div>
        </div>
    );
};

export default Doctors;