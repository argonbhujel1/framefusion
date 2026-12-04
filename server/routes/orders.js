import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { query } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const allowedStatuses = ['new', 'contacted', 'designing', 'confirmed', 'completed', 'cancelled'];

router.post('/', async (req, res) => {
  try {
    const body = req.body || {};
    const { product, name, phone } = body;
    if (!product || !name || !phone) {
      return res.status(400).json({ message: 'Product, name and phone are required' });
    }
    const id = randomUUID();
    const row = (await query(
      `INSERT INTO orders
       (id, product, name, phone, size, theme, text, notes, address, items, photos, currency)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12)
       RETURNING id`,
      [
        id, String(product), String(name), String(phone),
        body.size || '', body.theme || '', body.text || '', body.notes || '', body.address || '',
        JSON.stringify(Array.isArray(body.items) ? body.items : []),
        JSON.stringify(Array.isArray(body.photos) ? body.photos : []),
        body.currency || 'NPR'
      ]
    ))[0];
    res.status(201).json({ message: 'Order request received', orderId: row.id });
  } catch (error) {
    console.error('Could not save order:', error.message);
    res.status(503).json({ message: 'Could not submit order right now. Please contact us on WhatsApp.' });
  }
});

router.get('/', requireAdmin, async (req, res) => {
  try {
    const rows = await query('SELECT *, id AS "_id" FROM orders ORDER BY "createdAt" DESC LIMIT 250');
    res.json(rows);
  } catch (error) {
    console.error('Could not load orders:', error.message);
    res.status(500).json({ message: 'Could not load orders' });
  }
});

router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const rows = await query(
      'UPDATE orders SET status = $1, "updatedAt" = NOW() WHERE id = $2 RETURNING *, id AS "_id"',
      [status, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Order not found' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Could not update order status:', error.message);
    res.status(500).json({ message: 'Could not update order status' });
  }
});

export default router;
