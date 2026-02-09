# Drive Env Manager - Authentication Server

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue)](https://www.typescriptlang.org/)

A secure, stateless OAuth 2.0 bridge for the `drive-env-manager` CLI. This server handles the Google OAuth handshake to keep client secrets secure and out of the public CLI tool.

## 🚀 Overview

The **Authentication Server** acts as a middleman between Google's OAuth servers and the user's local CLI. It ensures that sensitive credentials (`GOOGLE_CLIENT_SECRET`) never leave the server-side environment.

### Flow:

1. **CLI** redirects user to `SERVER/auth/login?port=LOCAL_PORT`.
2. **Server** generates Google Auth URL and redirects user.
3. **User** approves access on Google.
4. **Google** redirects to `SERVER/auth/google/callback`.
5. **Server** exchanges code for tokens and redirects back to `http://localhost:LOCAL_PORT/callback?access_token=...`.

## 🛠 Tech Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript (Strict Mode)
- **Framework**: Express.js
- **Security**: Helmet, CORS, Dotenv
- **OAuth**: `googleapis`

## ⚙️ Configuration

1. **Clone and Install**:

   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file based on `.env.example`:

   ```bash
   PORT=8080
   GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret
   GOOGLE_REDIRECT_URI=https://your-app.onrender.com/auth/google/callback
   ```

3. **Google Cloud Console**:
   - Create an OAuth 2.0 Client ID (Web Application).
   - Add your server's callback URL to **Authorized redirect URIs**.

## 🏃 Scripts

| Command         | Description                                 |
| :-------------- | :------------------------------------------ |
| `npm run dev`   | Start development server with `ts-node-dev` |
| `npm run build` | Compile TypeScript to JavaScript (`dist/`)  |
| `npm start`     | Run the compiled production server          |
| `npm run lint`  | Run ESLint check                            |

## 📡 API Endpoints

### `GET /auth/login`

Initializes the OAuth flow.

- **Query Params**: `port` (Required - Local port where CLI is listening).
- **Redirects**: To Google's OAuth consent screen.

### `GET /auth/google/callback`

Handles the redirect from Google.

- **Query Params**: `code`, `state`.
- **Redirects**: To `http://localhost:{port}/callback` with tokens or error.

### `GET /health`

Simple health check for deployment monitoring.

## 🔒 Security

- **Stateless**: No sessions or cookies; perfectly suited for horizontal scaling.
- **Security Headers**: Powered by `helmet`.
- **CORS**: Configured to allow cross-origin requests.
- **Secret Management**: Google secrets are only stored in server environment variables.

## 📦 Deployment

This server is ready for one-click deployment on platforms like:

- **Render** (Recommended)
- **Vercel**
- **Railway**
- **Heroku**

Ensure you set the `.env` variables in your cloud provider's dashboard.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
