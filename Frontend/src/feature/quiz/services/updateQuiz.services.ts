import apiClient from "../../../api/apiClient";

import type {EditQuizParams,EditReturnType,FetchAllQuizzesResponse} from '../types/indexs.ts';


const saveQuizEdit = async (param: EditQuizParams): Promise<EditReturnType> => {
    try {
        const res = await apiClient.put<EditReturnType>("/api/quiz/editQuiz", param);
        
        
        return res.data;
         
    } catch (error: any) {
        console.error("Error from saveQuizEdit:", error);
        
       
        return {
            success: false,
            error: error.response?.data?.message || error.message || "An unexpected error occurred while saving the edit."
        };
    }
}


const saveToDb = async (draftId:string,quizName:string): Promise<EditReturnType> => {
     try {

        if(!draftId || !quizName){
            return {
                 success: false,
                 error:  "An unexpected error occurred while saving the edit."
            }
        }

        const payload = {
            draftId: draftId,
            quizName: quizName,
        };
        

        const res= await apiClient.post<EditReturnType>("/api/quiz/publish", payload);
        
        
        return res.data;


        
     } catch (error:any) {
        console.log("error.response?.data?.message :",error.response?.data?.message);
        console.log("error.message :",error.message);
        
        
        return {
             success: false,
            
             error: error.response?.data?.message || error.message || "An unexpected error occurred while saving the edit."
        }
     }
} 

const fetchAllQuizzes = async(): Promise<FetchAllQuizzesResponse> =>{

     let setError: string|undefined ="";

      try {
        const res = await apiClient.get<FetchAllQuizzesResponse>("/api/quiz/fetchAllQuizzes");
         
        if(!res.data?.message)
        setError = res.data?.message;
        

        return res.data


      } catch (error:any) {
         console.log(setError);

         return {
            success:false,
            message:setError || error.message
         }
         
      }
}





export {saveQuizEdit,saveToDb,fetchAllQuizzes};