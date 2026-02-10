import express, { Request, Response } from 'express';
import { google } from 'googleapis';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Initialize OAuth2 client
const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
);

/**
 * GET /auth/login
 * Starts the OAuth flow, preserving the local CLI port in the state param.
 */
app.get('/auth/login', (req: Request, res: Response) => {
    const cliPort = req.query.port as string;
    console.log('CLI Port:', cliPort);

    if (!cliPort) {
        return res.status(400).json({ error: 'Missing port query parameter' });
    }

    const scopes = ['https://www.googleapis.com/auth/drive.file'];

    // Generate the auth URL
    const url = oauth2Client.generateAuthUrl({
        access_type: 'offline', // Important for refresh_token
        scope: scopes,
        state: cliPort,         // Store port to remember where to redirect back
        prompt: 'consent'       // Ensure we get a refresh token every time for this flow
    });

    res.redirect(url);
});

/**
 * GET /auth/google/callback
 * Google redirects here after user approval.
 */
app.get('/auth/google/callback', async (req: Request, res: Response) => {
    const { code, state: cliPort } = req.query;

    if (!code || !cliPort) {
        const errorUrl = `http://localhost:${cliPort || 4500}/callback?error=authentication_failed`;
        return res.redirect(errorUrl);
    }

    try {
        // Exchange code for tokens
        const { tokens } = await oauth2Client.getToken(code as string);

        // Redirect back to CLI with tokens
        const redirectUrl = new URL(`http://localhost:${cliPort}/callback`);
        redirectUrl.searchParams.append('access_token', tokens.access_token || '');
        redirectUrl.searchParams.append('refresh_token', tokens.refresh_token || '');
        redirectUrl.searchParams.append('expiry_date', tokens.expiry_date?.toString() || '');

        res.redirect(redirectUrl.toString());
    } catch (error) {
        console.error('OAuth Error:', error);
        res.redirect(`http://localhost:${cliPort}/callback?error=token_exchange_failed`);
    }
});

app.get('/health', (req: Request, res: Response) => {
    res.status(200).send('OK');
});

// Start server
app.listen(PORT, () => {
    console.log(`Authentication Server running at http://localhost:${PORT}`);
});
