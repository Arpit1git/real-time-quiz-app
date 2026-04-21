import apiClient from '../../../api/apiClient.ts';

import type {AuthResponse,RegisterResult,LoginResult,User} from '../types/index.ts';



export const  getMe = async()=>{
        try {

            const res = await apiClient.get<User>("/api/auth/me");
            
            if(res.data && res.status==200){
                return res.data;
            }
            
        } catch (error:any) {
            
        }
}

const login  = async(email:string,password:string): Promise<LoginResult>=>{
    
    try {

        const response = await apiClient.post<AuthResponse>("/api/auth/login",{email,password})
        
        if(response.data.success){
            return {
               success: true, 
               data: response.data
            }
        }

        return {
            success:false,
            error: "Login failed. Please check your credentials.",
        }


    } catch (error:any) {

        console.error("Error from loginUser :",error);

        return { 
            success: false, 
            error: error.response?.data?.message || 'Login failed. Please try again.' 
        };
    }
 
}





    
const registerUser = async(name:string,email:string,password:string):Promise<RegisterResult>=>{
        try {

            const response = await apiClient.post("/api/auth/register",{name,email,password});

            if(response.data.success){
                return {
                    success:response.data.success,
                    message:response.data.message
                }
            }else{
                return{
                    success:false,
                    error: response?.data?.message
                }
            }

        } catch (error:any) {
             console.error("Error from loginUser :",error);

        return { 
           success: false, 
            error: error.response?.data?.message || 'Registration failed. Please try again.'
        };
        }
}


export {login,registerUser};