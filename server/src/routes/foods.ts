/**
 * Foods routes - browse and search food database.
 */

import { Router } from 'express';
import { query } from '../config/db.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

const router = Router();

// Validation schemas
const listFoodsQuery = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const foodIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

/**
 * GET /api/foods
 * List foods with optional search and category filter
 */
router.get('/', validate({ query: listFoodsQuery }), async (req, res, next) => {
  try {
    const { search, category, limit, offset } = req.query as unknown as {
      search?: string;
      category?: string;
      limit: number;
      offset: number;
    };

    // Clamp limit/offset to safe integers for direct SQL interpolation
    const safeLimit = Math.max(1, Math.min(200, Math.floor(Number(limit) || 50)));
    const safeOffset = Math.max(0, Math.floor(Number(offset) || 0));

    let sql = 'SELECT * FROM `foods` WHERE 1=1';
    const params: unknown[] = [];

    if (search) {
      sql += ' AND `name` LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      sql += ' AND `category` = ?';
      params.push(category);
    }

    // Interpolate validated integers directly (MySQL doesn't support ? for LIMIT/OFFSET)
    sql += ` ORDER BY \`name\` LIMIT ${safeLimit} OFFSET ${safeOffset}`;

    const foods = await query(sql, params);
    res.json(foods);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/foods/:id
 * Get single food by ID
 */
router.get('/:id', validate({ params: foodIdParams }), async (req, res) => {
  const { id } = req.params as { id: string };
  const food = await query(
    'SELECT * FROM `foods` WHERE `id` = ?',
    [id]
  );
  if (!food.length) {
    return res.status(404).json({ error: 'Food not found' });
  }
  res.json(food[0]);
});

/**
 * GET /api/foods/categories/list
 * Get list of all categories
 */
router.get('/categories/list', async (_req, res) => {
  const rows = await query<{ category: string }>(
    'SELECT DISTINCT `category` FROM `foods` WHERE `category` IS NOT NULL ORDER BY `category`'
  );
  res.json(rows.map(r => r.category));
});

export default router;