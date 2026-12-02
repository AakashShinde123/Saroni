const express = require('express');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const router = express.Router();

router.get('/product/:productId', optionalAuth, async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const where = { productId: req.params.productId, isApproved: true };

    const [reviews, total] = await Promise.all([
      req.prisma.review.findMany({
        where,
        include: { user: { select: { firstName: true, lastName: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.review.count({ where }),
    ]);

    const stats = await req.prisma.review.aggregate({ where: { productId: req.params.productId, isApproved: true }, _avg: { rating: true }, _count: true });

    res.json({ success: true, reviews, stats: { average: stats._avg.rating || 0, count: stats._count }, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (error) { next(error); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { productId, rating, title, content } = req.body;
    if (!rating || rating < 1 || rating > 5) throw new AppError('Rating 1-5 required', 400);

    const hasPurchased = await req.prisma.orderItem.findFirst({ where: { productId, order: { userId: req.userId, status: 'DELIVERED' } } });

    const review = await req.prisma.review.upsert({
      where: { userId_productId: { userId: req.userId, productId } },
      update: { rating, title, content, isVerified: !!hasPurchased },
      create: { userId: req.userId, productId, rating, title, content, isVerified: !!hasPurchased },
    });

    const stats = await req.prisma.review.aggregate({ where: { productId, isApproved: true }, _avg: { rating: true }, _count: true });
    await req.prisma.product.update({ where: { id: productId }, data: { averageRating: stats._avg.rating || 0, reviewCount: stats._count } });

    res.status(201).json({ success: true, review });
  } catch (error) { next(error); }
});

module.exports = router;
