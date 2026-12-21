require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Post = require('./models/Post');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/posts', async (req, res, next) => {
  try {
    const filter = req.query.search ? { $text: { $search: req.query.search } } : {};
    const posts = await Post.find(filter).sort({ likes: -1, createdAt: -1 });
    res.json(posts);
  } catch (error) { next(error); }
});

app.post('/api/posts', async (req, res, next) => {
  try {
    const post = await Post.create({ title: req.body.title, content: req.body.content, author: req.body.author });
    res.status(201).json(post);
  } catch (error) { next(error); }
});

app.post('/api/posts/:postId/comments', async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    post.comments.push({ user: req.body.user, text: req.body.text });
    await post.save();
    res.status(201).json(post);
  } catch (error) { next(error); }
});

app.post('/api/posts/:postId/like', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.postId, { $inc: { likes: 1 } }, { new: true, runValidators: true });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json(post);
  } catch (error) { next(error); }
});

app.delete('/api/posts/:postId/comments/:commentId', async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    comment.deleteOne();
    await post.save();
    res.json(post);
  } catch (error) { next(error); }
});

app.use('/api', (error, req, res, next) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ message: error.message });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const port = process.env.PORT || 3000;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/set6_blog')
  .then(() => app.listen(port, () => console.log(`Blog running at http://localhost:${port}`)))
  .catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });
