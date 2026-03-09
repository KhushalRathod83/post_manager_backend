const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection - Ab Cloud par
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("✅ Cloud MongoDB Connected Successfully!"))
    .catch((err) => console.log("❌ Connection Error: ", err.message));

const postSchema = new mongoose.Schema({ 
    title: String, 
    content: String 
});
const Post = mongoose.model('Post', postSchema);

app.get('/posts', async (req, res) => { 
    res.json(await Post.find()); 
});

app.post('/posts', async (req, res) => {
    const newPost = new Post(req.body);
    res.status(201).json(await newPost.save());
});

app.delete('/posts/:id', async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
});

app.put('/posts/:id', async (req, res) => {
    const updated = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server is running on port ${PORT}`));