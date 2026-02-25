import { Queue } from 'bullmq';
import Redis from 'ioredis';
import dotenv from 'dotenv';

// Load the secret variables from the .env file
dotenv.config();

// 1. Connect to Upstash Redis using the secret URL
const redisConnection = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null // BullMQ requires this to be null
});

// 2. Create a new Queue named 'webhook-deliveries'
export const webhookQueue = new Queue('webhook-deliveries', {
    connection: redisConnection
});

console.log('☁️  Successfully connected to Cloud Redis & Queue initialized!');