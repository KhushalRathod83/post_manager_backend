const express = require('express');
const cron = require('node-cron');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(cors());

// --- DATABASE SETUP ---
// Maine wahi stable link dali hai jo ISP issues ko bypass karti hai
const mongoURI = "mongodb://localhost:27017/myPostManager";

mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000
})
.then(() => console.log("✅ MongoDB Connected Successfully!"))
.catch((err) => console.log("❌ MongoDB Connection Error: ", err.message));

// Post Schema
const postSchema = new mongoose.Schema({
    content: String,
    platforms: [String],
    scheduledDate: Date,
    status: { type: String, default: 'pending' }
});

const Post = mongoose.model('Post', postSchema);

// --- AUTOMATION ENGINE ---
cron.schedule('* * * * *', async () => {
    console.log('--- Robot checking for posts at: ' + new Date().toLocaleTimeString() + ' ---');
    
    try {
        const now = new Date();
        const postsToPublish = await Post.find({
            status: 'pending',
            scheduledDate: { $lte: now }
        });

        if (postsToPublish.length > 0) {
            console.log(`🚀 Found ${postsToPublish.length} posts to publish!`);
        }
    } catch (error) {
        console.error("Scheduler Error:", error);
    }
});

app.get('/', (req, res) => {
    res.send('Server is running with Database and Post Schema!');
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server started on http://localhost:${PORT}`);
});