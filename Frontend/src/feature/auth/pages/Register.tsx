
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import {registerUser} from '../services/auth.services.ts';

const Register = () => {
   
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

   
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData, 
            [e.target.name]: e.target.value 
        });
    };
    

    const handleSubmit = async(e:React.SyntheticEvent)=>{
       e.preventDefault();
       setError('');
       setIsLoading(true);

      
        
       const result = await registerUser(formData.name,formData.email,formData.password);

     if (result.success) {
        console.log("Registered successfully!", result.message);
        navigate('/login'); 
     } else {
        
        setError(result.error || 'Registration failed. Please try again.');
     }
    

    setIsLoading(false);
       

    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-indigo-900 via-purple-900 to-slate-900">
            
            <div className="w-full max-w-md p-8 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl">
                
                <h2 className="mb-8 text-3xl font-bold text-center text-white tracking-wide">
                    Create Account
                </h2>
                
            
                {error && (
                    <div className="p-4 mb-6 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg backdrop-blur-md">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Name Field */}
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">Full Name</label>
                        <input 
                            type="text" 
                            name="name"
                            required
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400/50 focus:ring-1 focus:ring-purple-400/50 text-white placeholder-gray-400 transition-all"
                            placeholder="Enter Your Name"
                            value={formData.name}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    {/* Email Field */}
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">Email Address</label>
                        <input 
                            type="email" 
                            name="email" 
                            required
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400/50 focus:ring-1 focus:ring-purple-400/50 text-white placeholder-gray-400 transition-all"
                            placeholder="teacher@school.com"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>
                    
                    {/* Password Field */}
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">Password</label>
                        <input 
                            type="password" 
                            name="password" 
                            required
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-400/50 focus:ring-1 focus:ring-purple-400/50 text-white placeholder-gray-400 transition-all"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className={`w-full px-4 py-3 mt-4 font-bold text-white rounded-xl backdrop-blur-md transition-all border ${
                            isLoading 
                                ? 'bg-purple-600/50 border-purple-500/30 cursor-not-allowed' 
                                : 'bg-purple-600/80 border-purple-500/50 hover:bg-purple-500 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                        }`}
                    >
                        {isLoading ? 'Creating Account...' : 'Register'}
                    </button>
                </form>

               
                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-purple-400 hover:text-purple-300 transition-colors">
                            Sign in here
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Register;