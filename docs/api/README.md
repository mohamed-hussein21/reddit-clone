# API documentation

- **Swagger UI:** `http://localhost:5000/api-docs` (generated from `server/src/docs/*.yaml`, 43 endpoints)
- **Base URL:** `http://localhost:5000/api`
- **Auth:** send the JWT as `Authorization: Bearer <token>`. Endpoints marked **(login)** need it.
- **Real-time:** Socket.IO on `http://localhost:5000`, connect with `{ auth: { token } }`

## Auth — `/api/auth`

| Method | Path              | Description           |
| ------ | ----------------- | --------------------- |
| POST   | `/register`       | Create an account     |
| POST   | `/login`          | Log in, returns a JWT |
| POST   | `/logout`         | Log out               |
| GET    | `/me` **(login)** | The logged-in user    |

## Users — `/api/users`

| Method | Path                          | Description                                      |
| ------ | ----------------------------- | ------------------------------------------------ |
| GET    | `/:username`                  | Public profile                                   |
| PATCH  | `/me` **(login)**             | Edit my profile                                  |
| POST   | `/me/avatar` **(login)**      | Upload my avatar (Cloudinary)                    |
| POST   | `/me/banner` **(login)**      | Upload my banner (Cloudinary)                    |
| GET    | `/me/communities` **(login)** | Communities I joined                             |
| GET    | `/:username/posts`            | A user's posts (private communities excluded)    |
| GET    | `/:username/comments`         | A user's comments (private communities excluded) |

## Communities — `/api/communities`

| Method | Path                                   | Description                                         |
| ------ | -------------------------------------- | --------------------------------------------------- |
| POST   | `/` **(login)**                        | Create a community (icon and banner upload)         |
| GET    | `/:name`                               | Community details and my membership status          |
| POST   | `/:name/join` **(login)**              | Join (sends a join request for private communities) |
| POST   | `/:name/leave` **(login)**             | Leave                                               |
| GET    | `/:name/posts`                         | Community feed (sort and pagination)                |
| GET    | `/:id/requests` **(login)**            | Pending join requests (moderators)                  |
| PATCH  | `/:id/requests/:requestId` **(login)** | Approve or reject a join request (moderators)       |

## Moderation — `/api/communities`

| Method | Path                                       | Description                                  |
| ------ | ------------------------------------------ | -------------------------------------------- |
| GET    | `/:id/moderators`                          | Moderators of a community                    |
| POST   | `/:id/moderators` **(login)**              | Add a moderator (owner)                      |
| DELETE | `/:id/moderators/:userId` **(login)**      | Remove a moderator (owner)                   |
| PATCH  | `/:id/owner` **(login)**                   | Transfer ownership (owner, in a transaction) |
| GET    | `/:id/members/search?q=` **(login)**       | Search members to promote (owner)            |
| DELETE | `/:id/mod/posts/:postId` **(login)**       | Remove a post (moderators)                   |
| DELETE | `/:id/mod/comments/:commentId` **(login)** | Remove a comment (moderators)                |

## Posts — `/api/posts`

| Method | Path                       | Description                                         |
| ------ | -------------------------- | --------------------------------------------------- |
| POST   | `/` **(login)**            | Create a post (text, image, link, image_link)       |
| GET    | `/feed` **(login)**        | Home feed from my communities (sort and pagination) |
| GET    | `/popular`                 | Popular feed (sort and pagination)                  |
| GET    | `/:id`                     | One post                                            |
| PATCH  | `/:id` **(login)**         | Edit my post                                        |
| DELETE | `/:id` **(login)**         | Delete my post (soft delete)                        |
| POST   | `/:id/vote` **(login)**    | Upvote, downvote or remove my vote                  |
| GET    | `/:id/vote` **(login)**    | My vote on a post                                   |
| POST   | `/:id/summary` **(login)** | AI summary of a post (Gemini, cached)               |

## Comments — `/api/comments`

| Method | Path                    | Description                                   |
| ------ | ----------------------- | --------------------------------------------- |
| GET    | `/post/:postId`         | All comments of a post as a nested tree       |
| POST   | `/` **(login)**         | Create a comment, or a reply with `parentId`  |
| PATCH  | `/:id` **(login)**      | Edit my comment                               |
| DELETE | `/:id` **(login)**      | Delete my comment (soft delete, replies stay) |
| POST   | `/:id/vote` **(login)** | Vote on a comment                             |
| GET    | `/:id/vote` **(login)** | My vote on a comment                          |

## Search — `/api/search`

| Method | Path   | Description                  |
| ------ | ------ | ---------------------------- |
| GET    | `/?q=` | Search communities and users |

## Chat — `/api/chat`

| Method | Path                                      | Description                                             |
| ------ | ----------------------------------------- | ------------------------------------------------------- |
| GET    | `/conversations` **(login)**              | My conversations with the last message and unread count |
| POST   | `/conversations` **(login)**              | Open (or create) the conversation with a user           |
| GET    | `/conversations/:id/messages` **(login)** | Messages, 30 per page (`?before=` for older ones)       |
| POST   | `/conversations/:id/messages` **(login)** | Send a message                                          |
| POST   | `/conversations/:id/read` **(login)**     | Mark the conversation as read                           |
| GET    | `/unread-count` **(login)**               | Total unread messages                                   |

**Socket.IO events (server → client):** `message:new` (a new message), `conversation:read` (someone read a conversation).

## Marketplace — `/api/products`

| Method | Path                     | Description                                         |
| ------ | ------------------------ | --------------------------------------------------- |
| GET    | `/`                      | Products (search, filters, pagination)              |
| POST   | `/` **(login)**          | Create a product (image upload)                     |
| GET    | `/mine` **(login)**      | My products                                         |
| GET    | `/:id`                   | One product                                         |
| PATCH  | `/:id` **(login)**       | Edit my product                                     |
| DELETE | `/:id` **(login)**       | Delete my product                                   |
| POST   | `/ai-search` **(login)** | Turn a request in plain words into filters (Gemini) |
