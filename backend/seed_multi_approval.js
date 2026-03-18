const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Workflow = require('./models/Workflow');
const Step = require('./models/Step');
const Rule = require('./models/Rule');

async function seedMultiApproval() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/halleyx_workflow_engine');

  console.log('--- Generating Multi-Level Approval Workflow ---');

  const wf = new Workflow({
    name: 'Corporate Budget Approval',
    description: 'Requires consecutive manual approvals from Manager, HR, and CEO.',
    status: 'Active',
    input_schema: [
      { name: 'project_name', type: 'string', required: true },
      { name: 'budget_amount', type: 'number', required: true }
    ]
  });
  await wf.save();
  console.log('Created Workflow:', wf.name);

  // We use standard human-readable names with spaces in the UI
  const step1 = new Step({
    workflow_id: wf._id,
    name: 'Manager Approval Required',
    type: 'approval',
    order: 1,
    description: 'Awaiting Manager review. Submit {"status":"approved"} to proceed.'
  });
  await step1.save();

  const step2 = new Step({
    workflow_id: wf._id,
    name: 'HR Approval Required',
    type: 'approval',
    order: 2,
    description: 'Awaiting HR validation. Submit {"status":"approved"} to proceed.'
  });
  await step2.save();

  const step3 = new Step({
    workflow_id: wf._id,
    name: 'CEO Approval Required',
    type: 'approval',
    order: 3,
    description: 'Final sign-off by CEO. Submit {"status":"approved"} to finish.'
  });
  await step3.save();
  console.log('Created Approval Steps');

  // Rules for Manager Approval Required (Space-replaced string used in expr-eval engine automatically)
  await (new Rule({
    step_id: step1._id,
    condition: "Manager_Approval_Required_status == 'approved'",
    next_step_id: step2._id,
    priority: 1
  })).save();
  
  await (new Rule({
    step_id: step1._id,
    condition: "DEFAULT",
    next_step_id: null,
    priority: 2
  })).save();

  // Rules for HR Approval Required
  await (new Rule({
    step_id: step2._id,
    condition: "HR_Approval_Required_status == 'approved'",
    next_step_id: step3._id,
    priority: 1
  })).save();
  
  await (new Rule({
    step_id: step2._id,
    condition: "DEFAULT",
    next_step_id: null,
    priority: 2
  })).save();

  // CEO_Approval has no rules; implicitly ends workflow.

  console.log('Created Evaluation Rules.');
  console.log('\n--- Done ---');
  process.exit(0);
}

seedMultiApproval().catch(err => {
  console.error(err);
  process.exit(1);
});
