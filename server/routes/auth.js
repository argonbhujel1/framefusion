import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { timingSafeEqual } from 'node:crypto';

const router = Router();

function constantTimeEqual(input, expected) {
  const a = Buffer.from(String(input));
  const b = Buffer.from(String(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const jwtSecret = process.env.JWT_SECRET || '';

    if (!adminEmail || !jwtSecret || (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH)) {
      return res.status(503).json({
        message: 'Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET in the backend Vercel project.'
      });
    }

    let passwordValid = false;
    if (process.env.ADMIN_PASSWORD) {
      passwordValid = constantTimeEqual(password, process.env.ADMIN_PASSWORD);
    } else if (process.env.ADMIN_PASSWORD_HASH) {
      passwordValid = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
    }

    if (email !== adminEmail || !passwordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ email, role: 'admin' }, jwtSecret, { expiresIn: '12h' });
    return res.json({ token, expiresIn: '12h' });
  } catch (error) {
    console.error('Admin login failed:', error.message);
    return res.status(500).json({ message: 'Unable to sign in. Check backend logs.' });
  }
});

export default router;
