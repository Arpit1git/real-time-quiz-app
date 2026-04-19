import dotenv from 'dotenv';
import connectDb from './src/config/database.js';
import {connectRedis} from './src/config/redis.js';
import  httpServer from './src/index.js'



dotenv.config();

const startServer = async () => {
   
   try {
       await connectDb();
       await connectRedis(); 

      const port = process.env.PORT ;

    httpServer.listen(port, () => {
        console.log(` Server is humming on port ${port}`);
    });

   } catch (error) {
        console.error("Error from server.js:",error.message);
   }
};

startServer();