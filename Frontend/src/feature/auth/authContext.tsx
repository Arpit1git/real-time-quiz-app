import { createContext, useState, useEffect } from "react";
import { getMe } from './services/auth.services.ts';
import type { User, AuthProviderProps, AuthContextType } from './types/index.ts';

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true); 

    
    useEffect(() => {
        const verifyUserSession = async () => {
            try {
                const data = await getMe();

                if(data){
                     setUser(data);
                }else{
                   throw new Error("data is null");
                }
               
            } catch (error) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        verifyUserSession();
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    );
};