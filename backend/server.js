const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/workflows', require('./routes/workflows'));
app.use('/api/workflows/:workflowId/steps', require('./routes/steps'));
app.use('/api/steps/:stepId/rules', require('./routes/rules'));
app.use('/api/executions', require('./routes/executions'));
app.use('/api/rules', require('./routes/rules_direct')); // needed for /rules/:id and /rules/reorder
app.use('/api/steps', require('./routes/steps_direct')); // needed for /steps/:id

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
