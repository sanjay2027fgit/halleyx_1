const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  workflow_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['manual', 'automated', 'approval', 'notification'],
    required: true
  },
  description: { type: String, default: '' },
  order: { type: Number, required: true },
  config: { type: mongoose.Schema.Types.Mixed, default: {} },
  retry_count: { type: Number, default: 0 },
  retry_delay: { type: Number, default: 0 } // in ms
}, { timestamps: true });

// Ensure step order is unique per workflow
stepSchema.index({ workflow_id: 1, order: 1 }, { unique: true });

module.exports = mongoose.model('Step', stepSchema);
