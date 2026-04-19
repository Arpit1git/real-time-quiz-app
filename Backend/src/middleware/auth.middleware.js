import jwt from 'jsonwebtoken';
import User from '../models/userSchema.js';
import { blacklist } from '../models/blaklist.model.js'; // FIXED: Added curly braces

/***
 * @name verifyToken
 * @description Middleware to verify JWT access token and check if it is blacklisted
 * @access private
 */
export const verifyToken = async (req, res, next) => {
    try {
        
        const accessToken = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

        if (!accessToken) {
            return res.status(401).json({
                success: false,
                message: "User not authorized - No token provided"
            });
        }

        const isBlackListed = await blacklist.findOne({ token: accessToken });
        
        if (isBlackListed) {
            return res.status(401).json({ 
                success: false, 
                message: "Token has been revoked. Please log in again." 
            });
        }

        const decode = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);

        // Optimization: Added .select("-password") so we don't accidentally pass the hashed password into req.user
        const searchUser = await User.findById(decode.id).select("-password");

        if (!searchUser) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.user = searchUser;
        req.token = accessToken; 
        next();

    } catch (error) {
        console.error("Error from verifyToken: ", error.message);

        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: error.message || "Invalid or expired token",
            });
        }
        
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};