const { Parser } = require('expr-eval');
const Workflow = require('../models/Workflow');
const Step = require('../models/Step');
const Rule = require('../models/Rule');
const Execution = require('../models/Execution');

const parser = new Parser();

class ExecutionService {
  
  static async startExecution(workflowId, inputData, triggeredBy = 'system') {
    const workflow = await Workflow.findById(workflowId);
    if (!workflow || workflow.status !== 'Active') {
      throw new Error('Workflow not found or inactive');
    }

    // Find the first step (lowest order)
    const firstStep = await Step.findOne({ workflow_id: workflowId }).sort({ order: 1 });
    if (!firstStep) {
      throw new Error('Workflow has no steps');
    }

    const execution = new Execution({
      workflow_id: workflowId,
      status: 'running',
      current_step_id: firstStep._id,
      context: { input: inputData }, 
      logs: [],
      triggered_by: triggeredBy
    });

    await execution.save();
    
    // Process step asynchronously to not block response
    this.processStep(execution._id).catch(console.error);

    return execution;
  }

  static async processStep(executionId) {
    const execution = await Execution.findById(executionId).populate('current_step_id');
    if (!execution || execution.status !== 'running') return;

    const currentStep = execution.current_step_id;
    if (!currentStep) {
      execution.status = 'completed';
      execution.ended_at = new Date();
      await execution.save();
      return;
    }

    const logEntry = {
      step_id: currentStep._id,
      step_name: currentStep.name,
      status: 'pending',
      timestamp: new Date()
    };
    
    try {
      if (currentStep.type === 'automated' || currentStep.type === 'notification') {
        // Mock automation / notification process
        await new Promise(resolve => setTimeout(resolve, 500));
        
        logEntry.status = 'success';
        logEntry.output = { processed: true, type: currentStep.type };
        // Merge output to context
        execution.context = { ...execution.context, [currentStep.name]: logEntry.output };
        
        // Evaluate rules
        const { nextStepId, rulesEvaluated } = await this.evaluateRules(currentStep._id, execution.context);
        logEntry.rules_evaluated = rulesEvaluated;
        logEntry.selected_next_step = nextStepId;
        logEntry.duration = new Date() - logEntry.timestamp;

        execution.logs.push(logEntry);
        execution.current_step_id = nextStepId;

        if (!nextStepId) {
          execution.status = 'completed';
          execution.ended_at = new Date();
        }

        await execution.save();

        if (nextStepId) {
          // Process next step recursively
          this.processStep(execution._id).catch(console.error);
        }

      } else if (currentStep.type === 'manual' || currentStep.type === 'approval') {
        // Pause execution, wait for user action
        logEntry.status = 'pending';
        // We only add a "waiting" log. Once approved, we will update or add a new log.
        // Actually, we can just save execution state and stop.
        execution.logs.push(logEntry);
        await execution.save();
      }
    } catch (err) {
      logEntry.status = 'failed';
      logEntry.error = err.message;
      logEntry.duration = new Date() - logEntry.timestamp;
      execution.logs.push(logEntry);
      execution.status = 'failed';
      execution.ended_at = new Date();
      await execution.save();
    }
  }

  static async resumeExecution(executionId, actionData) {
    const execution = await Execution.findById(executionId).populate('current_step_id');
    if (!execution || execution.status !== 'running') {
      throw new Error('Execution not found or not running');
    }

    const currentStep = execution.current_step_id;
    if (currentStep.type !== 'manual' && currentStep.type !== 'approval') {
      throw new Error('Current step is not waiting for manual action');
    }

    // Find the pending log entry
    const logIndex = execution.logs.findIndex(l => l.step_id.equals(currentStep._id) && l.status === 'pending');
    const startTimestamp = logIndex >= 0 ? execution.logs[logIndex].timestamp : new Date();

    try {
      execution.context = { ...execution.context, [currentStep.name]: actionData };
      
      const { nextStepId, rulesEvaluated } = await this.evaluateRules(currentStep._id, execution.context);
      
      const updatedLog = {
        step_id: currentStep._id,
        step_name: currentStep.name,
        status: 'success',
        duration: new Date() - startTimestamp,
        rules_evaluated: rulesEvaluated,
        selected_next_step: nextStepId,
        output: actionData,
        timestamp: new Date()
      };

      if (logIndex >= 0) {
        execution.logs[logIndex] = updatedLog;
      } else {
        execution.logs.push(updatedLog);
      }

      execution.current_step_id = nextStepId;
      if (!nextStepId) {
        execution.status = 'completed';
        execution.ended_at = new Date();
      }

      await execution.save();

      if (nextStepId) {
        this.processStep(execution._id).catch(console.error);
      }
      
      return execution;

    } catch (err) {
      const updatedLog = {
         step_id: currentStep._id,
         step_name: currentStep.name,
         status: 'failed',
         error: err.message,
         duration: new Date() - startTimestamp,
         timestamp: new Date()
      };
      if (logIndex >= 0) {
        execution.logs[logIndex] = updatedLog;
      } else {
        execution.logs.push(updatedLog);
      }
      execution.status = 'failed';
      execution.ended_at = new Date();
      await execution.save();
      throw err;
    }
  }

  static async evaluateRules(stepId, context) {
    const rules = await Rule.find({ step_id: stepId }).sort({ priority: 1 });
    const rulesEvaluated = [];

    if (rules.length === 0) {
      // If no rules are defined for this step, it implicitly means "End of Workflow"
      return { nextStepId: null, rulesEvaluated: [] };
    }

    // Flatten context for expression evaluation
    const flatContext = {};
    for (const [key, value] of Object.entries(context)) {
      const safeKey = key.replace(/\s+/g, '_');
      if (typeof value === 'object' && value !== null) {
        for (const [subKey, subValue] of Object.entries(value)) {
          flatContext[`${safeKey}_${subKey}`] = subValue;
        }
      } else {
        flatContext[safeKey] = value;
      }
    }
    // Also inject some system variables
    flatContext['$now'] = Date.now();

    for (const rule of rules) {
      rulesEvaluated.push(rule.condition);
      
      if (rule.condition === 'DEFAULT') {
         return { nextStepId: rule.next_step_id, rulesEvaluated };
      }

      try {
         // evaluate expression
         const expr = parser.parse(rule.condition);
         const isMatch = expr.evaluate(flatContext);
         
         if (isMatch) {
            return { nextStepId: rule.next_step_id, rulesEvaluated };
         }
      } catch (err) {
         console.warn(`Rule evaluation failed: ${rule.condition}`, err.message);
         // Continue to next rule
      }
    }

    // No rules matched
    throw new Error('No valid rules matched and no DEFAULT found');
  }

  static async cancelExecution(executionId) {
    const execution = await Execution.findById(executionId);
    if (!execution || ['completed', 'failed', 'cancelled'].includes(execution.status)) {
      throw new Error('Cannot cancel execution in its current state');
    }
    execution.status = 'cancelled';
    execution.ended_at = new Date();
    await execution.save();
    return execution;
  }
}

module.exports = ExecutionService;
