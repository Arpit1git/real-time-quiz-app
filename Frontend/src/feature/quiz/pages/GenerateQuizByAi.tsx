import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import type { GenAiReport, QuizFormData ,QuizBody} from '../types/indexs.ts';
import {genrateAiQuestion }  from '../services/createQuizByAi.services.ts';

import {useAuth} from '../../auth/hook/useAuth.ts';

const GenrateQuizByAi = () => {

    const navigate  = useNavigate();

    const {user} = useAuth();
    
    const [formData, setFormData] = useState<QuizFormData>({
        quizName: "",
        topic: "",
        timePerQuestion: "60", 
        negativeMarks: "0",   
        level: 'Advanced',    
        noOfQuestion: 10,      
        questionTypes: [] ,
    });

   
    const [validationError, setValidationError] = useState<string>("");

    const [loading, setLoading] = useState<boolean>(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };


   const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError(""); 
        
       
        if (!formData.quizName.trim() || !formData.topic.trim()) {
            setValidationError("Quiz Name and Topic cannot be empty.");
            return; 
        }

        if (formData.noOfQuestion < 5 || formData.noOfQuestion > 50) {
            setValidationError("Please select a valid number of questions (5-50).");
            return; 
        }

        if (Number(formData.timePerQuestion) < 10) {
            setValidationError("Time per question must be at least 10 seconds.");
            return;
        }

        if (Number(formData.negativeMarks) < 0) {
            setValidationError("Negative marks cannot be less than 0.");
            return;
        }

        console.log("Validation passed! Payload ready for AI:", formData);
        
        
        setLoading(true);

        const params: QuizBody = {
            topic: formData.topic,
            noOfQuestion: formData.noOfQuestion,     
            level: formData.level,
        };

        try {
            const data: GenAiReport = await genrateAiQuestion(params);
            console.log("params :",params);
            
            if (data.success) {
               navigate(`/PreviewQuiz/${data.draftID}/${formData.quizName}`);
            } else {
                console.log("It failed!", data.error);
                setValidationError(data.error || "Failed to generate quiz.");
                setLoading(false); 
            }
        } catch (error) {
            // Hard network crash. Show error and STOP loading.
            setValidationError("A network error occurred.");
            setLoading(false);
        }
    };
    return (
        <div className="flex flex-col min-h-screen bg-[#0B0A10] text-slate-200 font-sans p-4 md:p-8">
            
            <div className="flex flex-col grow w-full max-w-6xl mx-auto p-8 md:p-12 rounded-4xl bg-[#13111C] border border-slate-800/60 shadow-2xl overflow-hidden">


            {loading && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0A10]/80 backdrop-blur-sm rounded-4xl">
                   
                    <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                    <p className="mt-4 text-lg font-medium text-indigo-400 animate-pulse">Generating your AI Quiz...</p>

                </div>
            )}
                
                <div className=" flex ">
                   <div className="mb-10">
                     <h1 className="text-3xl font-extrabold text-white tracking-tight">Create AI Quiz</h1>
                     <p className="text-slate-400 mt-2">Configure your parameters and let the AI generate the perfect test.</p>
                   </div>

                   {
                   user==null?
                    <button 
                   className='rounded-xl bg-gray-800 m-7  px-8  gap'
                   onClick={()=>{navigate("/login")}}
                   >
                     login
                  </button>
                    :<button 
                   className='rounded-xl bg-gray-800 m-7  px-8  gap'
                   onClick={()=>{navigate("/MyQuizzes")}}
                   >
                     MyQuizzes
                   </button>
                   }
                </div>

                {/* Error Banner UI (Only shows up if validationError has text) */}
                {validationError && (
                    <div className="p-4 mb-8 text-sm font-medium text-red-200 bg-red-900/40 border border-red-500/50 rounded-xl backdrop-blur-sm flex items-center gap-3">
                        <span className="text-xl">⚠️</span> 
                        {validationError}
                    </div>
                )}

                <form onSubmit={handleGenerate} className="flex flex-col grow space-y-8">
                    
                    {/* --- ROW 1: QUIZ NAME & TOPIC --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block mb-3 text-xs font-bold tracking-widest text-slate-400 uppercase">
                                Quiz Name <span className="text-pink-500">*</span>
                            </label>
                            <input 
                                type="text" 
                                name="quizName"
                                required
                                className="w-full px-5 py-4 bg-[#1A1825] border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-200 placeholder-slate-600 transition-all"
                                placeholder="e.g. Midterm Assessment V1"
                                value={formData.quizName}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block mb-3 text-xs font-bold tracking-widest text-slate-400 uppercase">
                                Topic <span className="text-pink-500">*</span>
                            </label>
                            <input 
                                type="text" 
                                name="topic"
                                required
                                className="w-full px-5 py-4 bg-[#1A1825] border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-200 placeholder-slate-600 transition-all"
                                placeholder="e.g. React Hooks, World War II..."
                                value={formData.topic}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* --- ROW 2: DIFFICULTY LEVEL --- */}
                    <div>
                        <label className="block mb-3 text-xs font-bold tracking-widest text-slate-400 uppercase">
                            Difficulty Level (Level) <span className="text-pink-500">*</span>
                        </label>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                                <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, level: lvl as any })}
                                    className={`relative flex flex-col items-center justify-center py-6 rounded-2xl border transition-all ${
                                        formData.level === lvl 
                                        ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                                        : 'bg-[#1A1825] border-slate-800 hover:border-slate-600 text-slate-500'
                                    }`}
                                >
                                    {formData.level === lvl && <span className="absolute top-3 right-3 text-emerald-400 text-sm">✓</span>}
                                    <span className="mb-2 text-3xl">
                                        {lvl === 'Beginner' ? '🌱' : lvl === 'Intermediate' ? '🔥' : '🧠'}
                                    </span>
                                    <span className={`font-medium ${formData.level === lvl ? 'text-slate-200' : ''}`}>{lvl}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* --- ROW 3: NUMBERS (Questions, Time, Marks) --- */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* No of Questions */}
                        <div>
                            <label className="block mb-3 text-xs font-bold tracking-widest text-slate-400 uppercase">
                                No. Of Questions
                            </label>
                                <input 
                                type="number" 
                                name="noOfQuestion"
                                min="5"
                                required
                                className="w-full px-5 py-4 bg-[#1A1825] border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-white h-14"
                                value={formData.noOfQuestion}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Time Per Question */}
                        <div>
                            <label className="block mb-3 text-xs font-bold tracking-widest text-slate-400 uppercase">
                                Time per Q (Sec)
                            </label>
                            <input 
                                type="number" 
                                name="timePerQuestion"
                                min="10"
                                required
                                className="w-full px-5 py-4 bg-[#1A1825] border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-white h-14"
                                value={formData.timePerQuestion}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Negative Marks */}
                        <div>
                            <label className="block mb-3 text-xs font-bold tracking-widest text-slate-400 uppercase">
                                Negative Marks
                            </label>
                            <input 
                                type="number" 
                                name="negativeMarks"
                                step="0.25"
                                required
                                min="0"
                                className="w-full px-5 py-4 bg-[#1A1825] border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-white h-14"
                                value={formData.negativeMarks}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* --- BOTTOM SPACER & FOOTER --- */}
                    <div className="mt-auto pt-8 border-t border-slate-800/60">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
                                Generating a <span className="text-emerald-400 font-bold">{formData.level || 'Quiz'}</span> assessment 
                                on <span className="text-emerald-400 font-bold">{formData.topic || 'your topic'}</span> with <span className="text-emerald-400 font-bold">{formData.noOfQuestion}</span> questions.
                            </p>
                            <button 
                                disabled={user==null?true:false}
                                type="submit"
                                className="flex items-center justify-center gap-2 px-10 py-4 bg-[#6366f1] hover:bg-[#4f46e5] text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] w-full md:w-auto text-lg cursor-pointer"
                            >
                                <span>✨</span> Generate Quiz
                            </button>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default GenrateQuizByAi;