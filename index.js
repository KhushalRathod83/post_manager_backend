const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// DATABASE CONNECTION - SIRF EK BAAR! CLOUD ☁️
// ============================================
mongoose.connect("mongodb+srv://admin:khushal123@post.n5bpkyl.mongodb.net/myPostManager?retryWrites=true&w=majority")
    .then(() => console.log("✅ Cloud MongoDB Connected Successfully!"))
    .catch((err) => console.log("❌ Connection Error: ", err.message));

// ============================================
// DATABASE SCHEMA
// ============================================
const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    status: { 
        type: String, 
        default: 'pending' 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

const Post = mongoose.model('Post', postSchema);

// ============================================
// ROOT ROUTE
// ============================================
app.get('/', (req, res) => {
    res.json({ 
        message: '🚀 Post Manager Server is Running on CLOUD!',
        status: 'active',
        database: 'MongoDB Atlas ☁️',
        endpoints: {
            getAllPosts: 'GET /posts',
            getSinglePost: 'GET /posts/:id',
            createPost: 'POST /posts',
            updatePost: 'PUT /posts/:id',
            deletePost: 'DELETE /posts/:id'
        }
    });
});

// ============================================
// CREATE POST
// ============================================
app.post('/posts', async (req, res) => {
    try {
        console.log("📥 Received data:", req.body);
        
        const { title, content } = req.body;
        
        if (!title || !content) {
            return res.status(400).json({ 
                error: "Title and Content both are required!" 
            });
        }
        
        const newPost = new Post({
            title: title,
            content: content,
            status: 'pending'
        });
        
        const savedPost = await newPost.save();
        console.log("✅ Post saved successfully:", savedPost.title);
        
        res.status(201).json({
            message: "Post created successfully",
            post: savedPost
        });
        
    } catch (err) {
        console.error("❌ Save Error:", err);
        res.status(400).json({ error: err.message });
    }
});

// ============================================
// GET ALL POSTS
// ============================================
app.get('/posts', async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 });
        console.log(`📤 Sending ${posts.length} posts`);
        res.status(200).json(posts);
    } catch (err) {
        console.error("❌ Fetch Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================
// GET SINGLE POST
// ============================================
app.get('/posts/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ error: "Post not found!" });
        }
        
        res.status(200).json(post);
    } catch (err) {
        console.error("❌ Fetch Error:", err);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ error: "Invalid post ID format" });
        }
        res.status(500).json({ error: err.message });
    }
});

// ============================================
// UPDATE POST
// ============================================
app.put('/posts/:id', async (req, res) => {
    try {
        const { title, content } = req.body;
        const postId = req.params.id;
        
        if (!title || !content) {
            return res.status(400).json({ 
                error: "Title and Content both are required!" 
            });
        }
        
        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            { title, content },
            { new: true, runValidators: true }
        );
        
        if (!updatedPost) {
            return res.status(404).json({ error: "Post not found!" });
        }
        
        res.status(200).json({
            message: "Post updated successfully",
            post: updatedPost
        });
        
    } catch (err) {
        console.error("❌ Update Error:", err);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ error: "Invalid post ID format" });
        }
        res.status(400).json({ error: err.message });
    }
});

// ============================================
// DELETE POST
// ============================================
app.delete('/posts/:id', async (req, res) => {
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);
        
        if (!deletedPost) {
            return res.status(404).json({ error: "Post not found!" });
        }
        
        res.status(200).json({
            message: "Post deleted successfully!",
            deletedPost: {
                id: deletedPost._id,
                title: deletedPost.title
            }
        });
        
    } catch (err) {
        console.error("❌ Delete Error:", err);
        if (err.kind === 'ObjectId') {
            return res.status(400).json({ error: "Invalid post ID format" });
        }
        res.status(500).json({ error: err.message });
    }
});

// ============================================
// DELETE ALL POSTS
// ============================================
app.delete('/posts', async (req, res) => {
    try {
        const result = await Post.deleteMany({});
        res.status(200).json({
            message: `Successfully deleted ${result.deletedCount} posts`,
            deletedCount: result.deletedCount
        });
    } catch (err) {
        console.error("❌ Bulk Delete Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================
// 404 HANDLER
// ============================================
app.use((req, res) => {
    res.status(404).json({ 
        error: "Route not found!",
        availableEndpoints: {
            serverInfo: "GET /",
            getAllPosts: "GET /posts",
            getSinglePost: "GET /posts/:id",
            createPost: "POST /posts",
            updatePost: "PUT /posts/:id",
            deletePost: "DELETE /posts/:id",
            deleteAllPosts: "DELETE /posts"
        }
    });
});

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════╗
║    🚀 POST MANAGER SERVER STARTED         ║
╠═══════════════════════════════════════════╣
║  📍 URL: http://localhost:${PORT}             ║
║  📦 Database: MONGODB ATLAS ☁️             ║
║  🔧 Status: ✅ ACTIVE                       ║
╠═══════════════════════════════════════════╣
║  📌 CLOUD CONNECTION: ✅ CONNECTED         ║
╚═══════════════════════════════════════════╝
    `);
});