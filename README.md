# Commonplace — Set 6 Blog

A small community journal built for the FSD practical: Express and Mongoose power the API, and the browser frontend lets readers publish posts, search, like posts, and add or remove embedded comments.

## Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

```bash
npm install
```

Copy `.env.example` to `.env` and set `MONGODB_URI` if your MongoDB URI differs from the local default. Then run:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). For development with automatic restarts, use `npm run dev`.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/posts` | Create a post with title, content, and author |
| `GET` | `/api/posts` | List posts sorted by likes (descending); optionally use `?search=term` |
| `POST` | `/api/posts/:postId/comments` | Add an embedded comment (`user`, `text`) |
| `POST` | `/api/posts/:postId/like` | Increment a post's likes |
| `DELETE` | `/api/posts/:postId/comments/:commentId` | Delete an embedded comment |

Comments are subdocuments on each post and include a user, text, and date. Search uses a MongoDB text index over post title, content, and author. The frontend shows all posts in most-liked order and searches as you type.
