import User from '../models/userSchema.js'; 
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {generateAcessAndRefreshToken} from '../utils/generateToken.Util.js';
import { blacklist } from '../models/blaklist.model.js'; 

/**
 * @name registerUser
 * @description register a user, expects username, email and password in the request body
 * @access public 
 */


export const registerUserController = async (req, res) => {
    try {


        const { name, email, password } = req.body;


        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All credentials required",
            });
        }

      
        const findUser = await User.findOne({
            $or: [
                { name },
                { email }
            ]
        });

        if (findUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists",
            });
        }

     
        const hash = await bcrypt.hash(password, 10);

       
        const user = await User.create({
            name,
            email,
            password: hash,
        });

        return res.status(201).json({
             success:true,
             message:"Registerd successfully"
        })


    } catch (error) {
        console.error("Error from registerUser:", error.message);
        // Ensure the frontend gets an error response
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


/***
 * @name loginUser
 * @description Logs in a user and sets access/refresh tokens in cookies
 * @access public
 */


export const loginUserController  = async(req,res)=>{
    try {
        const {email,password} = req.body;

        if(!email || !password){
             return res.status(400).json({
                 success:false,
                 message:"Both Email and Password are required"
             })
        }

        const searchUser = await User.findOne({
              email
        }).select("+password")

        if(!searchUser){
             return res.status(401).json({
                success:false,
                message:"Invalid email or password"
             })
        }

        const verifyPassword = await bcrypt.compare(password,searchUser.password);

        if (!verifyPassword ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const {accessToken,refreshToken} = await generateAcessAndRefreshToken(searchUser._id);

        if(!accessToken || !refreshToken){
             console.error("Error from login throuh generateAcessAndRefreshToken",accessToken,refreshToken);
             return res.status(500).json({
                 success:false,
                 message:"Internal Server Error",
             })
        }


        const cookieOptions = {
            httpOnly:true,
            // secure: process.env.NODE_ENV === "production",
            maxAge:7*24*60*60*1000,
        }

        searchUser.refreshToken=refreshToken;

        await searchUser.save({ validateBeforeSave: false });
        

        return res.status(200)
         .cookie("refreshToken",refreshToken,cookieOptions)
         .cookie("accessToken",accessToken,{ ...cookieOptions, maxAge: 15 * 60 * 1000 })
         .json({
            success:true,
            message:"Login successfully",
            user: { id: searchUser._id, name: searchUser.username, email: searchUser.email }
         });

    } catch (error) {
         console.error("Error from loginUser:", error.message);
     
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

/**
 * @name refreshTokenController
 * @description Verifies a valid refresh token and issues a fresh access token to keep the user logged in without requiring credentials.
 * @access public 
 */


export const refreshTokenController = async(req,res)=>{

    try {

        const incomingRefreshToken = req.cookies?.refreshToken;

        if (!incomingRefreshToken) {
            console.log("Refresh token not found, please login again");
            
            return res.status(401).json({
                success: false,
                message: "Refresh token not found, please login again"
            });
        }

        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
      
        const findUser = await User.findById(decodedToken.id).select("+refreshToken");

        console.log("finduser :",findUser.refreshToken);
        

        if(!findUser){
            console.log("User not found, please login again");
            
             return res.status(401).json({
                success:false,
                message:"User not found, please login again"
             })         
        }

        console.log("\n incomingRefreshToken :",incomingRefreshToken);
        

        if(findUser.refreshToken != incomingRefreshToken){
            console.log("Refresh token is invalid or expired");
            
             return res.status(401).json({
                success:false,
               message: "Refresh token is invalid or expired",
             })
        }


        const accessToken = jwt.sign({id:findUser._id},process.env.ACCESS_TOKEN_SECRET,{expiresIn:'15m'});
         
        const cookieOptions = {
            httpOnly: true,
            // secure: process.env.NODE_ENV === 'production',
            // sameSite: 'strict',

        };

        return res
        .status(200)
        .cookie("accessToken",accessToken,{ ...cookieOptions, maxAge: 15 * 60 * 1000 })
        .json({
            success:true,
            message:"Access token refreshed successfully",
        })

    } catch (error) {
        console.error("Error from refreshToken:",error.message);

      if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Refresh token is expired or invalid, please login again",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}



/**
 * @name me
 * @description Retrieves the currently authenticated user's profile information based on their access token.
 * @access private
 */


export const getMeController = async(req,res)=>{
     try {
       console.log("me route runs");
       
        return res.status(200).json({
               success:true,
               message:"",
               user:req.user,
        })
        
     } catch (error) {
        console.error("Error from me route :",error.message);

         return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
     }
}



/***
 * @name logoutUser
 * @description Logs out a user by clearing cookies, blacklisting the access token, and removing the refresh token
 * @access private
 */

export const logoutUserController = async (req, res) => {
    try {

        const accessToken = req.token; 


        if (accessToken) {
            await blacklist.create({ token: accessToken });
        }

  
        await User.findByIdAndUpdate(
            req.user._id, 
            {
                $unset: {
                    refreshToken: 1 
                }
            },
            {
                new: true
            }
        );

      
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production"
        };

        
        return res
            .status(200)
            .clearCookie("accessToken", cookieOptions)
            .clearCookie("refreshToken", cookieOptions)
            .json({
                success: true,
                message: "Logged out successfully"
            });

    } catch (error) {
        console.error("Error from logoutUser:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};