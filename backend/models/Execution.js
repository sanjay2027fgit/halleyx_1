const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step', required: true },
  step_name: { type: String },
  status: { type: String, enum: ['success', 'failed', 'pending'], required: true },
  duration: { type: Number }, // in ms
  rules_evaluated: [String],
  selected_next_step: { type: mongoose.Schema.Types.ObjectId, ref: 'Step' },
  output: { type: mongoose.Schema.Types.Mixed },
  error: { type: String },
  timestamp: { type: Date, default: Date.now }
});

const executionSchema = new mongoose.Schema({
  workflow_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true },
  status: { type: String, enum: ['pending', 'running', 'completed', 'failed', 'cancelled'], default: 'pending' },
  current_step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step', default: null },
  context: { type: mongoose.Schema.Types.Mixed, default: {} },
  logs: [logSchema],
  started_at: { type: Date, default: Date.now },
  ended_at: { type: Date },
  triggered_by: { type: String, default: 'system' }
}, { timestamps: true });

module.exports = mongoose.model('Execution', executionSchema);
