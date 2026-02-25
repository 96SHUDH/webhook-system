# Enterprise Webhook Delivery System 🚀

A decoupled, fault-tolerant background processing system built with Node.js. This architecture ensures reliable delivery of webhooks to external clients by utilizing event-driven queues, exponential backoff, and cryptographic security.

## 🌟 System Architecture

1. **The API (Express.js):** Acts as the ingestion layer. It immediately accepts incoming webhook events, validates them, and pushes them to a Redis queue without blocking the main thread.
2. **The Queue (BullMQ + Upstash Redis):** Manages job states, handles delays, and orchestrates retry logic (Exponential Backoff) in an in-memory datastore.
3. **The Worker (Node.js):** A standalone background processor that consumes jobs from the queue, generates HMAC security signatures, and attempts delivery.
4. **Permanent Storage (MongoDB):** Maintains a permanent historical log of all successful deliveries and final-stage failures.
5. **Monitoring (Bull-Board):** A real-time UI dashboard to monitor active, delayed, and completed background jobs.

## ✨ Key Features

- **Asynchronous Processing:** API responds in milliseconds; heavy lifting is offloaded to background workers.
- **Exponential Backoff:** Network failures automatically trigger retries with increasing delays (e.g., wait 1s, then 2s, then 4s) to prevent overwhelming client servers.
- **Cryptographic Signatures:** Generates HMAC-SHA256 signatures for every payload to ensure data integrity and verify authenticity.
- **Real-Time Dashboard:** Integrated UI for monitoring job queues and worker health.

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Queueing:** BullMQ
- **Databases:** Redis (Upstash Cloud), MongoDB (Mongoose)
- **Security:** Crypto (HMAC-SHA256)

## 🚀 Quick Start

**1. Clone the repository**
\`\`\`bash
git clone https://github.com/96SHUDH/webhook-system.git
cd webhook-system
\`\`\`

**2. Install Dependencies**
\`\`\`bash
npm install
\`\`\`

**3. Environment Variables**
Create a \`.env\` file in the root directory:
\`\`\`env
PORT=3000
REDIS_URL=rediss://default:YOUR_UPSTASH_PASSWORD@your-endpoint.upstash.io:6379
MONGO_URI=mongodb://127.0.0.1:27017/webhook_db
WEBHOOK_SECRET=your_secure_secret_key
\`\`\`

**4. Run the Architecture**
You must run the API and the Worker in separate terminal instances to simulate a decoupled microservice environment.

Terminal 1 (The API & Dashboard):
\`\`\`bash
npm run dev
\`\`\`

Terminal 2 (The Worker):
\`\`\`bash
node src/workers/dispatcher.js
\`\`\`

**5. View the Dashboard**
Navigate to \`http://localhost:3000/admin/queues\` in your browser to watch the real-time job processing.
