import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Trash2, Eye, Play, Plus, LayoutGrid, List } from 'lucide-react';
import type {QuizCardData,FetchAllQuizzesResponse} from '../types/indexs.tsx';
import {fetchAllQuizzes} from '../services/updateQuiz.services.ts';
import {handleGoLive} from "../services/LiveQuiz.services.ts";
import type  {GoLive} from '../types/indexs.ts';




const MyQuizzes = () => {
    const navigate = useNavigate();



    // --- STATES ---
    const [quizzes, setQuizzes] = useState<QuizCardData[]>([]);
    const [searchInput, setSearchInput] = useState("");         
    const [debouncedSearch, setDebouncedSearch] = useState("");  

    useEffect(() => {
        async function fetchQuizzes(){
            const res:FetchAllQuizzesResponse = await  fetchAllQuizzes();

        
          if (res.success) {
            // Inside this block, TypeScript KNOWS 'data' exists. No more red lines!
            setQuizzes(res.data);
        } else {
            // Handle the error state (e.g., show an alert or set an error state)
            console.error(res.message);
        }

        }

        fetchQuizzes();

    }, []);


    

    //  DEBOUNCE LOGIC 
    useEffect(() => {
   
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput);
        }, 300);

      
        return () => clearTimeout(timer);
    }, [searchInput]);

    // --- DERIVED STATE ---
    // Only filter the array using the delayed debounced value

    const filteredQuizzes = quizzes.filter(quiz => 
        quiz.quizName.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
        quiz.topic.toLowerCase().includes(debouncedSearch.toLowerCase())
    );


    // --- ACTION HANDLERS ---
    const handlePreview = (draftId: string, quizName: string) => {
        navigate(`/PreviewQuiz/${draftId}/${encodeURIComponent(quizName)}`);
    };

    // goLive or Published Quiz HANDLERS

     const startLiveQuiz = async(quizId:string)=>{

        console.log("startLive Quiz start");
        

         try {
             const res :GoLive= await handleGoLive(quizId);

              console.log("startLive Quiz run ");
             
             if(res.success){
                const pin = res.pin;
                console.log("fetch pin startLive :",pin);
                navigate(`/lobby/${pin}`)
             }else{
                 console.log("Error from startLiveQuiz: ",res.error || `Error ocurr ${res}`);
                 
             }

         } catch (error:any) {
            console.error("error ",error.message ||"error from startLiveQuiz  ");
            return
         }
     }


    const handleDelete = (id: string) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this quiz?");
        if (confirmDelete) {
            // Optimistic UI update: Remove from local state immediately
            setQuizzes(prev => prev.filter(q => q._id !== id));
            // TODO: Call your backend API here to delete from DB
            // await apiClient.delete(`/api/quiz/${id}`);
        }
    };

    const handleCreateNew = () => {
        navigate("/GenerateQuizByAi");
    };

    // --- HELPER FUNCTIONS FOR UI STYLING ---
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PUBLISHED': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
            case 'LIVE': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
            case 'DRAFT': return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
            default: return 'text-slate-400 bg-slate-800 border-slate-700';
        }
    };

    const getLevelColor = (level: string) => {
        switch (level) {
            case 'ADVANCED': return 'text-pink-400 bg-pink-500/10 border-pink-500/20';
            case 'INTERMEDIATE': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
            case 'BEGINNER': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
            default: return 'text-slate-400 bg-slate-800 border-slate-700';
        }
    };

    return (
        <div className="min-h-screen bg-[#0B0A10] text-slate-200 p-6 md:p-12 font-sans">
            <div className="max-w-6xl mx-auto">
                
                {/* 1. Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-white mb-1">My Quizzes</h1>
                        <p className="text-slate-400">Manage all your AI-generated assessments</p>
                    </div>
                    <button 
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-slate-700 transition-all"
                    >
                        <Plus size={20} /> Create New Quiz
                    </button>
                </div>

                {/* 2. Search & Filter Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 bg-[#13111C] p-4 rounded-2xl border border-slate-800">
                    
                    {/* Search Input */}
                    <div className="relative w-full md:w-96">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search size={18} className="text-slate-500" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search quizzes by name or topic..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="w-full bg-[#0B0A10] text-slate-200 border border-slate-700 rounded-xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                        />
                    </div>

                    {/* Meta info & Layout Toggles */}
                    <div className="flex items-center gap-4 w-full md:w-auto justify-between">
                        <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">
                            ALL QUIZZES <span className="text-indigo-400 ml-1">{filteredQuizzes.length}</span>
                        </span>
                        <div className="flex gap-2">
                            <button className="p-2 bg-slate-800 text-white rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors">
                                <LayoutGrid size={18} />
                            </button>
                            <button className="p-2 bg-transparent text-slate-500 rounded-lg border border-transparent hover:text-slate-300 transition-colors">
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 3. Quiz Grid */}
                {filteredQuizzes.length === 0 ? (
                    <div className="text-center py-20 bg-[#13111C] border border-slate-800 rounded-2xl">
                        <p className="text-slate-400 text-lg">No quizzes found matching "{debouncedSearch}"</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredQuizzes.map((quiz) => (
                            <div key={quiz._id} className="bg-[#13111C] border border-slate-800 rounded-2xl p-6 flex flex-col hover:border-slate-700 transition-colors group">
                                
                              
                                <div className="flex gap-2 mb-4">
                                    {/* <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded border ${getStatusColor(quiz.status)}`}>
                                        {quiz.status === 'LIVE' ? '• LIVE' : quiz.status}
                                    </span> */}
                                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded border ${getLevelColor(quiz.level)} flex items-center gap-1`}>
                                        {quiz.level}
                                    </span>
                                </div>

                                {/* Title & Topic */}
                                <div className="mb-6 flex-1">
                                    <h3 className="text-xl font-bold text-white mb-1 truncate" title={quiz.quizName}>
                                        {quiz.quizName}
                                    </h3>
                                    <p className="text-slate-500 text-sm">{quiz.topic}</p>
                                </div>

                                {/* Stats Grid */}
                                <div className="grid grid-cols-4 gap-2 mb-6">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase">Questions</p>
                                        <p className="text-white font-semibold">{quiz.questions.length}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase">Time/Q</p>
                                        <p className="text-white font-semibold">{quiz.timePerQuestion}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase">Neg. Marks</p>
                                        <p className="text-white font-semibold">{quiz.negativeMarks}</p>
                                    </div>
                                   
                                </div>

                                {/* Bottom Divider */}
                                <div className="h-px w-full bg-linear-to-r from-transparent via-slate-700 to-transparent mb-4 opacity-50"></div>

                                {/* Footer Actions */}
                                <div className="flex items-center justify-between mt-auto">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-slate-500">{String(quiz.createdAt).split(',')[0]}</span>
                                        <span className="text-[10px] text-slate-600">{String(quiz.createdAt).split(',')[1]}</span>
                                    </div>

                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handlePreview(quiz._id, quiz.quizName)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-lg text-sm font-medium transition-colors"
                                        >
                                            <Eye size={16} /> Preview
                                        </button>
                                        
                                      
                                        <button 
                                         onClick={() => startLiveQuiz(quiz._id)}
                                         className="flex items-center gap-1.5 px-3 py-1.5 bg-transparent border border-emerald-700/50 hover:bg-emerald-800/30 text-emerald-400 hover:text-emerald-300 rounded-lg text-sm font-medium transition-colors"
                                         >
                                        <Play size={16} /> Go Live
                                        </button>

                                        <button 
                                            onClick={() => handleDelete(quiz._id)}
                                            className="p-1.5 bg-transparent border border-slate-700 hover:border-red-500/50 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                                            title="Delete Quiz"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default MyQuizzes;