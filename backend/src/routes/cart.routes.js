const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const items = await req.prisma.cartItem.findMany({
      where: { userId: req.userId },
      include: { product: { select: { id: true, name: true, slug: true, price: true, mrp: true, stockQuantity: true, images: { where: { isPrimary: true }, take: 1 } } } },
    });
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0);
    res.json({ success: true, items, subtotal, itemCount: items.reduce((sum, i) => sum + i.quantity, 0) });
  } catch (error) { next(error); }
});

router.post('/add', authenticate, async (req, res, next) => {
  try {
    const { productId, variantId, quantity = 1 } = req.body;
    const product = await req.prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isActive) throw new AppError('Product not found', 404);
    if (product.stockQuantity < quantity) throw new AppError('Insufficient stock', 400);

    const existing = await req.prisma.cartItem.findFirst({ where: { userId: req.userId, productId, variantId: variantId || null } });
    let item;
    if (existing) {
      item = await req.prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: { increment: quantity } }, include: { product: true } });
    } else {
      item = await req.prisma.cartItem.create({ data: { userId: req.userId, productId, variantId, quantity }, include: { product: true } });
    }
    res.json({ success: true, item });
  } catch (error) { next(error); }
});

router.put('/:productId', authenticate, async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (quantity <= 0) {
      await req.prisma.cartItem.deleteMany({ where: { userId: req.userId, productId: req.params.productId } });
      return res.json({ success: true, message: 'Item removed' });
    }
    const item = await req.prisma.cartItem.updateMany({ where: { userId: req.userId, productId: req.params.productId }, data: { quantity } });
    res.json({ success: true, item });
  } catch (error) { next(error); }
});

router.delete('/:productId', authenticate, async (req, res, next) => {
  try {
    await req.prisma.cartItem.deleteMany({ where: { userId: req.userId, productId: req.params.productId } });
    res.json({ success: true, message: 'Item removed' });
  } catch (error) { next(error); }
});

router.delete('/', authenticate, async (req, res, next) => {
  try {
    await req.prisma.cartItem.deleteMany({ where: { userId: req.userId } });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) { next(error); }
});

module.exports = router;
