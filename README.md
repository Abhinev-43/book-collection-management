# Bookstack — Book Collection Manager

A full-stack personal library application built with React, TypeScript, Redux Toolkit Query, Express, MongoDB and Mongoose. It supports book CRUD operations, reading status, search and filters.

## Features

- Dashboard statistics for total, read, unread and genre counts.
- Add, view, edit and delete books.
- Search by title, author or genre.
- Filter by genre and reading status.
- Change a book's reading status from its card or details.
- Upload book-cover images from a device with preview, file validation and Cloudinary hosting; pasting an image URL is also supported.
- Responsive layout with form validation and API loading/error/empty states.
- RTK Query caching and tag-based cache invalidation.

## Technology

**Client:** React 18, TypeScript, Vite, Redux Toolkit, RTK Query, custom CSS and Lucide icons.

**Server:** Node.js, Express, Mongoose, MongoDB Atlas, dotenv, CORS, Multer and Cloudinary image hosting.

## Project structure

```text
book-collection-project/
├── client/
│   ├── src/
│   │   ├── app/store.ts
│   │   ├── components/
│   │   │   ├── BookCard.tsx
│   │   │   ├── BookDetails.tsx
│   │   │   └── BookForm.tsx
│   │   ├── features/books/booksApi.ts
│   │   ├── types/book.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.js
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── bookController.js
│   │   │   └── uploadController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── uploadImage.js
│   │   ├── models/Book.js
│   │   ├── routes/
│   │   │   ├── books.js
│   │   │   └── uploads.js
│   │   └── server.js
│   └── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 18 or newer (Node.js 20 LTS recommended).
- npm.
- A MongoDB Atlas account and an accessible database cluster.
- Git (optional, for version control).

## 1. MongoDB Atlas setup

1. Sign in at [MongoDB Atlas](https://cloud.mongodb.com/).
2. Open your existing cluster (you do not need another cluster).
3. In Data Explorer, open **Browse Collections**.
4. Create a database named `book_collection` and a collection named `books`.
   - MongoDB can also create the database and collection automatically on the first insert. Creating them in Atlas first is useful for confirming the setup.
5. In **Database Access**, create a database user and keep its username and password private.
6. In **Network Access**, allow your development IP address. Avoid leaving `0.0.0.0/0` enabled for a production database.
7. Select **Connect → Drivers**, choose Node.js, and copy the connection string.
8. Replace the username, password and cluster host in the server environment variable. URL-encode special characters in the password.

## 2. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and set real values:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/book_collection?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
CLOUDINARY_URL=cloudinary://YOUR_API_KEY:YOUR_API_SECRET@YOUR_CLOUD_NAME
```

Do not commit `.env`. Start the API:

```bash
npm run dev
```

The server connects to MongoDB before it starts listening. Check `http://localhost:5000/api/health`.

### Configure Cloudinary book-cover uploads

1. Create a free account at [Cloudinary](https://cloudinary.com/).
2. Open the Cloudinary Dashboard and copy the Cloud Name, API Key and API Secret.
3. Add them to `server/.env` as `CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME`.
4. Install the updated backend dependencies with `npm install`.
5. The app accepts JPG, PNG and WEBP images up to 5 MB. The API uploads the selected image to Cloudinary and saves the returned secure URL in the book document.

Never expose the Cloudinary API Secret in frontend environment variables or commit it to Git.

## 3. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

## API documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint              | Description                                     |
| ------ | --------------------- | ----------------------------------------------- |
| GET    | `/books`              | List books                                      |
| GET    | `/books/:id`          | Get one book                                    |
| POST   | `/books`              | Create a book                                   |
| PUT    | `/books/:id`          | Update a book                                   |
| DELETE | `/books/:id`          | Delete a book                                   |
| POST   | `/uploads/book-cover` | Upload a cover image (multipart field: `image`) |
| GET    | `/health`             | API health check                                |

### List query parameters

- `search`: case-insensitive match against title, author or genre.
- `genre`: exact genre filter.
- `status`: `read` or `unread`.

Example:

```http
GET /api/books?search=clean&status=unread
```

### Create/update request body

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "genre": "Technology",
  "publicationYear": 2008,
  "coverImage": "https://example.com/clean-code.jpg",
  "status": "unread"
}
```

Successful creation returns `201`; successful reads and updates return `200`; successful deletion returns `200`. Invalid input/IDs return `400`, missing books return `404`, and unexpected server errors return `500`.

## How RTK Query is used

`booksApi.ts` contains all API endpoints. `getBooks` provides a list tag and individual book tags. Mutations invalidate the affected tags, so RTK Query refetches active queries after create, update or delete. Components use generated hooks and do not keep a second copy of server data in local state.

The dashboard requests the full collection separately for accurate statistics while the visible list query applies current filters.

## Production notes

- Set `MONGO_URI`, `CLIENT_URL` and `PORT` in the hosting provider's environment configuration.
- Deploy the Express server to a Node.js host and configure Atlas Network Access for that host.
- Build the client with `npm run build` from `client`; deploy the generated `client/dist` directory to a static hosting provider.
- Set `VITE_API_URL` to the deployed API base URL before building the client.
- Update the server's `CLIENT_URL` to the deployed frontend origin.
- Use HTTPS, a restricted database user, secure secrets and an appropriate Atlas network policy.
- For a larger production deployment, add authentication/authorization, pagination, rate limiting, request logging, automated tests and image upload/storage.

## Git

From the project root:

```bash
git init
git add .
git commit -m "Build book collection manager"
```

Create a GitHub repository and add its remote URL:

```bash
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git branch -M main
git push -u origin main
```

The root `.gitignore` excludes environment files, dependencies and build output.

### Cloudinary image upload configuration

The backend accepts either a single `CLOUDINARY_URL` variable or the three separate variables `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Use only one configuration method. The URL format is `cloudinary://API_KEY:API_SECRET@CLOUD_NAME` (do not include angle brackets). Keep these credentials in `server/.env`; never expose them in frontend code or commit `.env` to Git. If a credential has special URL characters, URL-encode the API key or secret before placing it in `CLOUDINARY_URL`.
