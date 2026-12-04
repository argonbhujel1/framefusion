import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const editableFields = ['phone', 'whatsapp', 'email', 'address', 'instagram', 'facebook', 'tiktok', 'openingHours', 'contactMessage'];

router.get('/', async (req, res) => {
  try {
    const row = (await query("SELECT * FROM site_settings WHERE key = 'main'"))[0] || {};
    res.json(Object.fromEntries(editableFields.map((field) => [field, row[field] || ''])));
  } catch (error) {
    console.error('Could not load site settings:', error.message);
    res.status(503).json({ message: 'Contact information is temporarily unavailable' });
  }
});

router.put('/', requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const values = editableFields.map((field) => String(body[field] ?? '').trim());
    await query(
      `INSERT INTO site_settings
       (key, phone, whatsapp, email, address, instagram, facebook, tiktok, "openingHours", "contactMessage")
       VALUES ('main',$1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (key) DO UPDATE SET
         phone=EXCLUDED.phone, whatsapp=EXCLUDED.whatsapp, email=EXCLUDED.email,
         address=EXCLUDED.address, instagram=EXCLUDED.instagram, facebook=EXCLUDED.facebook,
         tiktok=EXCLUDED.tiktok, "openingHours"=EXCLUDED."openingHours",
         "contactMessage"=EXCLUDED."contactMessage", "updatedAt"=NOW()`,
      values
    );
    res.json(Object.fromEntries(editableFields.map((field, i) => [field, values[i]])));
  } catch (error) {
    console.error('Could not save site settings:', error.message);
    res.status(500).json({ message: 'Could not save contact information' });
  }
});

export default router;
