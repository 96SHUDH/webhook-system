import crypto from 'crypto';

// This function takes the webhook data and a secret key, 
// and creates an unbreakable cryptographic hash.
export const generateSignature = (payload, secret) => {
    return crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');
};