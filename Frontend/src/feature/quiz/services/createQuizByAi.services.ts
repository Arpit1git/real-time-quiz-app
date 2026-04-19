import apiClient from "../../../api/apiClient";

import type { QuizBody, GenAiReport ,preveiewQuizReport} from '../types/indexs.ts';


const genrateAiQuestion = async (data: QuizBody): Promise<GenAiReport> => {
    
    try {
        console.log("data",data);
        
        const  res = await apiClient.post<GenAiReport>("/api/ai/generate",data);

        console.log("respopnse from genrateAiQuestion:",res);
        

        if(res.data.success){
            return {
                success: true,
                message: res.data.message,
                draftID: res.data.draftID,
                // data: res.data.data
            };
        }

        return {
            success: false,
            error: res.data.error || "Failed to generate quiz. Please try again."
        };


    } catch (error:any) {
         console.error("AI Generation API Error:", error);
        
        // We return an object that perfectly matches the "bottom half" of our GenAiReport type
        return {
            success: false,
            // Axios safely stores backend error messages inside error.response.data
            error: error.response?.data?.message || error.message || "An unexpected network error occurred."
        };
    }
    
}

const previewQuiz = async (draftId: string ,quizName:string): Promise<preveiewQuizReport> => {

    try {
        const res = await apiClient.get<preveiewQuizReport>(`/api/quiz/previewQuiz/${draftId}/${quizName}`);       
        return res.data;
    } catch (error: any) {
        console.error("Preview Quiz API Error:", error);
        
        return {
            success: false,
            error: error.response?.data?.message || error.message || "An unexpected network error occurred."
        };
    }
}

export {genrateAiQuestion,previewQuiz }