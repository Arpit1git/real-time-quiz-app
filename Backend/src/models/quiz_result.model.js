import mongoose from 'mongoose';

const quizResultSchema = new mongoose.Schema({

                                
    hostPin: { type: String, required: true },
    playedAt: { type: Date, default: Date.now },
    
   
    leaderboard: [{
        name: { type: String, required: true },
        regd: { type: String, required: true },
        score: { type: Number, required: true }
    }]
});


export const QuizResult = mongoose.model('QuizResult', quizResultSchema);