const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Workflow = require('./models/Workflow');
const Step = require('./models/Step');
const Rule = require('./models/Rule');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/halleyx_workflow_engine');
  
  // Clear existing for a clean state
  await Workflow.deleteMany({});
  await Step.deleteMany({});
  await Rule.deleteMany({});

  console.log('--- Database Cleared ---');

  // 1. Create Workflow
  const wf = new Workflow({
    name: 'Expense Approval Process',
    description: 'A sample workflow to approve employee expenses based on amount.',
    input_schema: [
      { name: 'employee_name', type: 'string', required: true },
      { name: 'amount', type: 'number', required: true },
      { name: 'department', type: 'string', required: true }
    ]
  });
  await wf.save();
  console.log('Created Workflow:', wf.name);

  // 2. Create Steps
  const step1 = new Step({
    workflow_id: wf._id,
    name: 'Check Expense Policy',
    type: 'automated',
    order: 1,
    description: 'System automatically verifies policy rules.'
  });
  await step1.save();

  const step2AutoApprove = new Step({
    workflow_id: wf._id,
    name: 'Auto-Approve Expense',
    type: 'notification',
    order: 2,
    description: 'Automatically approved because amount is low.'
  });
  await step2AutoApprove.save();

  const step3ManualApprove = new Step({
    workflow_id: wf._id,
    name: 'Manager Approval Required',
    type: 'approval',
    order: 3,
    description: 'Manager must review high expenses.'
  });
  await step3ManualApprove.save();

  console.log('Created Steps');

  // 3. Create Rules for Step 1
  // We use the input schema variables which are available in context under 'input_VariableName'
  // Actually, in the execution engine I prefixed inputs context as `input_amount`.
  // Wait, execution Engine does: `execution.context = { input: inputData }`
  // And `flatContext` does: `flatContext['input_amount'] = inputData.amount`
  
  const rule1 = new Rule({
    step_id: step1._id,
    condition: 'input_amount <= 100',
    next_step_id: step2AutoApprove._id,
    priority: 1
  });
  await rule1.save();

  const rule2 = new Rule({
    step_id: step1._id,
    condition: 'input_amount > 100',
    next_step_id: step3ManualApprove._id,
    priority: 2
  });
  await rule2.save();

  // Step 2 & 3 have no rules, so they hit DEFAULT and End Workflow automatically.
  console.log('Created Rules');

  console.log('\n--- Seeding Complete ---');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
