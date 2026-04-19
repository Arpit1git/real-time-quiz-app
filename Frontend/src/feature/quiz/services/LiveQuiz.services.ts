import apiClient from "../../../api/apiClient";

import type {GoLive} from '../types/indexs.ts';

const handleGoLive = async (quizId:string):Promise<GoLive> =>{
       
    try {

      const res  = await apiClient.post<GoLive>("/api/quiz/go_live",{quizId});
      return res.data;
        
    } catch (error:any) {
        console.error("Error:",error.message);
        
        return {
             success:false,
             error:error.message
        }
    }
}

export {handleGoLive}