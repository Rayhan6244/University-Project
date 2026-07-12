# move. ride app

## Run locally

1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Put your MongoDB connection string and a long random `JWT_SECRET` in `.env`.
5. Run `npm run dev`, then open `http://localhost:5000`.

## Connect MongoDB Atlas

1. Create a free project and cluster at [MongoDB Atlas](https://www.mongodb.com/atlas/database).
2. In **Database Access**, create a database user. Use a strong password and keep it private.
3. In **Network Access**, add your current IP address for development. `0.0.0.0/0` works for a short test only; do not keep it in production.
4. Click **Connect → Drivers**, copy the `mongodb+srv://...` connection string, then replace `<username>`, `<password>`, and the database name (`move_ride`).
5. Paste it into `.env` as `MONGODB_URI=...`. Never put this value in frontend code or commit `.env` to Git.

The app creates a `users` collection automatically after the first signup.

## API

- `POST /api/auth/signup` — `{ name, email, password, phone }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/health` — server health check
- `GET /api/rides` — authenticated rider history
- `POST /api/rides` — authenticated ride request
- `PATCH /api/rides/:id/cancel` — cancel an active ride

## App flow and real-time events

The landing page is shown first. A successful signup or login stores the JWT locally, then opens the main ride app. Socket.IO connects with that JWT, so unauthenticated browser sessions cannot use real-time events.

- client emits: `ride:request`
- server responds: `ride:status`

Always open the project through `http://localhost:5000`, not by double-clicking `index.html`; the API and Socket.IO server require Node.js to be running.
