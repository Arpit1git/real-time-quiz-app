import jwt from 'jsonwebtoken';
import User from '../models/userSchema.js';


export const generateAcessAndRefreshToken = async(userId) => {
    try {
        const findUser = await User.findById(userId);

        if (!findUser) {
            throw new Error("User not found");
        }

        const accessToken = jwt.sign(
            { id: userId },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '15m' }
        );

        const refreshToken = jwt.sign(
            { id: userId },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: '7d' }
        );

        findUser.refreshToken = refreshToken;

        await findUser.save({ validateBeforeSave: false });

        return { refreshToken, accessToken };

    } catch (error) {
        console.error("Error from generateAcessAndRefreshToken at utils:", error.message);
        throw error;
    }
}