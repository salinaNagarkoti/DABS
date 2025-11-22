import React, { useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";

const PaymentSuccess = () => {
    const { backendUrl, token } = useContext(AppContext);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const pidx = searchParams.get("pidx");

    useEffect(() => {
        const verifyPayment = async () => {
            if (!pidx) return;

            try {
                const { data } = await axios.post(
                    `${backendUrl}/api/user/khalti/verify`,
                    { pidx },
                    { headers: { token } }
                );

                if (data.success) {
                    toast.success("Payment successful!");
                    navigate("/my-appoinments");
                } else {
                    toast.error("Payment failed!");
                }
            } catch (error) {
                toast.error("Verification failed!");
            }
        };

        verifyPayment();
    }, [pidx]);

    return (
        <div className="flex justify-center items-center h-screen">
            <h2 className="text-xl font-semibold text-green-700">
                Verifying Payment...
            </h2>
        </div>
    );
};

export default PaymentSuccess;
