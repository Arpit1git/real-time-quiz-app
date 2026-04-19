import Router from 'express';
import { verifyToken }  from '../middleware/auth.middleware.js';
import {registerUserController,loginUserController,getMeController,logoutUserController,refreshTokenController} from '../controller/auth.Controller.js';



export const authRouter = Router();



/**
 * @route post 
 * @description register a user
 * @access public 
 */

authRouter.post("/register",registerUserController);

/**
 * @route post  
 * @description login a user    
 * @access public
 */

authRouter.post("/login",loginUserController);  


/**
 * @route post
 * @description refresh access token
 * @access private
 */

authRouter.post("/refresh",refreshTokenController);


/**
 * @route get
 * @description get current logged in user details
 * @access private          
 */

authRouter.get("/me",verifyToken,getMeController);   

/**
 * @route post
 * @description add token to blacklist and logout user
 * @access private
 */


authRouter.post("/logout",verifyToken,logoutUserController); 

 
