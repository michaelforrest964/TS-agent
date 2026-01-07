import { Gusto } from '@gusto/sdk';

/**
 * Authentication configured
 * Next: Create a company in sandbox
 */

const gusto = new Gusto({
  clientId: process.env.GUSTO_CLIENT_ID!,
  clientSecret: process.env.GUSTO_CLIENT_SECRET!,
  environment: 'sandbox',
});

async function authenticate() {
  // OAuth flow
  const authUrl = gusto.oauth.getAuthorizationUrl({
    redirectUri: 'http://localhost:3000/callback',
    scope: 'companies:read employees:write payrolls:write',
  });

  console.log('Visit this URL to authorize:', authUrl);

  // After authorization, exchange code for token
  // const tokens = await gusto.oauth.getAccessToken({ code, redirectUri });
}

authenticate();
