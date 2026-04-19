import express from 'express';
import { generateAiQuizController, generateManualQuizController } from '../controller/generateQuiz.Controller.js';
import { verifyToken } from '../middleware/auth.middleware.js'; 

const router = express.Router();


router.post('/generate', verifyToken, generateAiQuizController);

router.post("/generateManual",verifyToken,generateManualQuizController);

export default router;