/**
 * Code templates for patch generation
 */

export const TEMPLATES = {
  typescript: {
    auth: `// Initialize Gusto client with OAuth credentials
import { Gusto } from '@gusto/sdk';

const gusto = new Gusto({
  clientId: process.env.GUSTO_CLIENT_ID!,
  clientSecret: process.env.GUSTO_CLIENT_SECRET!,
  environment: 'sandbox', // Use 'production' for live
});

// OAuth flow
async function authenticate() {
  const authUrl = gusto.oauth.getAuthorizationUrl({
    redirectUri: 'http://localhost:3000/callback',
    scope: 'companies:read employees:write payrolls:write',
  });

  console.log('Visit this URL to authorize:', authUrl);

  // After user authorizes, exchange code for token
  const code = 'AUTHORIZATION_CODE_FROM_CALLBACK';
  const tokens = await gusto.oauth.getAccessToken({
    code,
    redirectUri: 'http://localhost:3000/callback',
  });

  return tokens.accessToken;
}`,

    company: `// Create a company in sandbox
async function createCompany(accessToken: string) {
  const gusto = new Gusto({ accessToken });

  const company = await gusto.companies.create({
    name: 'Acme Corp',
    trade_name: 'Acme',
    ein: '12-3456789',
    entity_type: 'LLC',
    addresses: [{
      street_1: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      country: 'USA',
    }],
  });

  console.log('Company created:', company.uuid);
  return company.uuid;
}`,

    employee: `// Create employee with compensation
async function createEmployee(accessToken: string, companyUuid: string) {
  const gusto = new Gusto({ accessToken });

  // Create employee
  const employee = await gusto.employees.create(companyUuid, {
    first_name: 'John',
    last_name: 'Doe',
    email: 'john.doe@example.com',
    date_of_birth: '1990-01-01',
    ssn: '123-45-6789',
  });

  console.log('Employee created:', employee.uuid);

  // Add compensation
  const compensation = await gusto.compensations.create(employee.uuid, {
    rate: '75000',
    payment_unit: 'Year',
    flsa_status: 'Exempt',
  });

  console.log('Compensation added:', compensation.uuid);
  return employee.uuid;
}`,

    payroll: `// Create pay schedule and run payroll
async function setupAndRunPayroll(accessToken: string, companyUuid: string) {
  const gusto = new Gusto({ accessToken });

  // Create pay schedule
  const paySchedule = await gusto.paySchedules.create(companyUuid, {
    frequency: 'Monthly',
    anchor_pay_date: '2024-01-31',
  });

  console.log('Pay schedule created:', paySchedule.uuid);

  // Get current pay period
  const payPeriods = await gusto.payPeriods.list(companyUuid);
  const currentPeriod = payPeriods[0];

  // Calculate payroll
  const payroll = await gusto.payrolls.create(companyUuid, {
    pay_period_id: currentPeriod.uuid,
  });

  // Submit payroll
  await gusto.payrolls.submit(payroll.uuid);

  console.log('Payroll submitted successfully:', payroll.uuid);
  return payroll.uuid;
}`,

    webhooks: `// Register and handle webhooks
import express from 'express';
import crypto from 'crypto';

const app = express();
app.use(express.json());

// Register webhook
async function registerWebhook(accessToken: string) {
  const gusto = new Gusto({ accessToken });

  const webhook = await gusto.webhooks.create({
    url: 'https://your-domain.com/webhooks/gusto',
    events: [
      'payroll_run.completed',
      'employee.updated',
      'company.updated',
    ],
  });

  console.log('Webhook registered:', webhook.uuid);
  return webhook;
}

// Verify webhook signature
function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payload);
  const expectedSignature = hmac.digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// Webhook handler
app.post('/webhooks/gusto', (req, res) => {
  const signature = req.headers['x-gusto-signature'] as string;
  const payload = JSON.stringify(req.body);

  // Verify signature
  if (!verifyWebhookSignature(payload, signature, process.env.GUSTO_WEBHOOK_SECRET!)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.body;

  console.log('Received webhook event:', event.event_type);

  switch (event.event_type) {
    case 'payroll_run.completed':
      console.log('Payroll completed:', event.resource.uuid);
      // Handle payroll completion
      break;

    case 'employee.updated':
      console.log('Employee updated:', event.resource.uuid);
      // Handle employee update
      break;

    case 'company.updated':
      console.log('Company updated:', event.resource.uuid);
      // Handle company update
      break;
  }

  res.status(200).json({ received: true });
});

app.listen(3000, () => {
  console.log('Webhook handler listening on port 3000');
});`,
  },

  envTemplate: `# Gusto API Credentials (Sandbox)
GUSTO_CLIENT_ID=your_client_id_here
GUSTO_CLIENT_SECRET=your_client_secret_here
GUSTO_WEBHOOK_SECRET=your_webhook_secret_here

# Optional: Access token for testing
# GUSTO_ACCESS_TOKEN=your_access_token_here`,
};
