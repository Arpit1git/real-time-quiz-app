import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import dotenv from 'dotenv';
import redisClient from '../config/redis.js';
import crypto from 'crypto';
import User from '../models/userSchema.js';
import Quiz from '../models/quiz.model.js';

dotenv.config();


const genAI = new GoogleGenerativeAI(process.env.Gemini_API_Key);

/**
 * @name generateAiQuizController
 * @description Prompts Gemini to generate an array of questions based on (topic, level, and noOfQuestions)
 * @access private (Teachers only)
 */

export const generateAiQuizController = async (req, res) => {
    try {
        const { topic, noOfQuestion, level } = req.body;

        // 1. Validate the input

        if (!topic || !noOfQuestion || !level) {
            return res.status(400).json({
                success: false,
                message: "Topic, noOfQuestion, and level are required"
            });
        }

   
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: {
                responseMimeType: "application/json", 

                responseSchema: {
                    type: SchemaType.ARRAY,
                    description: "A list of multiple choice questions",
                    items: {
                        type: SchemaType.OBJECT,
                        properties: {
                            question: { 
                                type: SchemaType.STRING, 
                                description: "The actual question text" 
                            },
                            options: { 
                                type: SchemaType.ARRAY, 
                                items: { type: SchemaType.STRING },
                                description: "Array of exactly 4 possible answers"
                            },
                            correctAnswers: { 
                                type: SchemaType.ARRAY, 
                                items: { type: SchemaType.STRING },
                                description: "Array containing the correct answer(s)"
                            },
                            multipleType: { 
                                type: SchemaType.BOOLEAN,
                                description: "True if there is more than one correct answer, false otherwise"
                            },
                            level: { 
                                type: SchemaType.STRING,
                                description: "The difficulty level: easy, medium, or hard"
                            },
                            marks: { 
                                type: SchemaType.INTEGER,
                                description: "Points awarded for this question (e.g., 1 to 5)"
                            }
                        },
                        required: ["question", "options", "correctAnswers", "multipleType", "level", "marks"]
                    }
                }
            }
        });

        // 4. Write the prompt

        const prompt = `Generate exactly ${noOfQuestion} multiple-choice questions about the topic: "${topic}". 
        The difficulty level should be strictly "${level}". 
        Ensure that the marks are appropriate for the difficulty level. 
        If a question logically has more than one correct answer, set multipleType to true and put all correct answers in the correctAnswers array.`;

        // 5. Call the AI
        const result = await model.generateContent(prompt);
        
        // 6. Parse the guaranteed JSON response
        const generatedQuestions = JSON.parse(result.response.text());

        //  2. Create the Redis Draft 
        const draftId = crypto.randomUUID(); // Creates a random string like "1b9d6bcd-bbfd..."

        const draftKey = `draft:${req.user._id}:${draftId}`; 

        const draftData = {
            topic,
            level,
            questions: generatedQuestions,
            createdAt: new Date().toISOString()
        };

        // 3. Save to Redis with a 24-hour expiration (86400 seconds) 
        // .setEx() stands for "Set with Expiration"
        await redisClient.setEx(draftKey, 86400, JSON.stringify(draftData));

        // 7. Send it back to the React frontend
        return res.status(200).json({
            success: true,
            message: "Questions generated successfully",
            draftID:draftKey,
            // data: generatedQuestions
        });

    } catch (error) {
        console.error("Error generating AI quiz:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to generate questions. Please try again."
        });
    }
};

/**
 * @name generateManualQuizController
 * @description Handles the creation of a teacher-authored quiz. Validates all quiz metadata, 
 * ensures the quiz name is unique to the specific user, strictly validates the shape and 
 * content of the questions array, and permanently saves the document to MongoDB.
 * @access Private (Logged-in Teachers/Examiners only)
 */

export const generateManualQuizController = async (req, res) => {
    try {
        const { quizName, topic, timePerQuestion, level, negativeMarks, questions } = req.body;

      
        if (!quizName || !topic || !timePerQuestion || !level || negativeMarks === undefined || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: "All credentials are required, and questions must be a valid array."
            });
        }

        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User is not authenticated."
            });
        }

        
        const isQuizAlreadyExist = await Quiz.findOne({
            quizName: quizName,
            user: userId,
        });

        if (isQuizAlreadyExist) {
            return res.status(409).json({
                success: false,
                message: `You already have a quiz named "${quizName}". Please choose a different name.`
            });
        }

       
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];

            if (!q?.question) {
                return res.status(400).json({ success: false, message: `Question text missing in question ${i + 1}` });
            }

            if (!Array.isArray(q?.options) || q?.options.length < 2) {
                return res.status(400).json({ success: false, message: `At least 2 options required in question ${i + 1}` });
            }

            if (!Array.isArray(q?.correctAnswers) || q?.correctAnswers.length === 0) {
                return res.status(400).json({ success: false, message: `Correct answer missing in question ${i + 1}` });
            }
            
            if (q?.multipleType === undefined) {
                return res.status(400).json({ success: false, message: `multipleType missing in question ${i + 1}` });
            }

            if (q?.marks === undefined) {
                return res.status(400).json({ success: false, message: `Marks missing in question ${i + 1}` });
            }
        }

       
        const searchUser = await User.findById(userId);
        if (!searchUser) {
            return res.status(404).json({ 
                success: false,
                message: "User not found."
            });
        }

    
        const createQuiz = await Quiz.create({
            quizName,
            topic,
            level,
            questions,
            timePerQuestion,
            isAiGenerated: false, 
            negativeMarks,
            user: userId,
        });

        return res.status(201).json({
            success: true,
            message: "Quiz created successfully!",
            quiz: createQuiz,
        });

    } catch (error) {
        console.error("Error from generateManualQuizController:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};


