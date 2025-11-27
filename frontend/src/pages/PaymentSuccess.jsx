// import React, { useEffect, useContext } from "react";
// import axios from "axios";
// import { AppContext } from "../context/AppContext";
// import { toast } from "react-toastify";
// import { useNavigate, useSearchParams } from "react-router-dom";

// const PaymentSuccess = () => {
//     const { backendUrl, token } = useContext(AppContext);
//     const [searchParams] = useSearchParams();
//     const navigate = useNavigate();

//     const pidx = searchParams.get("pidx");

//     useEffect(() => {
//         const verifyPayment = async () => {
//             if (!pidx) return;

//             try {
//                 const { data } = await axios.post(
//                     `${backendUrl}/api/user/khalti/verify`,
//                     { pidx },
//                     { headers: { token } }
//                 );

//                 if (data.success) {
//                     toast.success("Payment successful!");
//                     navigate("/my-appoinments");
//                 } else {
//                     toast.error("Payment failed!");
//                 }
//             } catch (error) {
//                 toast.error("Verification failed!");
//             }
//         };

//         verifyPayment();
//     }, [pidx]);

//     return (
//         <div className="flex justify-center items-center h-screen">
//             <h2 className="text-xl font-semibold text-green-700">
//                 Verifying Payment...
//             </h2>
//         </div>
//     );
// };

// export default PaymentSuccess;


import React, { useEffect, useContext, useState } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";

const PaymentSuccess = () => {
    const { backendUrl, token } = useContext(AppContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    const [searchParams] = useSearchParams();
    const pidx = searchParams.get("pidx");
    const appointmentId = searchParams.get("appointmentId");
    const amount = searchParams.get("amount"); // in rupees (e.g., "500")

    useEffect(() => {
        if (!pidx || !appointmentId || !amount) {
            toast.error("Invalid payment link");
            return navigate("/my-appoinments");
        }

        const verifyPayment = async () => {
            try {
                const { data } = await axios.post(
                    `${backendUrl}/api/user/khalti/verify`,
                    { pidx, appointmentId, amount: Number(amount) },  // ← send appointmentId
                    { headers: { token } } // token still works if user is logged in
                );

                if (data.success) {
                    toast.success("Payment successful!");
                } else {
                    toast.error(data.message || "Payment failed");
                }
            } catch (err) {
                toast.error("Verification failed");
            }
            navigate("/my-appoinments");
        };

        verifyPayment();
    }, [pidx, appointmentId, amount]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <h2 className="text-xl font-semibold text-blue-600">Verifying Payment...</h2>
            </div>
        );
    }

    return (
        <div className="flex justify-center items-center h-screen">
            <h2 className="text-xl font-semibold text-green-700">Payment Verified! Redirecting...</h2>
        </div>
    );
};

export default PaymentSuccess;