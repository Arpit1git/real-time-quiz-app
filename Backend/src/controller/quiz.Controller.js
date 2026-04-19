import Quiz from '../models/quiz.model.js';
import redisClient from '../config/redis.js';
import User from '../models/userSchema.js';



/**
 * @name previewQuizController
 * @description get draftId from params and fetch data from Redis to send to frontend 
 * @access private 
 */

export const previewQuizController = async (req, res) => {
     try {
      
        const { draftId,quizName } = req.params;
           
        if (!draftId || !quizName) {
             return res.status(400).json({
                 success: false,
                 message: "Draft ID is required to preview the quiz." // Updated message
             });
        }

        const draftKey = `${draftId}`;
        
        const draftDataString = await redisClient.get(draftKey);

        if (!draftDataString) {
             return res.status(404).json({
                success: false,
                message: "Draft not found or has expired. Please generate a new quiz."
            });
        }
        
        const draftData = JSON.parse(draftDataString);

        // console.log("draftData :",draftData);
        

        return res.status(200).json({
            success: true,
            message: "Draft data fetched successfully",
            data: draftData,
        });



     } catch (error) {
       
         console.error("Error fetching quiz draft:", error.message);
         return res.status(500).json({
            success: false,
            message: "Internal server error while fetching the quiz draft."
        });
     }
}


/**
 * @name publishQuizController
 * @description Retrieves a draft from Redis, saves it to MongoDB, and deletes the draft.
 * @access private (Logged-in user(Examiner) only)
 */


export const publishQuizController = async(req,res)=>{
    try {
        
        const { draftId , quizName} = req.body;
          
        console.log("draftId :",draftId);
        console.log("\n");
        console.log("quizName :",quizName);
        
        
        if(!draftId || !quizName){
             return res.status(400).json({
                 success:false,
                 message:"draftId and quizName are required to publish a quiz.",
             })
        }
        
        const draftKey = `${draftId}`;

        // console.log("draftKey :",draftKey);
        

        const draftDataString = await redisClient.get(draftKey);
        
        if(!draftDataString){
             return res.status(404).json({
                success: false,
                message: "Draft not found or has expired. Please generate a new quiz."
            });
        }

        // Parse the JSON string back into a JavaScript object
        const draftData = JSON.parse(draftDataString);

        const newQuiz = await Quiz.create({
            quizName: quizName,
            topic: draftData.topic,
            status:"PUBLISHED",
            questions: draftData.questions,
            isAiGenerated: true,
            level:draftData.level,
            user: req.user._id ,
        });


        await redisClient.del(draftKey);

        return res.status(201).json({
            success: true,
            message: "Quiz published successfully to MongoDB!",
            quizId: newQuiz._id
        });


    } catch (error) {
         console.error("Error publishing quiz:", error.message);
         return res.status(500).json({
            success: false,
            message: "Internal server error while publishing the quiz."
        });
    }
}


/**
 * @name addQuestionController
 * @description Adds a brand new manually-created question to an existing, published quiz. 
 * Expected to receive the quizId in the URL parameters and the new question object in the request body.
 * @access private (Logged-in teachers only)
 */


export const addQuestionController = async(req,res)=>{
     try {
// question,options,correctAnswers,level ->data
        const {quizId,data} = req.body;

        if(!quizId || !data) {
                 return res.stauts(400).send({
                    success:false,
                    message:"All credential are required"
                 })
        }

        const userId = req.user?._id || req.user?.id;

        const searchQuiz = await Quiz.findOne({
              
                  _id:quizId ,
                   user:userId
        })

        if (!searchQuiz) {
        return res.status(404).json({
        success: false,
        message: "Quiz not found or you do not have permission to access it."
            });
        }
       

        searchQuiz.questions.push(...data);

       await searchQuiz.save();

      return res.status(201).json({
        success:true,
        message:"Question Added Successfully"
      });

        
     } catch (error) {
         console.error("Error from ./quiz.contro/addQuestion",error.message);
         return res.status(500).json({
             success:false,
             message:"Internal Server Error"
         })   
     }
}


/**
 * @name deleteQuestionController
 * @description Removes a specific question from a quiz array. 
 * Expected to receive both the quizId and the specific questionId to target the exact sub-document.
 * @access private (Logged-in teachers only)
 */

export const deleteQuestionController= async (req, res) => {
    try {
        const { quizId, questionId } = req.body;

        // 1. Validation
        if (!quizId || !questionId) {
            return res.status(400).json({ 
                success: false,
                message: "Quiz ID and Question ID are required",
            });
        }

       
       const updatedQuiz = await Quiz.findOneAndUpdate(
    { _id: quizId, user: req.user._id }, 
    { $pull: { questions: { _id: questionId } } }, 
    { new: true } 
);

        if (!updatedQuiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found or unauthorized",
            });
        }

    
        await updatedQuiz.save();

        return res.status(200).json({
            success: true,
            message: "Question deleted successfully",
            quiz: updatedQuiz // Optional: Send back the updated quiz
        });

    } catch (error) {
        console.error("Error from ./quizController/deleteQuestion", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

/**
 * @name deleteQuizController
 * @description Completely deletes an entire quiz document and all of its associated questions from the database.
 * Expected to receive the quizId to locate and destroy the document.
 * @access private (Logged-in teachers only)
 */


export const deleteQuizController = async (req, res) => {
    try {
    
        const { quizId } = req.params;

        // 1. Validation
        if (!quizId) {
            return res.status(400).json({
                success: false,
                message: "Quiz ID is required to delete a quiz",
            });
        }


        const deletedQuiz = await Quiz.findOneAndDelete({
            _id: quizId,
            user: req.user._id,
        });

        
        if (!deletedQuiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found or you do not have permission to delete it",
            });
        }

        // 4. Success Response
        return res.status(200).json({
            success: true,
            message: "Quiz completely deleted from the database",
        });

    } catch (error) {
        console.error("Error from ./quizController/deleteQuiz:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};


/**
 * @name editQuestionController
 * @description Updates the details (text, options, correct answers, or marks) of a specific question within a quiz.
 * Expected to receive the quizId, questionId, and the updated fields in the request body.
 * @access private (Logged-in teachers only)
 */



export const  editQuestionController = async(req,res)=>{
       try {

          const {draftId,questionsIndex,update} = req.body;

          if(!draftId || questionsIndex === undefined || !update){
               
            return res.status(400).json({
                success: false,
                message: "draftId, questionsIndex, and update data are required."
            });

          }


        const draftKey = `${draftId}`;
        
        const draftDataString = await redisClient.get(draftKey);

        if (!draftDataString) {
             return res.status(404).json({
                success: false,
                message: "Draft not found or has expired. Please generate a new quiz."
            });
        }
        
        const draftData = JSON.parse(draftDataString);

        if (!draftData.questions) {
            return res.status(400).json({
                success: false,
                message: "No questions array found in this draft."
            });
        }

        console.log("draftData :",draftData);

        draftData.questions[questionsIndex] = update;

        console.log("draftData :",draftData);

        await redisClient.setEx(draftId, 86400, JSON.stringify(draftData));

        console.log("editQuestionController :is working ...");
        

        return res.status(200).json({
            success: true,
            message: "Question updated successfully in draft.",
            data: draftData.questions[questionsIndex]
        });


        
       } catch (error) {
        console.error("Error updating draft question:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error while updating the question."
        });
       }
}


/**
 * @nmae genrateMoreQuestionFromAiController
 * @description 
 * @access private (Logged-in teachers only)
 */



/**
 * @name fetchAllQuizzesController
 * @description Fetches all quizzes created by the currently authenticated user. 
 * Automatically sorts them so the newest quizzes appear first.
 * @access private (Logged-in teachers only)
 */


export const fetchAllQuizzesController = async (req, res) => {
     try {

        const userId = req.user._id; 

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized request. User ID missing.",
            });
        }

        const allQuizzes = await Quiz.find({ user: userId }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Your quizzes were fetched successfully",
            data: allQuizzes
        });
        
     } catch (error) {
        console.error("Error from fetchAllQuizzesController:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
     }
}


/**
 * @name goLiveController
 * @description Generates a 6-digit PIN, fetches the quiz from MongoDB, and creates a live session in Redis.
 * @access private (Teacher only)
 */


export const goLiveController = async(req,res)=>{
     try {

        const {quizId}= req.body;
        const teacherId = req.user._id;

        if(!quizId){

            console.error("Error from goLiveController :qyuizId is not fetch  :");
             return res.stauts(400).json({
            success:false,
            message: "Quiz ID is required."
        })
        }

        const quizBlueprint = await Quiz.findOne({ _id: quizId, user: teacherId });

        if (!quizBlueprint) {
             console.error("Error from goLiveController quizBlueprint not get:");
            return res.status(404).json({ success: false, message: "Quiz not found or unauthorized." });
        }

        if (quizBlueprint.status !== "PUBLISHED") {
             console.log("PUBLISHED Successfully :");
            return res.status(400).json({ success: false, message: "Only PUBLISHED quizzes can go live." });
        }

        const pin = Math.floor(100000 + Math.random() * 900000).toString();

        const liveSessionData = {
            pin: pin,
            quizId: quizId,
            hostId: teacherId.toString(),
            quizName: quizBlueprint.quizName,
            questions: quizBlueprint.questions,
            timePerQuestion: quizBlueprint.timePerQuestion,
            status: "WAIT", 
            currentQuestionIndex: 0,
            players: [] 
        };

        console.log("liveSessionData :",liveSessionData);
        

        const redisKey = `live_quiz:${pin}`;

        await redisClient.setEx(redisKey,1400,JSON.stringify(liveSessionData));

        console.log("successfully run goLive liveSessionData:",liveSessionData);
        

        return res.status(200).json({
            success: true,
            message: "Lobby created successfully!",
            pin:pin,
        });

        
     } catch (error) {
        console.error("Error from goLiveController :",error.message);


        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
        
     }
}
