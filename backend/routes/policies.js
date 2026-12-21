const express = require('express');
const router = express.Router();
const pool = require('../db');

const DEFAULT_BADGE_COLOR = 'bg-rose-950/80 text-rose-400 border-rose-800/50';

const CATEGORY_DEFAULT_IMAGES = {
  HEALTH: '/policies/health.png',
  AUTO: '/policies/auto.png',
  LIFE: '/policies/life.png',
  PROPERTY: '/policies/property.png'
};

const resolveImageUrl = (category, imageUrl) => {
  if (imageUrl && String(imageUrl).trim() !== '') {
    return String(imageUrl).trim();
  }
  const key = String(category || '').trim().toUpperCase();
  return CATEGORY_DEFAULT_IMAGES[key] || '/policies/health.png';
};

const formatPolicy = (row) => ({
  id: row.id,
  title: row.title,
  category: row.category,
  premium: row.premium,
  coverage: row.coverage,
  badge: row.badge || 'NEW',
  badgeColor: row.badge_color || DEFAULT_BADGE_COLOR,
  imageUrl: resolveImageUrl(row.category, row.image_url),
  features: Array.isArray(row.features) ? row.features : [],
  createdAt: row.created_at
});

const normalizeFeatures = (features) => {
  if (Array.isArray(features)) {
    return features.map((f) => String(f).trim()).filter(Boolean);
  }
  if (typeof features === 'string') {
    return features
      .split(/[\n,]/)
      .map((f) => f.trim())
      .filter(Boolean);
  }
  return [];
};

// ==========================================
// 1. GET ALL POLICIES (PUBLIC / ADMIN / AGENT / CUSTOMER)
// ==========================================
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM policies ORDER BY created_at DESC, id ASC');
    res.status(200).json(result.rows.map(formatPolicy));
  } catch (err) {
    console.error('Error fetching policies:', err);
    res.status(500).json({ message: 'Server error while fetching policies.' });
  }
});

// ==========================================
// 2. CREATE A NEW POLICY (ADMIN)
// ==========================================
router.post('/', async (req, res) => {
  const { id, title, category, premium, coverage, badge, badgeColor, imageUrl, features } = req.body;

  if (!id || !title || !category || !premium || !coverage) {
    return res.status(400).json({ message: 'Policy ID, title, category, premium, and coverage are required.' });
  }

  try {
    const normalizedCategory = category.trim().toUpperCase();
    const result = await pool.query(
      `INSERT INTO policies (id, title, category, premium, coverage, badge, badge_color, image_url, features)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        id.trim().toUpperCase(),
        title.trim(),
        normalizedCategory,
        premium.trim(),
        coverage.trim(),
        (badge || 'NEW').trim().toUpperCase(),
        badgeColor || DEFAULT_BADGE_COLOR,
        resolveImageUrl(normalizedCategory, imageUrl),
        normalizeFeatures(features)
      ]
    );

    res.status(201).json({
      message: `Policy ${title} created successfully.`,
      policy: formatPolicy(result.rows[0])
    });
  } catch (err) {
    console.error('Error creating policy:', err);
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Policy ID already exists.' });
    }
    res.status(500).json({ message: 'Server error while creating policy.' });
  }
});

// ==========================================
// 3. UPDATE AN EXISTING POLICY (ADMIN)
// ==========================================
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, category, premium, coverage, badge, badgeColor, imageUrl, features } = req.body;

  if (!title || !category || !premium || !coverage) {
    return res.status(400).json({ message: 'Title, category, premium, and coverage are required.' });
  }

  try {
    const normalizedCategory = category.trim().toUpperCase();
    const result = await pool.query(
      `UPDATE policies
       SET title = $1,
           category = $2,
           premium = $3,
           coverage = $4,
           badge = $5,
           badge_color = $6,
           image_url = $7,
           features = $8
       WHERE id = $9
       RETURNING *`,
      [
        title.trim(),
        normalizedCategory,
        premium.trim(),
        coverage.trim(),
        (badge || 'NEW').trim().toUpperCase(),
        badgeColor || DEFAULT_BADGE_COLOR,
        resolveImageUrl(normalizedCategory, imageUrl),
        normalizeFeatures(features),
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Policy not found.' });
    }

    res.status(200).json({
      message: `Policy ${title} updated successfully.`,
      policy: formatPolicy(result.rows[0])
    });
  } catch (err) {
    console.error('Error updating policy:', err);
    res.status(500).json({ message: 'Server error while updating policy.' });
  }
});

// ==========================================
// 4. DELETE A POLICY (ADMIN)
// ==========================================
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM policies WHERE id = $1 RETURNING id, title', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Policy not found.' });
    }
    res.status(200).json({
      message: `Policy ${result.rows[0].title} deleted successfully.`,
      id: result.rows[0].id
    });
  } catch (err) {
    console.error('Error deleting policy:', err);
    res.status(500).json({ message: 'Server error while deleting policy.' });
  }
});

module.exports = router;
