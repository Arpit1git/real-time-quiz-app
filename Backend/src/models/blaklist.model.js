import mongoose from "mongoose";

const blacklistSchema = new mongoose.Schema({
    token: {
        type: String, 
        required: [true, "token is required to be added to blacklist"],
        unique: true,  
    },
}, {
    timestamps: true
});    

// TTL (Time-To-Live)
blacklistSchema.index({ createdAt: 1 }, { expireAfterSeconds: 900 });

export const blacklist = mongoose.model("blacklist", blacklistSchema);