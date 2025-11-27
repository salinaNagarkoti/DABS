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
    // const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    // const pidx = searchParams.get("pidx");
    // const amount = parseFloat(searchParams.get("amount")); // Pass amount in URL from initiate redirect if needed, or fetch

    // useEffect(() => {
    //     const verifyPayment = async () => {
    //         if (!pidx || !amount) {
    //             toast.error("Missing payment details");
    //             setLoading(false);
    //             return navigate("/my-appoinments");
    //         }

    //         try {
    //             const { data } = await axios.post(
    //                 `${backendUrl}/api/user/khalti/verify`,
    //                 { pidx, amount }, // Send amount (rupees) like PHP
    //                 { headers: { token } }
    //             );

    //             if (data.success) {
    //                 toast.success(data.message);
    //                 navigate("/my-appoinments");
    //             } else {
    //                 toast.error(data.message);
    //             }
    //         } catch (error) {
    //             toast.error(error.response?.data?.message || "Verification failed");
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     if (pidx) verifyPayment();
    // }, [pidx, amount, backendUrl, token, navigate]);
    const [searchParams] = useSearchParams();
    const pidx = searchParams.get("pidx");
    const amount = searchParams.get("amount"); // in rupees (e.g., "500")

    useEffect(() => {
        if (!pidx || !amount) {
            toast.error("Invalid payment URL");
            navigate("/my-appoinments");
            return;
        }

        const verify = async () => {
            try {
                const { data } = await axios.post(
                    backendUrl + "/api/user/khalti/verify",
                    { pidx, amount: Number(amount) },
                    { headers: { token } }
                );

                if (data.success) {
                    toast.success("Test Payment Success!");
                } else {
                    toast.error(data.message);
                }
                navigate("/my-appoinments");
            } catch (err) {
                toast.error("Verification failed");
                navigate("/my-appoinments");
            }
        };

        verify();
    }, []);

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