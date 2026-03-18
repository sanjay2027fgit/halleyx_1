const mongoose = require('mongoose');

const ruleSchema = new mongoose.Schema({
  step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step', required: true },
  condition: { type: String, required: true }, // "DEFAULT", "amount > 100", etc.
  next_step_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Step', default: null }, // null means end of workflow
  priority: { type: Number, required: true, default: 0 },
  output_data: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

module.exports = mongoose.model('Rule', ruleSchema);
