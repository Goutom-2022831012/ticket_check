const express = require('express');
const { classifyTicket } = require('./classifier');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const allowedChannels = new Set(['app', 'sms', 'call_center', 'merchant_portal']);
const allowedLocales = new Set(['bn', 'en', 'mixed']);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime_seconds: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.post('/sort-ticket', (req, res) => {
  const { ticket_id, channel, locale, message } = req.body || {};

  if (!ticket_id || typeof ticket_id !== 'string') {
    return res.status(400).json({ error: 'ticket_id is required and must be a string.' });
  }

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'message is required and must be a string.' });
  }

  if (channel !== undefined && !allowedChannels.has(channel)) {
    return res.status(400).json({ error: 'channel must be one of: app, sms, call_center, merchant_portal.' });
  }

  if (locale !== undefined && !allowedLocales.has(locale)) {
    return res.status(400).json({ error: 'locale must be one of: bn, en, mixed.' });
  }

  const classification = classifyTicket(message);
  const human_review_required = classification.case_type === 'phishing_or_social_engineering' || classification.severity === 'critical';

  res.json({
    ticket_id,
    case_type: classification.case_type,
    severity: classification.severity,
    department: classification.department,
    agent_summary: classification.summary,
    human_review_required,
    confidence: Number(classification.confidence.toFixed(2))
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Ticket sorter service listening on port ${PORT}`);
});
