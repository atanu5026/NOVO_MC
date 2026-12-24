// Vercel Serverless Function: /api/purchases
// In-memory fallback (for persistent storage across cold starts, connect Upstash Redis / Vercel KV)
let recentPurchases = [];

export default function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ purchases: recentPurchases });
  }

  if (req.method === 'POST') {
    const secret = process.env.PURCHASE_SECRET;
    if (secret && req.headers['x-purchase-secret'] !== secret) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { buyer, item } = req.body || {};
    if (!buyer || !item) {
      return res.status(400).json({ error: 'Missing buyer or item' });
    }

    recentPurchases.unshift({
      buyer: String(buyer).trim().slice(0, 32),
      item: String(item).trim().slice(0, 64),
      at: Date.now(),
    });
    recentPurchases = recentPurchases.slice(0, 15);

    return res.status(200).json({ ok: true, purchases: recentPurchases });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
