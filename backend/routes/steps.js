const express = require('express');
const router = express.Router({ mergeParams: true }); // to access workflowId
const Step = require('../models/Step');
const Workflow = require('../models/Workflow');

// Get all steps for a workflow
router.get('/', async (req, res) => {
  try {
    const steps = await Step.find({ workflow_id: req.params.workflowId }).sort({ order: 1 });
    res.json(steps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new step
router.post('/', async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.workflowId);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    const step = new Step({
      ...req.body,
      workflow_id: req.params.workflowId
    });
    await step.save();
    res.status(201).json(step);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a step
router.put('/:id', async (req, res) => {
  try {
    const step = await Step.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!step) return res.status(404).json({ error: 'Step not found' });
    res.json(step);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a step
router.delete('/:id', async (req, res) => {
  try {
    const step = await Step.findByIdAndDelete(req.params.id);
    if (!step) return res.status(404).json({ error: 'Step not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
