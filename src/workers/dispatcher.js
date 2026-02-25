import { Worker } from 'bullmq';
import Redis from 'ioredis';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { generateSignature } from '../utils/signature.js';
import { WebhookLog } from '../models/WebhookLog.js';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('🍃 Connected to MongoDB!'))
    .catch(err => console.error('MongoDB connection error:', err));

const redisConnection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const worker = new Worker('webhook-deliveries', async (job) => {
    console.log(`\n⚙️ Worker picked up job ID: ${job.id}`);
    
    // --- UI LOGGING START ---
    await job.log(`🚀 Starting delivery process for event: ${job.data.event}`);
    await job.log(`👤 Target Account ID: ${job.data.account_id}`);
    
    const signature = generateSignature(job.data, process.env.WEBHOOK_SECRET);
    await job.log(`🔐 Security check passed. HMAC Signature generated: ${signature.substring(0, 10)}...`);
    
    // Simulate internet delay
    await job.log('⏳ Attempting to connect to the client server...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const isNetworkDown = Math.random() < 0.7; 
    
    if (isNetworkDown) {
        console.log(`❌ FAILED: Client server down. Throwing back to queue...`);
        await job.log('❌ ERROR: The client server did not respond (Network timeout).');
        await job.log('🔄 Preparing to trigger Exponential Backoff retry...');
        throw new Error('Network timeout'); 
    }
    
    console.log(`✅ SUCCESS: Webhook delivered to: ${job.data.account_id}`);
    await job.log('✅ SUCCESS: Webhook safely delivered to client!');
    
    // Save SUCCESS to MongoDB
    await job.log('🍃 Saving permanent success record to MongoDB...');
    await WebhookLog.create({
        jobId: job.id,
        event: job.data.event,
        accountId: job.data.account_id,
        status: 'success',
        attempts: job.attemptsMade + 1,
        signature: signature
    });
    await job.log('💾 Record saved permanently. Job complete.');
    // --- UI LOGGING END ---
    
}, { connection: redisConnection });

// If a job fails all 5 attempts, BullMQ triggers this 'failed' event
worker.on('failed', async (job, err) => {
    if (job.attemptsMade === job.opts.attempts) {
        console.log(`💀 PERMANENT FAILURE: Job ${job.id} failed all attempts.`);
        
        // Let's add a log here too for the UI!
        await job.log('💀 PERMANENT FAILURE: Max retry attempts reached. Giving up.');
        await job.log('🍃 Saving permanent failure record to MongoDB...');

        // Save PERMANENT FAILURE to MongoDB
        await WebhookLog.create({
            jobId: job.id,
            event: job.data.event,
            accountId: job.data.account_id,
            status: 'failed',
            attempts: job.attemptsMade,
            signature: generateSignature(job.data, process.env.WEBHOOK_SECRET)
        });
    }
});

console.log('👷 Background Worker is running and listening for jobs...');