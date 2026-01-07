import { Gusto } from '@gusto/sdk';

/**
 * Complete Gusto integration example
 */

const gusto = new Gusto({
  accessToken: process.env.GUSTO_ACCESS_TOKEN!,
});

async function runCompleteFlow() {
  try {
    // 1. Create company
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
    const companyUuid = company.uuid;

    // 2. Create employee
    const employee = await gusto.employees.create(companyUuid, {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      date_of_birth: '1990-01-01',
      ssn: '123-45-6789',
    });

    console.log('Employee created:', employee.uuid);
    const employeeUuid = employee.uuid;

    // 3. Add compensation
    const compensation = await gusto.compensations.create(employeeUuid, {
      rate: '75000',
      payment_unit: 'Year',
      flsa_status: 'Exempt',
    });

    console.log('Compensation configured:', compensation.uuid);

    // 4. Create pay schedule
    const paySchedule = await gusto.paySchedules.create(companyUuid, {
      frequency: 'Monthly',
      anchor_pay_date: '2024-01-31',
    });

    console.log('Pay schedule created:', paySchedule.uuid);

    // 5. Run payroll
    const payPeriods = await gusto.payPeriods.list(companyUuid);
    const currentPeriod = payPeriods[0];

    const payroll = await gusto.payrolls.create(companyUuid, {
      pay_period_id: currentPeriod.uuid,
    });

    await gusto.payrolls.submit(payroll.uuid);

    console.log('Payroll run successfully:', payroll.uuid);

    // 6. Register webhook
    const webhook = await gusto.webhooks.create({
      url: 'https://your-domain.com/webhooks/gusto',
      events: [
        'payroll_run.completed',
        'employee.updated',
        'company.updated',
      ],
    });

    console.log('Webhook registered:', webhook.uuid);

    console.log('\n✅ Complete integration successful!');
  } catch (error) {
    console.error('Error:', error);
  }
}

runCompleteFlow();
