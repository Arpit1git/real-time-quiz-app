import { useEffect, useState } from "react";
import { useParams,useNavigate } from "react-router"; 
import type { preveiewQuizReport, GeneratedQuestion, EditQuizParams } from '../types/indexs.ts';
import { previewQuiz } from '../services/createQuizByAi.services.ts';
import { Trash2, SquarePen, X, Check, Plus, Loader2,Download  } from 'lucide-react';
import { saveQuizEdit,saveToDb } from '../services/updateQuiz.services.ts';

const PreviewQuiz = () => {

    const { draftID,quizName } = useParams();
    
    const navigate = useNavigate();
    const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
    
    // Initial page load state
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [topic, setTopic] = useState<string>("");
    
    // UI Trackers
    const [editingIndex, setEditingIndex] = useState<Record<number, boolean>>({});
    const [savingIndex, setSavingIndex] = useState<Record<number, boolean>>({});

    useEffect(() => {
        async function callPreviewQuiz() {
            setLoading(true);
            if (!draftID || !quizName) return;

            const data: preveiewQuizReport = await previewQuiz(draftID,quizName);
            
            if (data.success) {
                setQuestions(data.data.questions);
                setTopic(data.data.topic);
            } else {
                setError(data.error);
            }
            setLoading(false);
        } 
        callPreviewQuiz();
    }, [draftID]);

    // --- STATE HANDLERS ---

    function handleEdit(index: number) {
        setEditingIndex((prev) => ({
            ...prev,
            [index]: !prev[index] 
        }));
    } 

    function handleAddOption(index: number) {
        const updatedQuestions = [...questions];
        const updatedOptions = [...updatedQuestions[index].options];

        updatedOptions.push("NEW OPTION");
        updatedQuestions[index] = { ...updatedQuestions[index], options: updatedOptions };
        
        setQuestions(updatedQuestions);
    }

    function handleRemoveOption(index: number, optIndex: number) {
        const updatedQuestions = [...questions];
        const questionToUpdate = updatedQuestions[index];
        const optionToRemove = questionToUpdate.options[optIndex];

        const updatedOptions = questionToUpdate.options.filter((_, i) => i !== optIndex);
        const updatedCorrectAnswers = questionToUpdate.correctAnswers.filter((ans) => ans !== optionToRemove);

        updatedQuestions[index] = { 
            ...questionToUpdate, 
            options: updatedOptions,
            correctAnswers: updatedCorrectAnswers
        };

        setQuestions(updatedQuestions);
    }

    function handleChangeCorrectOption(index: number, optIndex: number) {
        const updatedQuestions = [...questions];
        const questionToUpdate = updatedQuestions[index];
        const CorrectOptions = [...questionToUpdate.correctAnswers];

        const selectedOptionValue = questionToUpdate.options[optIndex];

        if (!CorrectOptions.includes(selectedOptionValue)) {
            CorrectOptions.push(selectedOptionValue); 
        }

        updatedQuestions[index] = { ...questionToUpdate, correctAnswers: CorrectOptions };
        setQuestions(updatedQuestions);
    }

    function handleRemoveFromCorrectAnswer(index: number, optIndex: number) {
        const updatedQuestions = [...questions];
        const questionToUpdate = updatedQuestions[index];
        const optionToRemove = questionToUpdate.options[optIndex];

        const updatedCorrect = questionToUpdate.correctAnswers.filter((cta) => cta !== optionToRemove);

        updatedQuestions[index] = { ...questionToUpdate, correctAnswers: updatedCorrect };
        setQuestions(updatedQuestions);
    }

    // --- API HANDLERS ---

    async function handleSaveChange(index: number) {
        if (!draftID) return;
        
        const updatedQuestions = [...questions];
        const update = updatedQuestions[index];

        if (update.correctAnswers.length <= 0) {
             setSavingIndex((prev) => ({ ...prev, [index]: false }));
            return alert(`You must select at least one correct option for question no ${index + 1}`);
        }

        setSavingIndex((prev) => ({ ...prev, [index]: true }));

        if (!update.multipleType && update.correctAnswers.length > 1) {
            update.multipleType = true;
        }

        if (update.multipleType && update.correctAnswers.length === 1) {
            
            update.multipleType = false;
        }

        if(update.question.trim()===""){
             setSavingIndex((prev) => ({ ...prev, [index]: false }));
            return alert(` Add a question at index ${index+1}`);
           
        }

        const isBlankOption   =  update.options.filter((opt)=>opt.trim()==="");

        if(isBlankOption.length>0){
            setSavingIndex((prev) => ({ ...prev, [index]: false }));
            return alert(`at inder ${index+1} blank option . fill or remove `);
        }



        const param: EditQuizParams = {
            draftId: draftID,           
            questionsIndex: index,     
            update: update
        }

        const res = await saveQuizEdit(param);
    
        if (res.success) {
            setEditingIndex((prev) => ({
                ...prev,
                [index]: false 
            }));
        } else {
            alert(res.error || "Internal error occurred. Try again.");
        }

        setSavingIndex((prev) => ({ ...prev, [index]: false }));
    }


    async function handleMoveQuizToDb() {

        if (!draftID || !quizName) return;
        
         console.log("drftId:",draftID);
         console.log("draftID :",typeof(draftID));
         
        
        setLoading(true);
        
        const res = await saveToDb(draftID,quizName);

        if (res.success) {
           navigate("/GenerateQuizByAi");
        } else {
             alert(res.error);
             setLoading(false); 
             return;
        }

        setLoading(false);
    }

    // --- RENDER SCREENS ---

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0B0A10] text-white">
                <div className="w-12 h-12 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0B0A10] text-white">
                <div className="p-6 bg-red-900/50 border border-red-500 rounded-xl text-red-200">
                    <h2>Error loading quiz: {error}</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0B0A10] text-slate-200 p-6 md:p-12 font-sans">
            <div className="max-w-4xl mx-auto">
                
                {/* Header */}
                <div className="mb-10 border-b border-slate-800 pb-6">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">Quiz Preview</h1>
                    <p className="text-indigo-400 font-medium text-lg">{topic}</p>
                </div>

                {/* Question List */}
                <div className="space-y-8">
                    {questions.map((q, index) => {
                        const isCurrentlyEditing = editingIndex[index] || false;
                        const isCurrentlySaving = savingIndex[index] || false;

                        return (
                            <div key={index} className={`relative p-6 md:p-8 bg-[#13111C] border rounded-2xl shadow-lg transition-all ${
                                isCurrentlyEditing ? 'border-indigo-500/50 ring-1 ring-indigo-500/20' : 'border-slate-800'
                            }`}>
                                
                                {/* 🌟 The Top-Left Spinner */}
                                {isCurrentlySaving && (
                                    <div className="absolute top-4 left-4" title="Saving changes...">
                                        <Loader2 className="text-indigo-500 animate-spin" size={18} />
                                    </div>
                                )}
                            
                                {/* Question Header */}
                                <div className="flex justify-between items-start mb-6 gap-4">
                                    <div className="flex-1 flex gap-2">
                                        <span className="text-slate-500 mt-1 font-mono pl-4">{index + 1}.</span> 
                                        <textarea 
                                            value={q.question}                                      
                                            readOnly={!isCurrentlyEditing || isCurrentlySaving}
                                            onChange={(e) => {
                                                const updateQuestions = [...questions];
                                                updateQuestions[index].question = e.target.value;
                                                setQuestions(updateQuestions);
                                            }}
                                            className={`w-full min-h-15 bg-transparent text-xl font-semibold leading-relaxed resize-none outline-none overflow-hidden transition-all ${
                                                isCurrentlyEditing ? 'text-white border-b border-indigo-500/50' : 'text-slate-200 border-b border-transparent'
                                            } ${isCurrentlySaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        />  
                                    </div>

                                    {/* Action Bar */}
                                    <div className="flex items-center gap-3 mt-1 shrink-0">
                                        <span className="bg-slate-800 text-slate-300 text-xs font-bold px-3 py-1 rounded-full">
                                            {q.marks} Marks
                                        </span>

                                        <button disabled={isCurrentlySaving} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50">
                                            <Trash2 size={20} strokeWidth={2} />
                                        </button>

                                        {!isCurrentlyEditing ? (
                                            <button onClick={() => handleEdit(index)} className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors">
                                                <SquarePen size={20} strokeWidth={2} />
                                            </button>
                                        ) : (
                                            <div className="flex items-center gap-2 bg-slate-800/50 p-1 rounded-xl">
                                                <button 
                                                    disabled={isCurrentlySaving}
                                                    onClick={() => handleSaveChange(index)} 
                                                    className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-400/20 transition-colors disabled:opacity-50" 
                                                    title="Save Changes"
                                                >
                                                    {isCurrentlySaving ? (
                                                        <Loader2 size={20} strokeWidth={2.5} className="animate-spin" />
                                                    ) : (
                                                        <Check size={20} strokeWidth={2.5} />
                                                    )}
                                                </button>
                                                <button disabled={isCurrentlySaving} onClick={() => handleEdit(index)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-700 transition-colors disabled:opacity-50">
                                                    <X size={20} strokeWidth={2.5} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Options */}
                                <div className="space-y-3">
                                    {q.options.map((opt, optIndex) => {
                                        const isCorrect = q.correctAnswers.includes(opt);

                                        return (
                                            <div key={optIndex} className={`p-4 rounded-xl border transition-all ${
                                                    isCorrect ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-200' : 'bg-[#1A1825] border-slate-700 text-slate-300'
                                                }`}>
                                                
                                                <div className="flex items-center justify-between gap-4">
                                                    {/* Checkbox and Text */}
                                                    <div className="flex items-center gap-3 flex-1">
                                                        <div className={`w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                                                            isCorrect ? 'border-emerald-500' : 'border-slate-600'
                                                        }`}>
                                                            {isCorrect && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}
                                                        </div>
                                                      
                                                        <textarea 
                                                            value={opt}                                      
                                                            readOnly={!isCurrentlyEditing || isCurrentlySaving}
                                                            onChange={(e) => {
                                                                const updatedQuestions = [...questions];
                                                                const updatedOptions = [...updatedQuestions[index].options];
                                                                
                                                                updatedOptions[optIndex] = e.target.value;
                                                                updatedQuestions[index] = { ...updatedQuestions[index], options: updatedOptions };
                                                                setQuestions(updatedQuestions);
                                                            }}
                                                            className={`w-full min-h-10 bg-transparent text-sm md:text-base font-semibold leading-relaxed resize-none outline-none overflow-hidden transition-all ${
                                                                isCurrentlyEditing ? 'border-b border-indigo-500/30' : 'border-b border-transparent'
                                                            } ${isCurrentlySaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        />
                                                    </div>

                                                    {/* Option Specific Actions */}
                                                    {isCurrentlyEditing && (
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            {!isCorrect ? (
                                                                <button 
                                                                    disabled={isCurrentlySaving}
                                                                    onClick={() => handleChangeCorrectOption(index, optIndex)}
                                                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
                                                                >
                                                                    <Check size={14} strokeWidth={2.5} /> Correct
                                                                </button>
                                                            ) : (
                                                                <button 
                                                                    disabled={isCurrentlySaving}
                                                                    onClick={() => handleRemoveFromCorrectAnswer(index, optIndex)}
                                                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors disabled:opacity-50"
                                                                >
                                                                    <X size={14} strokeWidth={2.5} /> Unmark
                                                                </button>
                                                            )}

                                                            <button
                                                                disabled={isCurrentlySaving}
                                                                onClick={() => handleRemoveOption(index, optIndex)}
                                                                className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                                                                title="Delete Option"
                                                            >
                                                                <Trash2 size={16} strokeWidth={2} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>

                                {/* Add Option Button */}
                                {isCurrentlyEditing && (
                                    <button 
                                        disabled={isCurrentlySaving}
                                        onClick={() => handleAddOption(index)}
                                        className="flex items-center justify-center gap-2 w-full py-4 mt-4 text-sm font-bold text-slate-400 bg-slate-800/30 border-2 border-dashed border-slate-700 rounded-xl hover:bg-slate-800 hover:text-indigo-400 hover:border-indigo-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Plus size={18} strokeWidth={2.5} /> Add Option
                                    </button>
                                )}

                                {/* Multiple Answer Badge */}
                                {q.multipleType && (
                                    <p className="mt-4 text-xs font-bold text-amber-500 uppercase tracking-wider">
                                        * Multiple correct answers
                                    </p>
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="mt-12 mb-8 flex justify-end">
                    <button 
                        onClick={()=>{handleMoveQuizToDb()}}
                        className="flex items-center gap-3 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all text-lg"
                    >
                        <Download size={24} strokeWidth={2.5} /> 
                        Save & Download Quiz
                    </button>
                </div>

            </div>
        </div>
    );
}

export default PreviewQuiz;