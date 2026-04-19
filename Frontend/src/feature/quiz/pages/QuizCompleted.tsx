interface Player {
    name: string;
    regd: string;
    score: number;
}

interface QuizCompletedProps {
    leaderboard: Player[];
}

const QuizCompleted = ({ leaderboard }: QuizCompletedProps) => {
    // Safely grab the top 3 (If there are less than 3 players, these might be undefined, which is fine)
    const firstPlace = leaderboard[0];
    const secondPlace = leaderboard[1];
    const thirdPlace = leaderboard[2];

    return (
        <div className="min-h-screen bg-[#0B0A10] text-white flex flex-col items-center p-8 font-sans">
            
            <h1 className="text-5xl font-black mb-4 text-transparent bg-clip-text bg-linear-to-r from-amber-400 to-orange-500">
                Final Results!
            </h1>
            <p className="text-slate-400 text-xl mb-16">Congratulations to all players</p>

         
            <div className="flex items-end justify-center gap-4 h-80 mb-16 w-full max-w-3xl">
                
               
                {secondPlace && (
                    <div className="flex flex-col items-center animate-in slide-in-from-bottom-16 duration-700 delay-300 w-1/3">
                        <div className="text-2xl font-bold mb-2 truncate w-full text-center">{secondPlace.name}</div>
                        <div className="text-slate-400 mb-4">{secondPlace.score} pts</div>
                        <div className="w-full bg-slate-300 h-48 rounded-t-xl flex justify-center pt-4 shadow-[0_0_30px_rgba(203,213,225,0.2)] text-slate-800 font-black text-4xl">
                            2
                        </div>
                    </div>
                )}

             
                {firstPlace && (
                    <div className="flex flex-col items-center animate-in slide-in-from-bottom-24 duration-1000 w-1/3 z-10">
                        <div className="text-amber-400 text-4xl mb-2">👑</div>
                        <div className="text-3xl font-black mb-2 truncate w-full text-center">{firstPlace.name}</div>
                        <div className="text-amber-400 font-bold mb-4">{firstPlace.score} pts</div>
                        <div className="w-full bg-linear-to-t from-amber-500 to-yellow-400 h-64 rounded-t-xl flex justify-center pt-4 shadow-[0_0_50px_rgba(251,191,36,0.4)] text-yellow-900 font-black text-5xl">
                            1
                        </div>
                    </div>
                )}

               
                {thirdPlace && (
                    <div className="flex flex-col items-center animate-in slide-in-from-bottom-12 duration-700 delay-500 w-1/3">
                        <div className="text-2xl font-bold mb-2 truncate w-full text-center">{thirdPlace.name}</div>
                        <div className="text-slate-400 mb-4">{thirdPlace.score} pts</div>
                        <div className="w-full bg-amber-700 h-40 rounded-t-xl flex justify-center pt-4 shadow-[0_0_30px_rgba(180,83,9,0.2)] text-amber-950 font-black text-4xl">
                            3
                        </div>
                    </div>
                )}

            </div>

            
            {leaderboard.length > 3 && (
                <div className="w-full max-w-2xl bg-slate-800 rounded-2xl p-6 shadow-xl animate-in fade-in duration-1000 delay-1000">
                    <h3 className="text-xl font-bold text-slate-400 mb-4 uppercase tracking-wider border-b border-slate-700 pb-2">Runner Ups</h3>
                    {leaderboard.slice(3, 10).map((player, index) => (
                        <div key={index} className="flex justify-between py-3 border-b border-slate-700/50 last:border-0 text-lg">
                            <span><span className="text-slate-500 mr-4">{index + 4}.</span> {player.name}</span>
                            <span className="font-bold text-slate-300">{player.score} pts</span>
                        </div>
                    ))}
                </div>
            )}

            <button 
                onClick={() => window.location.href = '/'} // Send them back to the home page
                className="mt-12 bg-indigo-600 hover:bg-indigo-500 px-8 py-3 rounded-lg font-bold transition-colors"
            >
                Exit Game
            </button>
        </div>
    );
};

export default QuizCompleted;