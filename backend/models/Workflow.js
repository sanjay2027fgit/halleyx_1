const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  version: { type: Number, default: 1 },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  tags: [String],
  input_schema: [{
    name: { type: String, required: true },
    type: { type: String, enum: ['string', 'number', 'boolean', 'select'], required: true },
    required: { type: Boolean, default: false },
    default: mongoose.Schema.Types.Mixed,
    options: [String], // for 'select' type
    validation: {
      min: Number,
      max: Number,
      pattern: String
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Workflow', workflowSchema);
