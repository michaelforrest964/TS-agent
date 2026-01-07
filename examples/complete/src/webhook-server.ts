import express from 'express';
import crypto from 'crypto';

const app = express();
app.use(express.json());

/**
 * Webhook handler for Gusto events
 */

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

app.post('/webhooks/gusto', (req, res) => {
  const signature = req.headers['x-gusto-signature'] as string;
  const payload = JSON.stringify(req.body);

  // Verify signature
  const secret = process.env.GUSTO_WEBHOOK_SECRET!;
  if (!verifyWebhookSignature(payload, signature, secret)) {
    console.error('Invalid webhook signature');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.body;
  console.log('Received webhook:', event.event_type);

  // Handle different event types
  switch (event.event_type) {
    case 'payroll_run.completed':
      handlePayrollCompleted(event);
      break;

    case 'employee.updated':
      handleEmployeeUpdated(event);
      break;

    case 'company.updated':
      handleCompanyUpdated(event);
      break;

    default:
      console.log('Unknown event type:', event.event_type);
  }

  res.status(200).json({ received: true });
});

function handlePayrollCompleted(event: any) {
  console.log('Payroll completed:', event.resource.uuid);
  // Add your business logic here
  // e.g., Update internal records, send notifications, etc.
}

function handleEmployeeUpdated(event: any) {
  console.log('Employee updated:', event.resource.uuid);
  // Add your business logic here
}

function handleCompanyUpdated(event: any) {
  console.log('Company updated:', event.resource.uuid);
  // Add your business logic here
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Webhook server listening on port ${PORT}`);
  console.log('Ready to receive Gusto webhook events');
});
