import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { query } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const columns = ['name', 'slug', 'description', 'category', 'price', 'images', 'active', 'prebookingDays', 'customizationFields'];
const jsonFields = new Set(['images', 'customizationFields']);

function normalize(row) {
  if (!row) return row;
  return { ...row, _id: row.id, price: row.price === null ? null : Number(row.price) };
}

router.get('/manage', requireAdmin, async (req, res) => {
  try {
    const rows = await query('SELECT * FROM products ORDER BY "createdAt" DESC');
    res.json(rows.map(normalize));
  } catch (error) {
    console.error('Could not load products:', error.message);
    res.status(500).json({ message: 'Could not load products' });
  }
});

router.get('/', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM products WHERE active = TRUE ORDER BY "createdAt" DESC');
    res.json(rows.map(normalize));
  } catch (error) {
    console.error('Could not load public products:', error.message);
    res.status(500).json({ message: 'Could not load products' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) return res.status(400).json({ message: 'Product name is required' });
    const values = {
      id: randomUUID(),
      name: String(body.name).trim(),
      slug: body.slug ? String(body.slug).trim() : null,
      description: body.description || '',
      category: body.category || '',
      price: body.price === '' || body.price === undefined ? null : Number(body.price),
      images: JSON.stringify(Array.isArray(body.images) ? body.images : []),
      active: body.active !== false,
      prebookingDays: Number(body.prebookingDays) || 0,
      customizationFields: JSON.stringify(Array.isArray(body.customizationFields) ? body.customizationFields : [])
    };
    const row = (await query(
      `INSERT INTO products (id, name, slug, description, category, price, images, active, "prebookingDays", "customizationFields")
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10::jsonb) RETURNING *`,
      [values.id, values.name, values.slug, values.description, values.category, values.price, values.images, values.active, values.prebookingDays, values.customizationFields]
    ))[0];
    res.status(201).json(normalize(row));
  } catch (error) {
    console.error('Could not create product:', error.message);
    res.status(error.code === '23505' ? 409 : 400).json({ message: error.code === '23505' ? 'A product with this slug already exists' : 'Could not create product' });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const current = (await query('SELECT * FROM products WHERE id = $1', [req.params.id]))[0];
    if (!current) return res.status(404).json({ message: 'Product not found' });
    const body = req.body || {};
    const updates = [];
    const values = [];
    for (const field of columns) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
      let value = body[field];
      if (field === 'price') value = value === '' || value === undefined ? null : Number(value);
      if (field === 'prebookingDays') value = Number(value) || 0;
      if (field === 'active') value = value !== false;
      if (jsonFields.has(field)) value = JSON.stringify(Array.isArray(value) ? value : []);
      values.push(value);
      updates.push(`"${field}" = $${values.length}${jsonFields.has(field) ? '::jsonb' : ''}`);
    }
    if (!updates.length) return res.json(normalize(current));
    updates.push('"updatedAt" = NOW()');
    values.push(req.params.id);
    const row = (await query(`UPDATE products SET ${updates.join(', ')} WHERE id = $${values.length} RETURNING *`, values))[0];
    res.json(normalize(row));
  } catch (error) {
    console.error('Could not update product:', error.message);
    res.status(error.code === '23505' ? 409 : 400).json({ message: error.code === '23505' ? 'A product with this slug already exists' : 'Could not update product' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const rows = await query('DELETE FROM products WHERE id = $1 RETURNING id', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Could not delete product:', error.message);
    res.status(500).json({ message: 'Could not delete product' });
  }
});

export default router;
