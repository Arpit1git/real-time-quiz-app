import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import Score from "./Score.tsx";
import type {playerjoinedInerface, studentScore,TeacherDashBoardProps} from '../types/indexs.ts';

import StudentJoin from "./StudentJoin.tsx";


interface QuestionInfo {
    question: string;
    options: string[];
    timeLimit: number;
    marks:number,

}




const StudentPlay = ({ socket, pin, regd }:TeacherDashBoardProps) => {


    
   
    const [question, setQuestion] = useState<QuestionInfo | null>(null);
    const [timeLeft, setTimeLeft] = useState<number>(0);                 
    
    const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);       
    const [correctAnswers, setCorrectAnswers] = useState<string[] | null>(null);   
    
    const [isWaitingForNext, setIsWaitingForNext] = useState<boolean>(true);
    const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);        
 
   
    const [finalLeaderboard, setFinalLeaderboard] = useState<studentScore>();

    const [quizCancel, setQuizCancel] = useState<boolean>(false);

  

   
    
    useEffect(() => {
        if (!socket) return;

        socket.on("new_question", (newQuestion: QuestionInfo) => {

            setQuestion(newQuestion);
            setTimeLeft(newQuestion.timeLimit);
            setSelectedAnswers([]);
            setCorrectAnswers(null);
            setHasSubmitted(false);
            setIsWaitingForNext(false);
        });

        socket.on("timer_tick", (time: number) => {
            setTimeLeft(time);
        });

        socket.on("time_up", (data: { correctAnswers: string[] }) => {
            setIsWaitingForNext(true);
            setCorrectAnswers(data.correctAnswers); 
        });

      
        socket.on("quiz_completed", (finalScores: playerjoinedInerface[]) => {
            
            let data:studentScore | undefined;

            finalScores.forEach((ele:playerjoinedInerface,index:number)=>{
                 
                   if(ele.regd===regd){
                      data ={
                        ...ele,
                        totalParticipaent:finalScores.length,
                        rank:index+1,
                      }
                   }
                   console.log("data studentScore",data);
                   
            })


          
           
           
                 setFinalLeaderboard(data);
            

        });

        socket.on("quiz_end",(msg:string)=>{
            setQuizCancel(true);
            alert(`${msg}`);
        });


        return () => {
            socket.off("new_question");
            socket.off("timer_tick");
            socket.off("time_up");
            socket.off("quiz_completed"); 
            socket.off("quiz_end");
        };

    }, [socket,quizCancel,regd]);


    const handleOptionToggle = (option: string) => {
        if (isWaitingForNext || hasSubmitted || correctAnswers) return;

        setSelectedAnswers((prev) => {
            if (prev.includes(option)) {
                return prev.filter((item) => item !== option); 
            } else {
                return [...prev, option];
            }
        });
    };

    const handleSubmitFinalAnswer = () => {
        if (selectedAnswers.length === 0 || isWaitingForNext || hasSubmitted) return;

        setHasSubmitted(true); 


        socket.emit("submit_answer", {
            pin,
            regd,
            answer: selectedAnswers, 
        });
    };

 
    if (finalLeaderboard && !quizCancel) {
        return <Score { ...finalLeaderboard} />
    }



    if(quizCancel){
        return <StudentJoin/>;
    }
    

    
    if (isWaitingForNext && !question && !correctAnswers && !quizCancel) {
        return (
            <div className="min-h-screen bg-[#0B0A10] flex flex-col items-center justify-center p-6 text-center">
                <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
                <h1 className="text-3xl font-bold text-white mb-2">Get Ready!</h1>
                <p className="text-slate-400 text-xl">Look at the Host's screen...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0B0A10] flex flex-col p-6 font-sans pb-24">
            
           
            <div className="flex justify-center items-center mb-8 pt-4">
                <div className={`text-5xl font-black font-mono px-8 py-4 rounded-2xl border-2 shadow-lg transition-colors ${
                    timeLeft <= 10 && !correctAnswers ? "bg-red-500/20 text-red-500 border-red-500 shadow-red-500/20 animate-pulse" : "bg-slate-800 text-white border-slate-700"
                }`}>
                    {timeLeft}
                </div>
            </div>

           
            <div className="bg-[#13111C] border border-slate-800 rounded-3xl p-6 shadow-xl mb-8 text-center">
                <h2 className="text-2xl font-bold text-white">{question?.question}</h2>
            </div>

           
            <div className="grid grid-cols-1 gap-4 flex-1 max-w-2xl mx-auto w-full">
                {question?.options.map((option, index) => {
                    const isSelected = selectedAnswers.includes(option);
                    let buttonStyle = "";

                    if (correctAnswers) {
                      
                        const isThisOptionCorrect = correctAnswers.includes(option);
                        if (isThisOptionCorrect) {
                            buttonStyle = "bg-emerald-500 text-white ring-4 ring-emerald-300 scale-105"; 
                        } else if (isSelected && !isThisOptionCorrect) {
                            buttonStyle = "bg-red-500 text-white opacity-90"; 
                        } else {
                            buttonStyle = "bg-slate-800 text-slate-500 opacity-30";
                        }
                    } else {
                      
                        const bgColors = ["bg-blue-600", "bg-rose-600", "bg-amber-500", "bg-emerald-600"];
                        const activeColor = bgColors[index % bgColors.length];

                        if (hasSubmitted) {
                          
                            buttonStyle = isSelected ? `${activeColor} ring-4 ring-white scale-[1.02]` : "bg-slate-800 text-slate-500 opacity-50";
                        } else {
                            
                            buttonStyle = isSelected ? `${activeColor} ring-4 ring-white scale-[1.02]` : `${activeColor} hover:brightness-110`;
                        }
                    }

                    return (
                        <button
                            key={index}
                            onClick={() => handleOptionToggle(option)}
                            disabled={isWaitingForNext || hasSubmitted || correctAnswers !== null}
                            className={`p-6 rounded-2xl text-2xl font-bold shadow-xl transition-all duration-300 transform active:scale-95 ${buttonStyle}`}
                        >
                            {correctAnswers && correctAnswers.includes(option) ? `✓ ${option}` : option}
                        </button>
                    );
                })}
            </div>

            
            <div className="max-w-2xl mx-auto w-full mt-8 text-center">
                
                {selectedAnswers.length > 0 && !hasSubmitted && !correctAnswers && (
                    <button 
                        onClick={handleSubmitFinalAnswer}
                        className="w-full bg-white text-black py-4 rounded-xl font-black text-xl hover:bg-slate-200 transition-colors mb-4"
                    >
                        Submit Final Answer              
                    </button>
                )}

                <div className="h-16 animate-in fade-in zoom-in duration-500">
                    {hasSubmitted && !correctAnswers && (
                        <>
                            <p className="text-xl font-bold text-slate-300">Answers Locked In!</p>
                            <p className="text-slate-500">Waiting for time to run out...</p>
                        </>
                    )}
                    
                    {correctAnswers && hasSubmitted && (
                       
                        (selectedAnswers.length === correctAnswers.length && selectedAnswers.every(val => correctAnswers.includes(val))) ? (
                            <p className="text-3xl font-black text-emerald-400 drop-shadow-lg">Perfect! </p>
                        ) : (
                            <p className="text-3xl font-black text-red-500 drop-shadow-lg">Incorrect </p>
                        )
                    )}
                    
                    {correctAnswers && !hasSubmitted && (
                        <p className="text-2xl font-bold text-amber-500">Time's Up! You didn't submit.</p>
                    )}
                </div>
                
            </div>
        </div>
    );
};

export default StudentPlay;