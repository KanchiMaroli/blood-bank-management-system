# Blood Bank Management — React frontend

## Run locally

1. Start the Flask backend first (see backend instructions).
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env` (or leave the local default in `src/api.js`).
4. Run `npm run dev`.
5. Open `http://localhost:5173`.

The frontend calls the Flask API at `http://127.0.0.1:5000` by default. To use a deployed API, set `VITE_API_BASE_URL` in `.env` to its base URL, without a trailing slash.

Do not put database credentials in this frontend folder.
