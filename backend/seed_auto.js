const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Workflow = require('./models/Workflow');
const Step = require('./models/Step');
const Rule = require('./models/Rule');

async function seedAuto() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/halleyx_workflow_engine');

  console.log('--- Generating Fully Automated Workflow ---');

  // 1. Create Workflow
  const wf = new Workflow({
    name: 'Fully Automated Executive Routing',
    description: 'A hands-free workflow that zips through Manager, HR, and CEO approvals instantly.',
    status: 'Active',
    input_schema: [
      { name: 'document_title', type: 'string', required: true }
    ]
  });
  await wf.save();
  console.log('Created Workflow:', wf.name);

  // 2. Create Automated Steps
  const step1 = new Step({
    workflow_id: wf._id,
    name: 'Manager Review',
    type: 'automated',
    order: 1,
    description: 'Automated policy scan by the manager system.'
  });
  await step1.save();

  const step2 = new Step({
    workflow_id: wf._id,
    name: 'HR Processing',
    type: 'automated',
    order: 2,
    description: 'HR compliance auto-verification.'
  });
  await step2.save();

  const step3 = new Step({
    workflow_id: wf._id,
    name: 'CEO Final Sign-off',
    type: 'automated',
    order: 3,
    description: 'Executive auto-stamping of the document.'
  });
  await step3.save();
  console.log('Created Steps: Manager -> HR -> CEO');

  // 3. Create Routing Rules
  // Manager -> HR
  const rule1 = new Rule({
    step_id: step1._id,
    condition: 'DEFAULT',
    next_step_id: step2._id,
    priority: 1
  });
  await rule1.save();

  // HR -> CEO
  const rule2 = new Rule({
    step_id: step2._id,
    condition: 'DEFAULT',
    next_step_id: step3._id,
    priority: 1
  });
  await rule2.save();

  // CEO has no rules -> End of workflow.

  console.log('Created Rules. Execution is fully automated.');
  console.log('\n--- Done ---');
  process.exit(0);
}

seedAuto().catch(err => {
  console.error(err);
  process.exit(1);
});
