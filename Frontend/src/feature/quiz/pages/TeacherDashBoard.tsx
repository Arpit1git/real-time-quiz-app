import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { TeacherDashBoardProps, LiveQuizQuestion } from '../types/indexs.tsx';
import QuizCompleted from './QuizCompleted'; // Make sure this path is correct for your project!


const TeacherDashBoard = ({ socket, pin }: TeacherDashBoardProps) => {

    const [currentQuestion, setCurrentQuestion] = useState<LiveQuizQuestion>();
    const [totalStudents, setTotalStudents] = useState<number>(0);
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const [answersCount, setAnswersCount] = useState<number>(0);
    const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
    const [leaderboardData, setLeaderboardData] = useState<any[]>([]); 
    
    
    const [finalLeaderboard, setFinalLeaderboard] = useState<any[] | null>(null);

   const navigate = useNavigate();

    useEffect(() => {




        if(!pin || !socket)  {
            return;
        }

        

       
        socket.emit("fetch_next_question", { pin });

        socket.on("new_question", (data: any) => {
            setShowLeaderboard(false);
            
           
            setCurrentQuestion(data); 
            setTimeLeft(data.timeLimit);
            setAnswersCount(0); // Reset answers count for the new question
            
            if (data.totalStudents) {
                setTotalStudents(data.totalStudents);
            }
        });

        socket.on("timer_tick", (time: number) => {
            setTimeLeft(time);
        });

        socket.on("student_answered", (newCount: number) => {
            setAnswersCount(newCount);
        });

        socket.on("leaderboard_data", (data: any[]) => {
            setLeaderboardData(data);
            setShowLeaderboard(true);
        });

        
        socket.on("quiz_completed", (finalScores: any[]) => {
            setFinalLeaderboard(finalScores);
        });

        return () => {
            socket.off("new_question");
            socket.off("timer_tick");
            socket.off("student_answered");
            socket.off("leaderboard_data");
            socket.off("quiz_completed"); 
        };

    }, [socket, pin]);

    // --- CONTROLLER FUNCTIONS ---

    const handleNextQuestion = () => {
        socket.emit("fetch_next_question", { pin });
    };

    const handlePrevQuestion = () => {
        if (confirm("Are you sure? This will delete all answers submitted for this question.")) {
            socket.emit("fetch_prev_question", { pin });
        }
    };

    const handleAddTime = () => {
        socket.emit("add_time", { pin, additionalTime: 15 });
    };

    const handleShowScores = () => {                    
        socket.emit("get_leaderboard", { pin });        
    };                                                      

    const handleCancleQuiz = () => {
        if (confirm("Are you sure you want to cancle the quiz for everyone? No data should Save .....")) {

            console.log("cancelling quiz work ......");
            
            socket.emit("cancel_quiz", { pin });


            socket.off("new_question");
            socket.off("timer_tick");
            socket.off("student_answered");
            socket.off("leaderboard_data");
            socket.off("quiz_completed"); 

            navigate("/MyQuizzes");
          
            
        }
    };

    const handleStopQuiz = ()=>{
         if(confirm("Are you sure you want to stop the quiz for everyone")){
             socket.emit("stop_quiz",{pin});
         }
    }

   
    if (finalLeaderboard) {
        return <QuizCompleted leaderboard={finalLeaderboard} />;
    }

  
    if (!currentQuestion) {
        return <div className="text-white text-center mt-20 text-2xl animate-pulse">Loading Question...</div>;
    }

   
    if (showLeaderboard) {
        return (
            <div className="p-8 text-white max-w-4xl mx-auto">
                <h2 className="text-4xl font-bold text-center mb-8">Live Leaderboard</h2>
                <div className="bg-slate-800 rounded-xl p-6 mb-8">
                    {leaderboardData.map((student, index) => (
                        <div key={index} className="flex justify-between border-b border-slate-700 py-4 text-xl">
                            <span>{index + 1}. {student.name}</span>
                            <span className="font-bold text-emerald-400">{student.score} pts</span>
                        </div>
                    ))}
                </div>
                <div className="flex justify-center gap-4">
                    <button onClick={handleNextQuestion} className="bg-indigo-600 px-8 py-4 rounded-xl font-bold hover:bg-indigo-500">
                        Next Question
                    </button>
                    <button onClick={handleCancleQuiz} className="bg-red-600 px-8 py-4 rounded-xl font-bold hover:bg-red-500">
                        Cancle  Quiz
                    </button>
                </div>
            </div>
        );
    }
    
    // 4. ACTIVE QUESTION UI
    return (
        <div className="p-8 text-white max-w-5xl mx-auto">
            {/* Top Bar: Room Info & End Quiz */}
            <div className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
                <h1 className="text-2xl font-bold">Room: <span className="text-indigo-400">{pin}</span></h1>
                <button onClick={handleStopQuiz} className="bg-red-500/20 text-red-400 border border-red-500/50 px-4 py-2 rounded hover:bg-red-500 hover:text-white transition-colors">
                    Stop Quiz
                </button>
            </div>

            {/* Main Question Display */}
            <div className="bg-slate-800 rounded-3xl p-8 shadow-2xl mb-8 text-center">
                <h2 className="text-4xl font-black mb-12 leading-tight">
                    
                    {currentQuestion.question}
                </h2>
                
                <div className="grid grid-cols-2 gap-6">
                    {currentQuestion.options.map((option, index) => (
                        <div key={index} className="bg-slate-700 p-6 rounded-xl text-2xl font-semibold">
                            {option}
                        </div>
                    ))}
                </div>
            </div>

            {/* Dashboard Controls & Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center bg-[#13111C] p-6 rounded-2xl border border-slate-800">
                
                {/* Left: Time Controls */}
                <div className="flex flex-col items-center gap-2">
                    <div className="text-5xl font-mono font-bold text-amber-400">
                        {timeLeft}s
                    </div>
                    <button onClick={handleAddTime} className="text-sm bg-slate-800 px-4 py-2 rounded text-slate-300 hover:text-white">
                        +15 Seconds
                    </button>
                </div>

                {/* Center: Live Answers */}
                <div className="text-center">
                    <div className="text-slate-400 mb-2 uppercase tracking-widest text-sm font-bold">Answers Received</div>
                    <div className="text-4xl font-bold text-emerald-400">
                        {answersCount} <span className="text-2xl text-slate-500">/ {totalStudents}</span>
                    </div>
                </div>

                {/* Right: Navigation Controls */}
                <div className="flex flex-col gap-3">
                    <button onClick={handleNextQuestion} className="bg-indigo-600 py-3 rounded-lg font-bold hover:bg-indigo-500">
                        Next Question
                    </button>
                    <div className="flex gap-2">
                        <button onClick={handlePrevQuestion} className="flex-1 bg-slate-700 py-2 rounded-lg text-sm font-semibold hover:bg-slate-600">
                            Previous
                        </button>
                        <button onClick={handleShowScores} className="flex-1 bg-emerald-600 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-500">
                            Show Scores
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default TeacherDashBoard;