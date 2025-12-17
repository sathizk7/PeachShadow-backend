# Auth Service (minimal)

This is a small standalone authentication service extracted from the main backend. It exposes login and refresh token endpoints and uses MongoDB for user storage.

Run locally:

```bash
cd Peachshadow/backend
npm install
cp .env.example .env
# edit .env as needed
npm run dev
```

Endpoints
- `POST /v1/auth/login` — body `{ email, password }`
- `POST /v1/auth/refresh` — body `{ refreshToken }`

Files of interest
- `api/index.js` — express app + route mounting
- `config/auth.js` — JWT helpers
- `controller/authController.js` — login & refresh logic
- `models/Admin.js`, `models/Customer.js` — minimal Mongoose schemas
