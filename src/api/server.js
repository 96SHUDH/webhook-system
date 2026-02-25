import express from 'express';
import { webhookQueue } from '../queues/connection.js';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';

const app = express();
app.use(express.json());

// --- DASHBOARD SETUP ---
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
    queues: [new BullMQAdapter(webhookQueue)],
    serverAdapter: serverAdapter,
});

// Expose the dashboard UI on /admin/queues
app.use('/admin/queues', serverAdapter.getRouter());
// -----------------------

// Your existing Webhook Route
app.post('/webhook', async (req, res) => {
    const eventPayload = req.body;
    
    await webhookQueue.add('send-webhook', eventPayload, {
        attempts: 5, 
        backoff: { type: 'exponential', delay: 1000 }
    });

    console.log(`✅ Added new event to queue: ${eventPayload.event}`);

    res.status(200).json({
        success: true,
        message: 'Event safely queued for processing'
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Webhook API Server is listening on http://localhost:${PORT}`);
    console.log(`📊 Dashboard is live at http://localhost:${PORT}/admin/queues`);
});