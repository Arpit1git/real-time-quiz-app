import { useEffect, useState } from "react";
import { useParams } from "react-router-dom"; // React Router Dom!
import { io, Socket } from "socket.io-client";  
import type { playerjoinedInerface } from "../types/indexs.ts";

import TeacherDashBoard from './TeacherDashBoard.tsx';

const SOCKET_URL = "http://localhost:8888";



const Lobby = () => {
    
    const { pin } = useParams();
    
    const [players, setPlayers] = useState<playerjoinedInerface[]>([]);
    const [socket, setSocket] = useState<Socket | null>(null);
    
   
    const [isLive, setIsLive] = useState(false);

   
   
   
   
    useEffect(() => {
       

        if (!pin) {
            alert("Something went wrong. Try again.");
            return;
        }

        const newSocket: Socket = io(SOCKET_URL, { withCredentials: true });
        setSocket(newSocket);

        newSocket.emit("host_join_lobby", { pin });

        newSocket.on("player_joined", (obj: playerjoinedInerface) => {
            setPlayers((prev) => [...prev, obj]);
        });

       
        newSocket.on("pinNotFound", (msg) => {
            alert(msg);
        });

        newSocket.on("quizStarted", () => {
            setIsLive(true);
        });       
            
        return () => {
            newSocket.disconnect();
        } 

    }, [pin]); 

    const handleStartQuiz = () => {      
        if(socket && pin){
            socket.emit("start_quiz", { pin });
        }
    };

 
    if (isLive) {
        return <TeacherDashBoard socket={socket as Socket} pin={pin as string} />
    }

    // Otherwise, render the standard Waiting Lobby
    return (
        <div className="min-h-screen bg-[#0B0A10] flex flex-col items-center justify-center p-8">
            <h1 className="text-4xl font-bold text-white mb-8 tracking-widest bg-slate-800 py-4 px-8 rounded-2xl border border-slate-700">
                PIN: {pin}
            </h1>
            
            <button 
                onClick={handleStartQuiz}
                
                disabled={players.length === 0} // Optional: Prevent starting with 0 players!
                className={`text-white text-xl font-bold px-8 py-4 rounded-xl mb-8 transition-all ${
                    players.length > 0 ? "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "bg-slate-700 cursor-not-allowed"
                }`}
            >
                Start Quiz Now
            </button>

            <h2 className="text-xl text-slate-400 mb-4 font-semibold uppercase tracking-wider">
                Students Joined: {players.length}
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl">
                {players.map((player, index) => (
                    <div key={index} className="bg-[#13111C] border border-slate-800 text-slate-200 p-4 rounded-xl text-center font-medium animate-in zoom-in duration-300">
                        {player.name}
                        <div className="text-xs text-slate-500 mt-1">Reg: {player.regd}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Lobby;