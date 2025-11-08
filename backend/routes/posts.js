const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

const auth = require('../middlewares/auth');
const Post = require('../models/Post');

const cloudinary = require('cloudinary').v2;
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

// multer config - memory storage so we can upload to Cloudinary when configured
const storage = multer.memoryStorage();
const upload = multer({ storage });

/**
 * Create post (text and/or image)
 * If Cloudinary env vars are present, upload to Cloudinary and store secure_url.
 * Otherwise, save file to local /uploads folder and serve from /uploads.
 */
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { text } = req.body;
    if (!text && !req.file) return res.status(400).json({ message: 'Post must have text or image' });
    const user = req.user;
    let imageUrl;

    if (req.file && process.env.CLOUDINARY_CLOUD_NAME) {
      // upload buffer to cloudinary
      const streamUpload = (buffer) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream({ folder: '3w_social' }, (error, result) => {
            if (result) resolve(result);
            else reject(error);
          });
          stream.end(buffer);
        });
      };
      const result = await streamUpload(req.file.buffer);
      imageUrl = result.secure_url;
    } else if (req.file) {
      // fallback: write to local uploads/ (filename unique)
      const filename = Date.now() + '-' + Math.round(Math.random()*1e9) + path.extname(req.file.originalname);
      const outPath = path.join(__dirname, '..', 'uploads', filename);
      const fs = require('fs');
      fs.writeFileSync(outPath, req.file.buffer);
      imageUrl = `/uploads/${filename}`;
    }

    const post = new Post({
      author: user.id,
      authorName: user.name,
      text,
      imageUrl
    });
    await post.save();
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * Get all posts (public feed) - newest first
 * Supports optional pagination: ?page=1&limit=10
 */
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '50', 10);
    const skip = (page - 1) * limit;

    const posts = await Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * Toggle like (add if not present else remove)
 */
router.post('/:id/like', auth, async (req, res) => {
  try {
    const postId = req.params.id;
    const user = req.user;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const existingIndex = post.likes.findIndex(l => l.userId.toString() === user.id);
    if (existingIndex !== -1) {
      post.likes.splice(existingIndex, 1);
    } else {
      post.likes.push({ userId: user.id, username: user.name });
    }

    await post.save();
    res.json({ likes: post.likes, likesCount: post.likes.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * Add comment
 */
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ userId: req.user.id, username: req.user.name, text });
    await post.save();
    res.json({ comments: post.comments, commentsCount: post.comments.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
