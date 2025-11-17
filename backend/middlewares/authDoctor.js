import jwt from "jsonwebtoken";

const authDoctor = async (req, res, next) => {
    try {
        const token = req.headers['dtoken'];

        if (!token) {
            return res.json({ success: false, message: "Not Authorized, login again" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.docId = decoded.id;
        next();

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

export default authDoctor;







// import jwt from "jsonwebtoken"

// //user authentication middleware

// const authDoctor = async (req, res, next) => {
//     try {
//         const { dToken } = req.headers
//         if (!dToken) {
//             return res.json({ success: false, message: "Not Authorized login again" })
//         }
//         const token_decode = jwt.verify(dToken, process.env.JWT_SECRET)
//         req.body.docId = token_decode.id
//         next()

//     } catch (error) {
//         console.log(error);
//         res.json({ success: false, message: error.message })
//     }
// }

// export default authDoctor