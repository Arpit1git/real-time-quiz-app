import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";   
import { Loader2 } from "lucide-react";

import StudentPlay from './StudentPlay.tsx';

const SOCKET_URL = "http://localhost:8888";


// const StudentPlay = ({ socket , pin }: { socket: any, pin: string }) => (
//     <div className="text-white text-center mt-20 text-2xl">Game is Starting for PIN: {pin}!</div>
// );

const StudentJoin = () => {

    const [formElement, setFormElement] = useState<Record<string, string>>({
        regd: "",
        name: "",
        pin: ""
    });
     
    const [error, setError] = useState<string>("");
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isWaiting, setIsWaiting] = useState<boolean>(false);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [lateJoin, setlateJoin] = useState<boolean>(false);
  

    useEffect(() => {
        return () => {
            if (socket) socket.disconnect();
        }
    }, [socket]);
    

    const handleJoin = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        console.log("Enter into lobby and try to connect server");
        
        if (!formElement.name || !formElement.pin || !formElement.regd) {
            setError("All credentials are required");
            return;
        }

        

        // connect To Server 
        const newSocket = io(SOCKET_URL, { withCredentials: true });
        setSocket(newSocket);
        
        console.log("Connected to server.....");
        
       
        newSocket.emit("student_join_lobby", { ...formElement });

        console.log("Emit Student_Join_Lobby");


        newSocket.on("late_Entry",()=>{
             setlateJoin(true);
            
        })
        

        newSocket.on("join_success", () => {
            setIsWaiting(true);
        });

        console.log("Join Successfully....");
        

        newSocket.on("error_msg", (msg: string) => {
            setError(msg);
            newSocket.disconnect();
        });


        newSocket.on("quizStarted", () => {
            setIsPlaying(true);
        });
    }
    

    if(lateJoin){
      return   <div className="min-h-screen bg-[#0B0A10] flex flex-col items-center justify-center p-6 font-sans ">
                       <h3 className="text-2xl font-bold text-black mb-2">Connect to your host </h3>
             </div>
    }
     
    if (isPlaying) {
        console.log("from studentJoin calling StudentPlay.jsx");
        
        return <StudentPlay socket={socket} pin={formElement.pin}  regd={formElement.regd}/>
    }

    return ( 
        <div className="min-h-screen bg-[#0B0A10] flex flex-col items-center justify-center p-6 font-sans text-slate-200">
            <div className="max-w-md w-full bg-[#13111C] border border-slate-800 rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden">
                
                {/* Background glow effect */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-indigo-500/10 blur-[50px] pointer-events-none"></div>

                {!isWaiting ? (
                    <>
                        <h1 className="text-3xl font-black text-white mb-2">Join Quiz</h1>
                        <p className="text-slate-500 mb-8">Enter the Game PIN provided by your host.</p>

                        <form onSubmit={handleJoin} className="flex flex-col gap-4">

                             <input
                                type="text"
                                name="regd"
                                placeholder="Registration Number"
                                value={formElement.regd}
                                onChange={(e) => setFormElement((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                className="w-full bg-[#0B0A10] text-center text-xl font-semibold border border-slate-700 rounded-xl py-4 focus:outline-none focus:border-indigo-500 transition-colors"
                                maxLength={15}
                            />
                           
                            <input
                                type="text"
                                name="name"
                                placeholder="Your Name"
                                value={formElement.name}
                                onChange={(e) => setFormElement((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                className="w-full bg-[#0B0A10] text-center text-xl font-semibold border border-slate-700 rounded-xl py-4 focus:outline-none focus:border-indigo-500 transition-colors"
                                maxLength={15}
                            />

                             <input
                                type="text"
                                name="pin"
                                placeholder="Game PIN"
                                value={formElement.pin}
                                onChange={(e) => setFormElement((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                className="w-full bg-[#0B0A10] text-center text-2xl font-bold tracking-widest border border-slate-700 rounded-xl py-4 focus:outline-none focus:border-indigo-500 transition-colors placeholder:font-normal placeholder:tracking-normal"
                                maxLength={6}
                            />
                            
                            {error && <p className="text-red-400 text-sm font-medium">{error}</p>}

                            <button 
                                disabled={isWaiting}
                                type="submit"
                                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)]"
                            >
                                Join Quiz
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="py-12 flex flex-col items-center animate-in fade-in zoom-in duration-500">
                        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
                        <h2 className="text-2xl font-bold text-white mb-2">You're in!</h2>
                        <p className="text-slate-400 text-lg">See your nickname on screen?</p>
                        <p className="text-indigo-400 font-semibold mt-6 uppercase tracking-widest text-sm">Waiting for host to start...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentJoin;