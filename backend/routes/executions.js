const express = require('express');
const router = express.Router();
const Execution = require('../models/Execution');
const ExecutionService = require('../services/ExecutionService');

// Get all executions (Audit Log)
router.get('/', async (req, res) => {
  try {
    const executions = await Execution.find()
      .populate('workflow_id', 'name version')
      .populate('current_step_id', 'name')
      .sort({ started_at: -1 })
      .limit(50);
    res.json(executions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start a new execution for a workflow
router.post('/workflow/:workflowId', async (req, res) => {
  try {
    const { data, triggered_by } = req.body;
    const execution = await ExecutionService.startExecution(req.params.workflowId, data, triggered_by);
    res.status(201).json(execution);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get a single execution by ID
router.get('/:id', async (req, res) => {
  try {
    const execution = await Execution.findById(req.params.id)
      .populate('workflow_id')
      .populate('logs.step_id', 'name type')
      .populate('logs.selected_next_step', 'name');
    if (!execution) return res.status(404).json({ error: 'Execution not found' });
    res.json(execution);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Resume a manual/approval step execution
router.post('/:id/resume', async (req, res) => {
  try {
    const execution = await ExecutionService.resumeExecution(req.params.id, req.body.data);
    res.json(execution);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Cancel an execution
router.post('/:id/cancel', async (req, res) => {
  try {
    const execution = await ExecutionService.cancelExecution(req.params.id);
    res.json(execution);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Retry a failed step execution (not fully implemented in engine, just a stub restarting from current step)
router.post('/:id/retry', async (req, res) => {
  try {
    const execution = await Execution.findById(req.params.id);
    if (!execution || execution.status !== 'failed') {
       return res.status(400).json({ error: 'Only failed executions can be retried' });
    }
    execution.status = 'running';
    execution.ended_at = null;
    await execution.save();
    
    // Process step again
    ExecutionService.processStep(execution._id).catch(console.error);
    
    res.json(execution);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
