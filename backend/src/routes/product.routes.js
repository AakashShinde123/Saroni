const express = require('express');
const { optionalAuth, authenticate, requirePermission } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

// Helper to transform product for frontend (map mrp -> compareAtPrice, convert decimals)
const transformProduct = (product) => {
  if (!product) return product;
  return {
    ...product,
    price: product.price ? parseFloat(product.price) : 0,
    compareAtPrice: product.mrp ? parseFloat(product.mrp) : null,
    mrp: product.mrp ? parseFloat(product.mrp) : null,
    averageRating: product.averageRating ? parseFloat(product.averageRating) : 0,
    stock: product.stockQuantity ?? product.stock ?? 0,
  };
};

const transformProducts = (products) => products.map(transformProduct);

// Get all products
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, featured, premium, hasGold, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 20 } = req.query;

    const where = { isActive: true, deletedAt: null };
    if (category) where.category = { slug: category };
    if (search) where.OR = [{ name: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }];
    if (minPrice) where.price = { ...where.price, gte: parseFloat(minPrice) };
    if (maxPrice) where.price = { ...where.price, lte: parseFloat(maxPrice) };
    if (featured === 'true') where.isFeatured = true;
    if (premium === 'true') where.isPremium = true;
    if (hasGold === 'true') where.hasGold = true;

    const [products, total] = await Promise.all([
      req.prisma.product.findMany({
        where,
        include: { category: { select: { id: true, name: true, slug: true } }, images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 } },
        orderBy: { [sortBy]: sortOrder },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.product.count({ where }),
    ]);

    res.json({ success: true, products: transformProducts(products), pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { next(error); }
});

// Featured products
router.get('/featured', async (req, res, next) => {
  try {
    const products = await req.prisma.product.findMany({
      where: { isActive: true, isFeatured: true, deletedAt: null },
      include: { category: { select: { id: true, name: true, slug: true } }, images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 } },
      orderBy: { salesCount: 'desc' },
      take: 8,
    });
    res.json({ success: true, products: transformProducts(products) });
  } catch (error) { next(error); }
});

// Search
router.get('/search', async (req, res, next) => {
  try {
    const { q, limit = 10 } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, products: [] });

    const products = await req.prisma.product.findMany({
      where: { isActive: true, deletedAt: null, OR: [{ name: { contains: q, mode: 'insensitive' } }, { shortDescription: { contains: q, mode: 'insensitive' } }] },
      select: { id: true, name: true, slug: true, price: true, mrp: true, images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 }, category: { select: { name: true } } },
      take: parseInt(limit),
    });
    res.json({ success: true, products: transformProducts(products) });
  } catch (error) { next(error); }
});

// Get by slug
router.get('/slug/:slug', optionalAuth, async (req, res, next) => {
  try {
    const product = await req.prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { category: true, images: { orderBy: { sortOrder: 'asc' } }, variants: { where: { isActive: true } }, reviews: { where: { isApproved: true }, include: { user: { select: { firstName: true, lastName: true } } }, take: 5 } },
    });
    if (!product || !product.isActive) throw new AppError('Product not found', 404);

    const relatedProducts = await req.prisma.product.findMany({
      where: { categoryId: product.categoryId, id: { not: product.id }, isActive: true },
      include: { images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 } },
      take: 4,
    });
    res.json({ success: true, product: transformProduct(product), relatedProducts: transformProducts(relatedProducts) });
  } catch (error) { next(error); }
});

// Get by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const product = await req.prisma.product.findUnique({ where: { id: req.params.id }, include: { category: true, images: true, variants: { where: { isActive: true } } } });
    if (!product || !product.isActive) throw new AppError('Product not found', 404);
    res.json({ success: true, product: transformProduct(product) });
  } catch (error) { next(error); }
});

// Create (Admin)
router.post('/', authenticate, requirePermission('products:create'), async (req, res, next) => {
  try {
    const data = req.body;
    if (!data.slug) data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const product = await req.prisma.product.create({ data, include: { category: true } });
    res.status(201).json({ success: true, product });
  } catch (error) { next(error); }
});

// Update (Admin)
router.put('/:id', authenticate, requirePermission('products:update'), async (req, res, next) => {
  try {
    const product = await req.prisma.product.update({ where: { id: req.params.id }, data: req.body, include: { category: true } });
    res.json({ success: true, product });
  } catch (error) { next(error); }
});

// Delete (Admin)
router.delete('/:id', authenticate, requirePermission('products:delete'), async (req, res, next) => {
  try {
    await req.prisma.product.update({ where: { id: req.params.id }, data: { deletedAt: new Date(), isActive: false } });
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) { next(error); }
});

module.exports = router;
