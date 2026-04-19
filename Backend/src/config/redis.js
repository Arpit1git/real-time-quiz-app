import dotenv from 'dotenv';
import { createClient } from 'redis';

dotenv.config();

const redisClient = createClient({
    url: process.env.REDIS_URL
});

// Event listeners for debugging
redisClient.on('error', (err) => console.error('Redis Client Error:', err));
redisClient.on('connect', () => console.log(' Connected to Upstash Redis!'));


export const connectRedis = async () => {
    try {
        await redisClient.connect();
    } catch (err) {
        console.error(' Failed to connect to Redis:', err.message);
        process.exit(1);
    }
};

export default redisClient;