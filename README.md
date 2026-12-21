# Reddit Clone — Web Development Fall 26

Minimal Reddit clone built with the **MERN** stack (MongoDB, Express, React + Vite, Node.js).

**Live demo:** https://reddit-clone-production-85efcc21.up.railway.app

## Features

- [x] Account creation & login (JWT)
- [x] View / edit profile (avatar and banner upload)
- [x] Create community · Join / leave community · Public, restricted and private communities with join requests
- [x] Create post in a community (text, image, link, or image with a link) · View community posts · Home and Popular feeds
- [x] Upvote / downvote posts and comments (one vote per user, inside a MongoDB transaction)
- [x] Comments + nested replies
- [x] Search communities & users
- [x] Sort (New / Top) + pagination (infinite scroll)
- [x] Edit / delete own posts & comments
- [x] Moderation: moderators remove posts/comments · the owner manages moderators and can transfer ownership
- [x] **AI:** summarize a post (Gemini)
- [x] **Bonus:** real-time chat (Socket.IO) with unread counts and read receipts
- [x] **Bonus:** Marketplace with AI search
- [x] **Bonus:** deployment (Docker image on Railway)

## Screenshots

| Sign up                                  | Log in                                |
| ---------------------------------------- | ------------------------------------- |
| ![Sign up](docs/screenshots/sign-up.png) | ![Log in](docs/screenshots/login.png) |

| Home feed                               | Community                                    |
| --------------------------------------- | -------------------------------------------- |
| ![Home feed](docs/screenshots/home.png) | ![Community](docs/screenshots/community.png) |

| Create post                                      | Post with nested comments          |
| ------------------------------------------------ | ---------------------------------- |
| ![Create post](docs/screenshots/create-post.png) | ![Post](docs/screenshots/post.png) |

| AI summary                                     | Search                                 |
| ---------------------------------------------- | -------------------------------------- |
| ![AI summary](docs/screenshots/ai-summary.png) | ![Search](docs/screenshots/search.png) |

| Profile                                  | Real-time chat                     |
| ---------------------------------------- | ---------------------------------- |
| ![Profile](docs/screenshots/profile.png) | ![Chat](docs/screenshots/chat.png) |

| Marketplace                                      | Not found (404)                              |
| ------------------------------------------------ | -------------------------------------------- |
| ![Marketplace](docs/screenshots/marketplace.png) | ![Not found](docs/screenshots/not-found.png) |

## Tech stack

| Part     | Technologies                                                          |
| -------- | --------------------------------------------------------------------- |
| Frontend | React 19, Vite, React Router, TanStack Query, Axios, Socket.IO client |
| Backend  | Node.js, Express 5, Mongoose, Zod, JWT, Socket.IO, Cloudinary, Gemini |
| Database | MongoDB (Atlas, replica set for transactions)                         |
| Docs     | Swagger (OpenAPI)                                                     |

## Project structure

```
client/   React (Vite) frontend
server/   Express REST API + Socket.IO
docs/     DB schema diagram, API docs, user stories, contributions
```

## Getting started

```bash
git clone https://github.com/mohamed-hussein21/reddit-clone.git && cd reddit-clone
npm run install:all
cp server/.env.example server/.env   # fill in the values
cp client/.env.example client/.env
npm run dev                          # server :5000  · client :5173
```

- `MONGO_URI` must point to a replica set (MongoDB Atlas works), because voting, joining and ownership transfer use transactions.
- Optional sample data: `npm run seed --prefix server`
- Tests: `npm test --prefix server`

## Docker & deployment

One Docker image runs everything: it builds the React app, and the Express server serves it next to the API and Socket.IO (same domain, so no CORS setup).

```bash
docker compose up --build            # http://localhost:5000 (uses server/.env)
```

The live version runs on [Railway](https://reddit-clone-production-85efcc21.up.railway.app) from the `Dockerfile` and redeploys on every push to `main`. Railway needs the variables from `server/.env.example` with `NODE_ENV=production`, plus `CLIENT_URL` (the site URL) and `VITE_API_URL` (the site URL + `/api`, used at build time).

## Documentation

- API: Swagger UI at http://localhost:5000/api-docs (live: https://reddit-clone-production-85efcc21.up.railway.app/api-docs) · full endpoint list in [docs/api/README.md](docs/api/README.md)
- Database: [schema diagram and design notes](docs/database/README.md)
- [User stories](docs/user-stories.md)

## Team & contributions

See [docs/CONTRIBUTIONS.md](docs/CONTRIBUTIONS.md).

## Git workflow

See [CONTRIBUTING.md](CONTRIBUTING.md).
