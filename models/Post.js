const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: { type: String, required: true, trim: true, maxlength: 60 },
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  date: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  content: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true, maxlength: 60 },
  likes: { type: Number, default: 0, min: 0 },
  comments: { type: [commentSchema], default: [] }
}, { timestamps: true });
postSchema.index({ title: 'text', content: 'text', author: 'text' });

module.exports = mongoose.model('Post', postSchema);
