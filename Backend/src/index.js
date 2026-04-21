import redisClient from './config/redis.js';
import express from 'express';
import { createServer } from 'http';
import { createAdapter } from "@socket.io/redis-adapter";
import cors from 'cors';

import { Server } from 'socket.io';
import cookieParser from 'cookie-parser';

import { authRouter } from './routes/auth.route.js';
import aiRotes from './routes/genrateQuiz.routes.js';
import quizRouter from './routes/quiz.route.js';
import { clearInterval } from 'timers';

import {QuizResult} from './models/quiz_result.model.js';


const app = express();

app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRouter);
app.use("/api/ai",aiRotes);
app.use("/api/quiz",quizRouter);


const httpServer = createServer(app);

// Create two dedicated copies of your Redis client for Pub/Sub

const pubClient  = redisClient.duplicate();
const subClient =  redisClient.duplicate();


await Promise.all(
    [
        pubClient.connect(),
        subClient.connect(),
    ]
)


const activeTimers = new Map();

const io = new Server(httpServer,{
      cors:{
            origin: "http://localhost:5173",
            methods: ["GET", "POST","PUT","DELETE"],
            credentials: true,
      },
    // 2. Attach the adapter!
        adapter: createAdapter(pubClient, subClient)
      
})

io.on('connection', (socket) => {
    console.log(` User connected: ${socket.id}`);


    socket.on("host_join_lobby",({pin})=>{
         socket.join(pin);
        //  console.log(`Teacher (Host) created and joined room: ${pin}`);
    });                                                


    socket.on("student_join_lobby",async ({pin,regd,name})=>{          

      
                  
        if(!pin || !regd || !name)
        { 
            return "all credential(pin, regd, name) required ";
        }                 
            


        try {

       
        const draftKey = `live_quiz:${pin}`;

        const rawData = await redisClient.get(draftKey);

           if (!rawData) 
            {
              return "Room does not exist or expired";
            }

        const sessionData = JSON.parse(rawData);


        if(sessionData?.status==="IN_PROGRESS"){
            socket.emit("late_Entry","Quiz alreday started.. contact your host");
            return 
        }

          
        if (!sessionData?.players) {
            console.log("players kry insert into sessionData");
            sessionData.players = [];
        }

        const existingPlayerIndex = sessionData.players.findIndex(p => p.regd === regd);
         
      
        if (existingPlayerIndex === -1) {
                // It's a new student! Add them with a starting score of 0
                sessionData.players.push({
                    name: name,
                    regd: regd,
                    score: 0
                });
         }else{
               
            return "You Already joined...."

         }


        //    console.log("sessionData  from student_join_lobby :",sessionData );
        
        
        await redisClient.setEx(draftKey, 14400, JSON.stringify(sessionData));

        socket.join(pin);
            console.log(`Student [${name}] and regd ${regd} joined room: ${pin}`);

      
        socket.emit('join_success');

        
        io.to(pin).emit('player_joined', { 
            socketId: socket.id, 
            name: name ,
            regd:regd,
            // noOfStudentsAttemp : sessionData.answeredThisRound.length(),
            // noOfStudentNotAttempt: sessionData.questions.length() - sessionData.answeredThisRound.length() ,

        });


        } catch (error) {
            console.error("Error adding student to Redis lobby:", error);
        }
        
    });                                                                            

    
    socket.on("start_quiz",async ({pin})=>{


        if(!pin){
             socket.emit("pinNotFound","pin is required to start quiz");
             return ;
        }

        // console.log("Quiz is started ,pin no is :",pin);
        const draftKey = `live_quiz:${pin}`;


      try {
        
        const rawRedisData = await redisClient.get(draftKey);

        if (!rawRedisData) {
            socket.emit("error_message", "Quiz session not found or expired.");
            return;
        }
       
        const liveSessionData = JSON.parse(rawRedisData);

        // console.log("Old Status was:", liveSessionData.status); 
                
        liveSessionData.status = "IN_PROGRESS";
        liveSessionData.currentQuestionIndex = 0;
        
        await redisClient.setEx(draftKey, 14400, JSON.stringify(liveSessionData));

        // console.log("quiz is started...");
        
        io.to(pin).emit("quizStarted");

    } catch (error) {
        console.error("Redis Error:", error);
        socket.emit("error_message", "Failed to start quiz.");
    }

    });

    //  when quiz_end  teacher forward to dashBoard  and user forwrd with message(quiz is end) and move to his rank or score                                                                                                                        

    socket.on("cancel_quiz",async ({pin})=>{

         const draftKey = `live_quiz:${pin}`;
                    try {
                     const rawData = await redisClient.get(draftKey);

                     if (!rawData) {
                    socket.emit("error_message", "Session expired or not found.");
                         return;
                       }

                    await redisClient.del(draftKey); 

                    io.to(pin).emit("quiz_end","quiz is cancelled")

                       return;
                    } catch (error) {
                        console.error("error from cancel_quiz :",error.message);
                        return error.message;
                        
                    }
    })


    socket.on("fetch_next_question", async ({ pin }) => {
            

          if(!pin){
             return ;
          }

        try {


            const draftKey = `live_quiz:${pin}`;
            const rawData = await redisClient.get(draftKey);

            if (!rawData) {
                socket.emit("error_message", "Session expired or not found.");
                return;
            }

            const sessionData = JSON.parse(rawData);

            if (sessionData?.answeredThisRound?.length > 0) {
   
               sessionData.answeredThisRound.length = 0; 
}

            // let sessionData.currentQuestionIndex  = sessionData.currentQuestionIndex ;

           
            if (sessionData.currentQuestionIndex  >= sessionData.questions.length) {

                const finalLeaderboard = (sessionData.players || []).sort((a, b) => b.score - a.score);
                io.to(pin).emit("quiz_completed", finalLeaderboard);
                
                
                try {
                    await QuizResult.create({
                        hostPin: pin,
                        // quizId: sessionData.quizId, // Uncomment if you are tracking the original quiz ID
                        leaderboard: finalLeaderboard
                    });
                    console.log(` Final results for room ${pin} permanently saved to MongoDB!`);
                } catch (dbError) {
                    // If Mongo fails, log it, but DON'T crash. We still need to clean up Redis!
                    console.error(" Failed to save results to MongoDB:", dbError);
                }


                
                // Clean up the Redis Scratchpad
                await redisClient.del(draftKey); 
                return;
            }

            // console.log("sessionData.currentQuestionIndex :",sessionData.currentQuestionIndex);
            

            const CurrentQuestion = sessionData.questions[sessionData.currentQuestionIndex];

            const sanitizedQuestion = {
                question: CurrentQuestion.question,
                options: CurrentQuestion.options,
                timeLimit: sessionData.timePerQuestion || 30 ,
                mark:CurrentQuestion.marks
            };

            sessionData.currentQuestionIndex+=1;

            console.log("sessionData.currentQuestionIndex :", sessionData.currentQuestionIndex);
            

            await redisClient.setEx(draftKey, 14400, JSON.stringify(sessionData));

            io.to(pin).emit("new_question", sanitizedQuestion);

            if (activeTimers.has(pin)) {
                clearInterval(activeTimers.get(pin));
            }

            let timeLeft = sanitizedQuestion.timeLimit;

            const timerId = setInterval(() => {
                timeLeft--;

                io.to(pin).emit("timer_tick", timeLeft);

                if (timeLeft <= 0) {
                    clearInterval(timerId);
                    activeTimers.delete(pin);

                    // FIXED: Send the correct answers for the Reveal Phase!
                    io.to(pin).emit("time_up", {
                        correctAnswers: CurrentQuestion.correctAnswers
                    });
                }
            }, 1000);

            activeTimers.set(pin, timerId);

        } catch (error) {
            console.error("Error fetching next question:", error);
            socket.emit("error_message", "Failed to fetch the question.");
        }
    });


   socket.on("submit_answer", async ({ pin, regd, answer }) => {
           

         
          
            if(!pin || !regd )
                {
                  return "User is UnAuthorized.... ";
               }                                        
                                                

        try {


            const draftKey = `live_quiz:${pin}`;                      
            const rawData = await redisClient.get(draftKey);            

            if (!rawData) return;

            const sessionData = JSON.parse(rawData);
            const activeIndex = sessionData.currentQuestionIndex -1   ;
            console.log("activeIndex :",activeIndex);
            
            const activeQuestion = sessionData.questions[activeIndex] ;

            if (!activeQuestion) return;
        
            if (!sessionData.answeredThisRound) {
                sessionData.answeredThisRound = [];
            }

            if (sessionData.answeredThisRound.includes(regd)) { 

                // console.log("return at index:",sessionData.currentQuestionIndex);
                return;

            }                                                        

          
            const correctAnswers = activeQuestion.correctAnswers;

            
            const studentAnswers = Array.isArray(answer) ? answer : [answer];


            let isCorrect = false;
           
            
            if (activeQuestion.multipleType) {
                isCorrect = (studentAnswers.length == correctAnswers.length ) &&
                            studentAnswers.every(val => correctAnswers.includes(val));
            } else {

              
                 isCorrect = correctAnswers.includes(studentAnswers[0]);
                console.log(" isCorrect ...", isCorrect); 
            }

            const penalty = sessionData.negativeMarks || 0;                     
            const pointsEarned = isCorrect ? activeQuestion.marks : - penalty;   
            
            console.log("pointsEarned :",pointsEarned);
            
            const playerIndex = sessionData.players.findIndex(p => p.regd === regd);

            console.log("playerIndex :",playerIndex);
            

            if (playerIndex !== -1) {

                // console.log("/n from playerIndex before ", sessionData.players[playerIndex].score);                
                sessionData.players[playerIndex].score = (sessionData.players[playerIndex].score ) + pointsEarned;
                // console.log("/n from playerIndex after", sessionData.players[playerIndex].score);                   
                sessionData.answeredThisRound.push(regd);
                // console.log("/n from playerIndex", sessionData.players[playerIndex].score);  

            }


            console.log("sessionData.players[playerIndex].score :",sessionData.players);
            // console.log("/n sessionData.answeredThisRound :",sessionData.answeredThisRound);


              await redisClient.setEx(draftKey, 14400, JSON.stringify(sessionData));

              io.to(pin).emit("student_answered");

        } catch (error) {
            console.error("Error submitting answer:", error);
        }
    });


   socket.on("get_leaderboard", async ({ pin }) => {
        try {
            const draftKey = `live_quiz:${pin}`;
            const rawData = await redisClient.get(draftKey);

            if (!rawData) return;

            const sessionData = JSON.parse(rawData);

            if (!sessionData.players || sessionData.players.length === 0) {
                socket.emit("leaderboard_data", []);
                return;
            }

            const sortedPlayers = sessionData.players.sort((a, b) => b.score - a.score);
            const topPlayers = sortedPlayers.slice(0, 5);

            socket.emit("leaderboard_data", topPlayers);

        } catch (error) {
            console.error("Error generating leaderboard:", error);
        }
    });
                   
            
    socket.on('disconnect', () => {
        console.log(` User disconnected: ${socket.id}`);
    });




});
                           



                          
export { app, io }; 
export default httpServer;