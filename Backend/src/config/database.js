import mongoose from 'mongoose';

import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDb = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(" MongoDb CONNECTED SUCCESSFULLY");
        console.log(`Connected to Database: ${conn.connection.name}`);
    } catch (dbError) {
        console.log(" dbError :", dbError.message);
        process.exit(1);
    }
}

export default connectDb;