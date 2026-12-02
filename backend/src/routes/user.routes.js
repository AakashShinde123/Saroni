const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const router = express.Router();

// Only these fields may be written through the address endpoints (prevents
// mass-assignment and Prisma validation 500s from unexpected request fields).
const ADDRESS_FIELDS = ['type', 'isDefault', 'fullName', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country', 'landmark', 'latitude', 'longitude'];
const pickAddressFields = (body) => Object.fromEntries(ADDRESS_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, email: true, phone: true, firstName: true, lastName: true, avatar: true, dateOfBirth: true, gender: true, role: true, emailVerified: true, phoneVerified: true, createdAt: true },
    });
    res.json({ success: true, user });
  } catch (error) { next(error); }
});

router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { firstName, lastName, dateOfBirth, gender } = req.body;
    const user = await req.prisma.user.update({
      where: { id: req.userId },
      data: { firstName, lastName, dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined, gender },
      select: { id: true, email: true, phone: true, firstName: true, lastName: true, avatar: true, dateOfBirth: true, gender: true },
    });
    res.json({ success: true, user });
  } catch (error) { next(error); }
});

router.get('/addresses', authenticate, async (req, res, next) => {
  try {
    const addresses = await req.prisma.address.findMany({ where: { userId: req.userId }, orderBy: { isDefault: 'desc' } });
    res.json({ success: true, addresses });
  } catch (error) { next(error); }
});

router.post('/addresses', authenticate, async (req, res, next) => {
  try {
    const data = { ...pickAddressFields(req.body), userId: req.userId };
    const required = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'postalCode'];
    const missing = required.filter((f) => !data[f]);
    if (missing.length) throw new AppError(`Missing required address fields: ${missing.join(', ')}`, 400);
    if (data.isDefault) await req.prisma.address.updateMany({ where: { userId: req.userId }, data: { isDefault: false } });
    const address = await req.prisma.address.create({ data });
    res.status(201).json({ success: true, address });
  } catch (error) { next(error); }
});

router.put('/addresses/:id', authenticate, async (req, res, next) => {
  try {
    const data = pickAddressFields(req.body);
    if (data.isDefault) await req.prisma.address.updateMany({ where: { userId: req.userId, id: { not: req.params.id } }, data: { isDefault: false } });
    const address = await req.prisma.address.update({ where: { id: req.params.id, userId: req.userId }, data });
    res.json({ success: true, address });
  } catch (error) { next(error); }
});

router.delete('/addresses/:id', authenticate, async (req, res, next) => {
  try {
    await req.prisma.address.delete({ where: { id: req.params.id, userId: req.userId } });
    res.json({ success: true, message: 'Address deleted' });
  } catch (error) { next(error); }
});

// Wishlist routes
router.get('/wishlist', authenticate, async (req, res, next) => {
  try {
    const wishlistItems = await req.prisma.wishlistItem.findMany({
      where: { userId: req.userId },
      include: {
        product: {
          include: {
            images: { take: 1, orderBy: { sortOrder: 'asc' } },
            category: { select: { name: true, slug: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items: wishlistItems });
  } catch (error) { next(error); }
});

router.post('/wishlist', authenticate, async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    // Check if already in wishlist
    const existing = await req.prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: req.userId, productId } },
    });

    if (existing) {
      return res.json({ success: true, message: 'Already in wishlist', item: existing });
    }

    const item = await req.prisma.wishlistItem.create({
      data: { userId: req.userId, productId },
      include: {
        product: {
          include: {
            images: { take: 1, orderBy: { sortOrder: 'asc' } },
          },
        },
      },
    });
    res.status(201).json({ success: true, item });
  } catch (error) { next(error); }
});

router.delete('/wishlist/:productId', authenticate, async (req, res, next) => {
  try {
    await req.prisma.wishlistItem.delete({
      where: { userId_productId: { userId: req.userId, productId: req.params.productId } },
    });
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (error) { next(error); }
});

module.exports = router;
