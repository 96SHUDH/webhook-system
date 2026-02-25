import mongoose from 'mongoose';

const webhookLogSchema = new mongoose.Schema({
    jobId: String,
    event: String,
    accountId: String,
    status: { type: String, enum: ['success', 'failed'] },
    attempts: Number,
    signature: String,
    timestamp: { type: Date, default: Date.now }
});

export const WebhookLog = mongoose.model('WebhookLog', webhookLogSchema);