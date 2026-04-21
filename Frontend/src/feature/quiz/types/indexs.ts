export interface QuizFormData {
    quizName: string;
    topic: string;
    timePerQuestion: string; // Using string to easily handle empty form inputs
    negativeMarks: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced' ;
    noOfQuestion: number;
    questionTypes: string[]; // Kept this because it makes the AI generation much better!
};

export interface QuizBody{
    topic:string;
    level: 'Beginner' | 'Intermediate' | 'Advanced' ;
    noOfQuestion: number;
};


export  interface GeneratedQuestion{
     question:string;
     options :string[];
     correctAnswers:string[];
     multipleType:boolean;
     marks:number;
};

export interface LiveQuizQuestion extends GeneratedQuestion {
    timeLimit: number; 
}


export interface EditQuizParams{
     draftId:string;
     questionsIndex:number;
     update: GeneratedQuestion
}


export type EditReturnType = 
    | {
          success: true;
          message: string;
          data: GeneratedQuestion;
      } 
    | {
          success: false;
          error: string;
      };
      

export type preveiewQuizReport = {
    success:true,
    message:string,
    data: {
            topic: string;
            level: string;
            questions: GeneratedQuestion[];
        };
} |{
    success:false,
    error:string,
 }



export type GenAiReport = {
      success:true;
      message:string;
      draftID:string;
} 
|
{  success: false; error: string }


export interface QuizCardData {
    _id: string; // MongoDB uses _id, not id!
    quizName: string;
    topic: string;
    level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    timePerQuestion: number;
    negativeMarks: string;
    isAiGenerated: boolean;
    createdAt: Date | string; 
    questions: GeneratedQuestion[];
    

    // status?: 'PUBLISHED' | 'DRAFT' | 'LIVE';
    // attempts?: number;
}


export type FetchAllQuizzesResponse = 
    | {
          success: true;
          message: string;
          data: QuizCardData[]; 
      }
    | {
          success: false;
          message: string; 
      };



export type GoLive ={
          success: true;
          message: string;
          pin : string,
}  
 |
{
          success: false;
          error:  string; 
}

export interface playerjoinedInerface {
     regd:string,
     name:string,
     socketId?:string,
     score?:number
   

}

export interface TeacherDashBoardProps{
    socket:any,
    pin:string,
    regd?:string,
}

export interface studentScore extends playerjoinedInerface{
    totalParticipaent:number,
    rank:number
}
