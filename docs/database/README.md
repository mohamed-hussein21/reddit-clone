# Database Design

## Database Schema Diagram

- **Source:** `schema.dbml`, created using [dbdiagram.io](https://dbdiagram.io/).
- **Export:** `Database.png`, available in the `docs/screenshots/` directory.
- The diagram represents all 10 MongoDB collections, their fields, indexes, and relationships.

![Database schema diagram](../screenshots/Database.png)

## Design Decisions

### 1. Votes

- Votes are stored in a separate collection.
- A unique compound index on `(user, target)` ensures that a user can have only one active vote per post or comment.
- Each vote contains a `targetType` field (`Post` or `Comment`) to identify the type of content being voted on.
- Vote changes use an atomic `findOneAndUpdate` operation and update the target's score using `$inc` inside a MongoDB transaction.
- This approach helps maintain accurate scores when multiple voting requests happen simultaneously.

### 2. Memberships & Private Join Requests

- Community memberships are stored in a separate `memberships` collection rather than as an array inside the `Community` document.
- A unique compound index on `(user, community)` prevents duplicate memberships, and `(community, role)` speeds up moderator lookups.
- Private community requests are stored in `joinrequests` with a partial unique index on `(user, community)` where `status = 'pending'`, preventing duplicate pending requests while still allowing a previously rejected user to re-apply later.

### 3. Nested Comments

- Comments use a `parent` reference to identify their parent comment.
- The `depth` field represents the nesting level.
- Top-level comments have `parent = null`.
- Comment trees are built in $O(n)$ from a flat list of comments sorted by `(post, parent, createdAt)`.

### 4. Soft Deletion

- Posts and comments use `isDeleted` and `isRemoved` flags instead of immediately deleting documents.
- `isDeleted` indicates deletion by the content author.
- `isRemoved` indicates removal by a moderator.
- This allows the application to preserve discussion structure, including replies under deleted comments, which can be displayed as `[deleted]` or `[removed]`.

### 5. Direct Messaging Deduplication

- `conversations` stores a deterministic `participantsKey` (`"idA_idB"` with sorted user IDs) protected by a `unique` index so two users can never create duplicate 1-on-1 conversations under concurrent requests.

### 6. Cloudinary Asset Cleanup & Marketplace

- Media-bearing collections (`users`, `communities`, `posts`, `products`) store both the public delivery URL and the Cloudinary `PublicId` so old cloud assets can be cleanly deleted when replaced.
- `products` models Marketplace listings linked to `users` via `seller`.
