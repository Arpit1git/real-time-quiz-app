import { Router } from "express";

import {
    previewQuizController,
    publishQuizController,
    addQuestionController,
    editQuestionController,
    fetchAllQuizzesController,
    deleteQuestionController,
    deleteQuizController,
    goLiveController,
} from '../controller/quiz.Controller.js';
import { verifyToken } from "../middleware/auth.middleware.js";

const quizRouter = Router();

/**
 * @route   GET /api/quiz/previewQuiz/:draftId
 * @desc    Fetches a temporary AI-generated quiz draft from the Redis cache using its unique draft ID
 * @access  Private (Requires valid JWT access token)
 * @params  { draftId: String } - The ID of the draft stored in Redis
 */
quizRouter.get("/previewQuiz/:draftId/:quizName", verifyToken, previewQuizController);

/**
 * @route   POST /api/quiz/publish
 * @desc    Takes a temporary AI-generated quiz draft from Redis and saves it permanently to MongoDB
 * @access  Private (Requires valid JWT access token)
 * @body    { draftId: String, quizName: String }
 */
quizRouter.post("/publish", verifyToken, publishQuizController);

/**
 * @route   PUT /api/quiz/addquestion
 * @desc    Adds a single manually created question to an existing, published quiz
 * @access  Private (Requires valid JWT access token)
 * @body    { quizId: String, question: Object }
 */
quizRouter.put("/addquestion", verifyToken, addQuestionController);


/**
 * 
 */

quizRouter.put("/editQuiz",verifyToken,editQuestionController);


/**
 * @route   PUT /api/quiz/removequestion
 * @desc    Removes a specific question from an existing, published quiz
 * @access  Private (Requires valid JWT access token)
 * @body    { quizId: String, questionId: String }
 */
quizRouter.put("/removequestion", verifyToken, deleteQuestionController);

/**
 * @route   DELETE /api/quiz/deleteQuiz/:quizId
 * @desc    Permanently deletes an entire quiz and all of its associated questions from the database
 * @access  Private (Requires valid JWT access token)
 * @params  { quizId: String } - The database ID of the quiz to delete
 */
quizRouter.delete("/deleteQuiz/:quizId", verifyToken, deleteQuizController);

/**
 * @route 
 * @description
 * @access
 * @params
 */

quizRouter.get("/fetchAllQuizzes",verifyToken,fetchAllQuizzesController);

/**
 * @route 
 * @description
 * @access
 * @params
 */

quizRouter.post("/go_live",verifyToken,goLiveController);



export default quizRouter;