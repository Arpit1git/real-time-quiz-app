import mongoose from 'mongoose';


const questionSchema = new mongoose.Schema({
    
    question: {
        type: String,
        required: [true, "Question text is required"],
    },

    options: {
        type: [String], 
        required: [true, "Options are required"],
        validate: [v => v.length >= 2, "A question must have at least 2 options"] 
    },

    correctAnswers: {
        type: [String], 
        required: [true, "At least one correct answer is required"],
    },

    multipleType: {
        type: Boolean,
        required: true,
        default: false,
    },

    marks: {
        type: Number,
        required: true,
        default: 1, 
    },
 
});


// 2. Define the Main Quiz Schema
const quizSchema = new mongoose.Schema({

    quizName: {
        type: String,
        // unique:true,
        required: [true, "Quiz name is required"],
    },

    topic: {
        type: String,
        // unique:true,
        // The "required if AI" logic should be handled in your Express controller, not here!
    },

    timePerQuestion: {
        type: Number,
        required: [true, "Time per question (in seconds) is required"],
        default: 60, 
    },

    questions: [questionSchema], 

   level: {
        type: String, 
        enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"], 
        required: [true, "Quiz level is required"],
    },

    isAiGenerated: {
        type: Boolean,
        default: false,
    },
       
    negativeMarks: {
        type: Number,
        default: 0, 
    },

   status: {
        type: String,
        enum: ["DRAFT", "PUBLISHED"],
        default: "PUBLISHED",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "A quiz must belong to a user"]
    },

}, { timestamps: true });



const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;