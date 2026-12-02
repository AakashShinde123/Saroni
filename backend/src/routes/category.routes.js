// ========================================
// CATEGORY ROUTES
// ========================================
const express = require('express');
const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const categories = await req.prisma.category.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, categories });
  } catch (error) { next(error); }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const category = await req.prisma.category.findUnique({
      where: { slug: req.params.slug },
      include: { products: { where: { isActive: true }, include: { images: { where: { isPrimary: true }, take: 1 } }, take: 20 } },
    });
    if (!category) return res.status(404).json({ success: false, error: 'Category not found' });
    res.json({ success: true, category });
  } catch (error) { next(error); }
});

module.exports = router;
