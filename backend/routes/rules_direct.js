const express = require('express');
const router = express.Router();
const Rule = require('../models/Rule');

// Update a rule
router.put('/:id', async (req, res) => {
  try {
    const rule = await Rule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    res.json(rule);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a rule
router.delete('/:id', async (req, res) => {
  try {
    const rule = await Rule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk update priorities
// req.body = { rules: [{ id: '...', priority: 1 }, { id: '...', priority: 2 }] }
router.patch('/reorder', async (req, res) => {
  try {
    const { rules } = req.body;
    if (!Array.isArray(rules)) return res.status(400).json({ error: 'Expected rules array' });
    
    const bulkOps = rules.map(r => ({
      updateOne: {
        filter: { _id: r.id },
        update: { priority: r.priority }
      }
    }));
    
    if (bulkOps.length > 0) {
      await Rule.bulkWrite(bulkOps);
    }
    
    res.json({ message: 'Rules reordered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
