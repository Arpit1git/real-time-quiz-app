
export interface User{

     _id:String,
     email:String,
     name:String,

}


export interface AuthResponse{

   success:Boolean,
   message:String,
   user:User,
   
}

export type RegisterResult = 
    | { success: true; message: string }
    | { success: false; error: string };

export type LoginResult = 
    | { success: true; data: AuthResponse }
    | { success: false; error: string };
       