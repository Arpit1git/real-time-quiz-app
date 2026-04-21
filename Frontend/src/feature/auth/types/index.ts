
import type { ReactNode, Dispatch, SetStateAction} from "react";

export interface User{

     _id?:String,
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
       

export interface AuthContextType {
    user: User | null;
    setUser: Dispatch<SetStateAction<User | null>>;
    loading: boolean;
    setLoading: Dispatch<SetStateAction<boolean>>;
}

export interface AuthProviderProps {
    children: ReactNode;
}
