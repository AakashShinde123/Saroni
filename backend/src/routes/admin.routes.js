const express = require('express');
const { Prisma } = require('@prisma/client');
const { verifyAdminToken, requirePermission } = require('../middleware/admin.middleware');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cloudinaryService = require('../services/cloudinary.service');

const router = express.Router();

// Uploads directory (created on-demand, not at startup)
const uploadsDir = path.join(process.cwd(), 'uploads', 'products');

// Helper to ensure uploads directory exists (called when needed)
const ensureUploadsDir = () => {
  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    return true;
  } catch (err) {
    console.error('Cannot create uploads directory:', err.message);
    return false;
  }
};

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Multer configuration for image uploads

// Apply admin auth to all routes
router.use(verifyAdminToken);

// ==================== DASHBOARD ====================

router.get('/dashboard/stats', requirePermission('dashboard:view'), async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // Get counts
    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      pendingOrders,
      lowStockProducts,
      monthlyOrders,
      lastMonthOrders,
    ] = await Promise.all([
      req.prisma.product.count({ where: { isActive: true } }),
      req.prisma.order.count(),
      req.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      req.prisma.order.count({ where: { status: 'PENDING' } }),
      req.prisma.product.count({ where: { stockQuantity: { lte: 10 }, isActive: true } }),
      req.prisma.order.findMany({
        where: { createdAt: { gte: startOfMonth } },
        select: { total: true },
      }),
      req.prisma.order.findMany({
        where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
        select: { total: true },
      }),
    ]);

    // Calculate revenue
    const monthlyRevenue = monthlyOrders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
    const revenueGrowth = lastMonthRevenue > 0 
      ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : 0;

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        totalCustomers,
        pendingOrders,
        lowStockProducts,
        monthlyRevenue,
        lastMonthRevenue,
        revenueGrowth,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
});

router.get('/dashboard/recent-orders', requirePermission('dashboard:view'), async (req, res) => {
  try {
    const orders = await req.prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    });

    // Add name field for frontend compatibility
    const ordersWithName = orders.map(order => ({
      ...order,
      user: order.user ? {
        ...order.user,
        name: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || order.user.email
      } : null
    }));

    res.json({ success: true, orders: ordersWithName });
  } catch (error) {
    console.error('Recent orders error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch recent orders' });
  }
});

router.get('/dashboard/low-stock', requirePermission('dashboard:view'), async (req, res) => {
  try {
    const products = await req.prisma.product.findMany({
      where: { stockQuantity: { lte: 10 }, isActive: true },
      orderBy: { stockQuantity: 'asc' },
      take: 10,
      include: { category: { select: { name: true } } },
    });

    res.json({ success: true, products });
  } catch (error) {
    console.error('Low stock error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch low stock products' });
  }
});

// ==================== PRODUCTS ====================

router.get('/products', requirePermission('products:view'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category) where.categoryId = category;
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;

    const [products, total] = await Promise.all([
      req.prisma.product.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, name: true } },
          images: { orderBy: { sortOrder: 'asc' } },
        },
      }),
      req.prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
});

router.get('/products/:id', requirePermission('products:view'), async (req, res) => {
  try {
    const product = await req.prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product' });
  }
});

router.post('/products', requirePermission('products:create'), async (req, res) => {
  try {
    const {
      name, slug, sku, description, shortDescription,
      price, mrp, categoryId, stockQuantity, lowStockThreshold,
      isActive, isFeatured, ingredients, usage, dosage, sideEffects,
      metaTitle, metaDescription, tags, imagePresentation,
    } = req.body;

    const priceValue = parseFloat(price);
    const product = await req.prisma.product.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku,
        description,
        shortDescription,
        price: priceValue,
        mrp: mrp ? parseFloat(mrp) : priceValue, // Default MRP to price if not provided
        categoryId,
        stockQuantity: parseInt(stockQuantity) || 0,
        lowStockThreshold: parseInt(lowStockThreshold) || 10,
        isActive: isActive !== false,
        isFeatured: isFeatured === true,
        ingredients,
        usage,
        dosage,
        sideEffects,
        metaTitle,
        metaDescription,
        tags: tags || [],
        ...(imagePresentation && typeof imagePresentation === 'object' ? { imagePresentation } : {}),
      },
      include: { category: true, images: true },
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    console.error('Create product error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'Product with this slug/SKU already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to create product' });
  }
});

// Field whitelist for direct product writes (security: never pass raw req.body
// into Prisma). imagePresentation carries the Admin image-presentation controls.
const PRODUCT_WRITABLE_FIELDS = [
  'name', 'slug', 'sku', 'description', 'shortDescription',
  'price', 'mrp', 'categoryId', 'stockQuantity', 'lowStockThreshold',
  'isActive', 'isFeatured', 'ingredients', 'usage', 'dosage', 'sideEffects',
  'metaTitle', 'metaDescription', 'tags', 'imagePresentation',
];

function pickWritableProductFields(body) {
  const out = {};
  for (const key of PRODUCT_WRITABLE_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

router.put('/products/:id', requirePermission('products:edit'), async (req, res) => {
  try {
    const { id } = req.params;
    const data = pickWritableProductFields(req.body);

    if (data.imagePresentation !== undefined && (data.imagePresentation === null || typeof data.imagePresentation === 'object')) {
      data.imagePresentation = data.imagePresentation === null ? Prisma.JsonNull : data.imagePresentation;
    }

    if (data.price) data.price = parseFloat(data.price);
    if (data.mrp) data.mrp = parseFloat(data.mrp);
    if (data.stockQuantity) data.stockQuantity = parseInt(data.stockQuantity);
    if (data.lowStockThreshold) data.lowStockThreshold = parseInt(data.lowStockThreshold);

    const product = await req.prisma.product.update({
      where: { id },
      data,
      include: { category: true, images: true },
    });

    res.json({ success: true, product });
  } catch (error) {
    console.error('Update product error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(500).json({ success: false, message: 'Failed to update product' });
  }
});

router.delete('/products/:id', requirePermission('products:delete'), async (req, res) => {
  try {
    await req.prisma.product.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(500).json({ success: false, message: 'Failed to delete product' });
  }
});

// Product Images
router.post('/products/:id/images', requirePermission('products:edit'), upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { url, alt, sortOrder } = req.body;

    let imageUrl = url;

    // If file uploaded
    if (req.file) {
      if (cloudinaryService.isConfigured()) {
        // Upload to Cloudinary
        const result = await cloudinaryService.uploadBuffer(req.file.buffer, {
          folder: 'welnaceuticals/products',
        });
        imageUrl = result.secure_url;
      } else if (process.env.NODE_ENV !== 'production' && ensureUploadsDir()) {
        // Local development fallback when Cloudinary is not configured
        const ext = path.extname(req.file.originalname) || '.jpg';
        const filename = `${id}-${crypto.randomBytes(8).toString('hex')}${ext}`;
        const filepath = path.join(uploadsDir, filename);

        fs.writeFileSync(filepath, req.file.buffer);

        const baseUrl = (
          process.env.BACKEND_URL
          || process.env.API_URL
          || process.env.APP_URL
          || `${req.protocol}://${req.get('host')}`
        ).replace(/\/+$/, '');
        imageUrl = `${baseUrl}/uploads/products/${filename}`;
      } else {
        return res.status(500).json({
          success: false,
          message: 'Image upload requires Cloudinary configuration. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
        });
      }
    }

    if (!imageUrl) {
      return res.status(400).json({ success: false, message: 'Image URL or file required' });
    }

    const image = await req.prisma.productImage.create({
      data: {
        productId: id,
        url: imageUrl,
        alt: alt || '',
        sortOrder: parseInt(sortOrder) || 0,
      },
    });

    res.status(201).json({ success: true, image });
  } catch (error) {
    console.error('Add image error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to add image' });
  }
});

router.delete('/products/:productId/images/:imageId', requirePermission('products:edit'), async (req, res) => {
  try {
    const existing = await req.prisma.productImage.findUnique({
      where: { id: req.params.imageId },
    });
    if (existing?.url) {
      await cloudinaryService.deleteByUrl(existing.url);
    }
    await req.prisma.productImage.delete({ where: { id: req.params.imageId } });
    res.json({ success: true, message: 'Image deleted' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete image' });
  }
});

// Set image as primary
router.put('/products/:productId/images/:imageId/primary', requirePermission('products:edit'), async (req, res) => {
  try {
    const { productId, imageId } = req.params;

    // First, unset all images as primary for this product
    await req.prisma.productImage.updateMany({
      where: { productId },
      data: { isPrimary: false }
    });

    // Then set the selected image as primary
    const image = await req.prisma.productImage.update({
      where: { id: imageId },
      data: { isPrimary: true, sortOrder: 0 }
    });

    res.json({ success: true, image, message: 'Primary image updated' });
  } catch (error) {
    console.error('Set primary image error:', error);
    res.status(500).json({ success: false, message: 'Failed to set primary image' });
  }
});

// Reorder product images
router.put('/products/:productId/images/reorder', requirePermission('products:edit'), async (req, res) => {
  try {
    const { productId } = req.params;
    const { imageIds } = req.body;

    if (!imageIds || !Array.isArray(imageIds)) {
      return res.status(400).json({ success: false, message: 'imageIds array required' });
    }

    // Update sort order for each image
    const updates = imageIds.map((imageId, index) =>
      req.prisma.productImage.update({
        where: { id: imageId },
        data: {
          sortOrder: index,
          isPrimary: index === 0 // First image is always primary
        }
      })
    );

    await req.prisma.$transaction(updates);

    res.json({ success: true, message: 'Images reordered successfully' });
  } catch (error) {
    console.error('Reorder images error:', error);
    res.status(500).json({ success: false, message: 'Failed to reorder images' });
  }
});

// Bulk product operations
router.post('/products/bulk-update', requirePermission('products:edit'), async (req, res) => {
  try {
    const { productIds, action, data } = req.body;

    if (!productIds?.length) {
      return res.status(400).json({ success: false, message: 'No products selected' });
    }

    let result;
    switch (action) {
      case 'activate':
        result = await req.prisma.product.updateMany({
          where: { id: { in: productIds } },
          data: { isActive: true },
        });
        break;
      case 'deactivate':
        result = await req.prisma.product.updateMany({
          where: { id: { in: productIds } },
          data: { isActive: false },
        });
        break;
      case 'delete':
        result = await req.prisma.product.deleteMany({
          where: { id: { in: productIds } },
        });
        break;
      case 'update-category':
        result = await req.prisma.product.updateMany({
          where: { id: { in: productIds } },
          data: { categoryId: data.categoryId },
        });
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    res.json({ success: true, affected: result.count });
  } catch (error) {
    console.error('Bulk update error:', error);
    res.status(500).json({ success: false, message: 'Bulk operation failed' });
  }
});

// ==================== ORDERS ====================

router.get('/orders', requirePermission('orders:view'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search, startDate, endDate } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { phone: { contains: search, mode: 'insensitive' } } },
      ];
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [orders, total] = await Promise.all([
      req.prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { firstName: true, lastName: true, email: true, phone: true } },
          items: {
            include: { product: { select: { name: true, images: { take: 1 } } } },
          },
        },
      }),
      req.prisma.order.count({ where }),
    ]);

    // Add name field for frontend compatibility
    const ordersWithName = orders.map(order => ({
      ...order,
      user: order.user ? {
        ...order.user,
        name: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || order.user.email
      } : null
    }));

    res.json({
      success: true,
      orders: ordersWithName,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

router.get('/orders/:id', requirePermission('orders:view'), async (req, res) => {
  try {
    const order = await req.prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        items: {
          include: { product: { include: { images: { take: 1 } } } },
        },
        statusHistory: { orderBy: { createdAt: 'desc' } },
        shippingAddress: true,
      },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Add name field for frontend compatibility
    const orderWithName = {
      ...order,
      user: order.user ? {
        ...order.user,
        name: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || order.user.email
      } : null
    };

    res.json({ success: true, order: orderWithName });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
});

router.put('/orders/:id/status', requirePermission('orders:update'), async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await req.prisma.order.update({
      where: { id: req.params.id },
      data: {
        status,
        statusHistory: {
          create: {
            status,
            note: note || `Status changed to ${status}`,
            changedBy: req.user?.firstName ? `${req.user.firstName} ${req.user.lastName || ''}`.trim() : req.user?.email || 'Admin',
          },
        },
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });

    // Add name field for frontend compatibility
    const orderWithName = {
      ...order,
      user: order.user ? {
        ...order.user,
        name: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || order.user.email
      } : null
    };

    res.json({ success: true, order: orderWithName });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update order status' });
  }
});

// ==================== CUSTOMERS ====================

// Customer stats
router.get('/customers/stats', requirePermission('customers:view'), async (req, res) => {
  try {
    const [total, active, inactive] = await Promise.all([
      req.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      req.prisma.user.count({ where: { role: 'CUSTOMER', isActive: true } }),
      req.prisma.user.count({ where: { role: 'CUSTOMER', isActive: false } }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        active,
        inactive,
        blocked: 0 // Can be implemented with a 'status' field later
      }
    });
  } catch (error) {
    console.error('Get customer stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch customer stats' });
  }
});

router.get('/customers', requirePermission('customers:view'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { role: 'CUSTOMER' };
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }
    // Handle status filter
    if (status === 'ACTIVE' || status === 'active') where.isActive = true;
    if (status === 'INACTIVE' || status === 'inactive') where.isActive = false;

    const [customers, total] = await Promise.all([
      req.prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
          _count: { select: { orders: true } },
          orders: {
            select: { total: true },
          },
        },
      }),
      req.prisma.user.count({ where }),
    ]);

    // Transform for frontend compatibility
    const customersWithName = customers.map(customer => {
      const totalSpent = customer.orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
      return {
        id: customer.id,
        name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email || 'Unknown',
        email: customer.email || '',
        phone: customer.phone || '',
        status: customer.isActive ? 'ACTIVE' : 'INACTIVE',
        totalOrders: customer._count.orders,
        totalSpent,
        createdAt: customer.createdAt,
        lastOrderAt: null,
      };
    });

    res.json({
      success: true,
      data: {
        customers: customersWithName,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch customers' });
  }
});

router.get('/customers/:id', requirePermission('customers:view'), async (req, res) => {
  try {
    const customer = await req.prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        lastLoginAt: true,
        addresses: true,
        orders: {
          select: { total: true },
        },
      },
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const totalSpent = customer.orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);

    // Transform for frontend compatibility
    const customerData = {
      id: customer.id,
      name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email || 'Unknown',
      email: customer.email || '',
      phone: customer.phone || '',
      status: customer.isActive ? 'ACTIVE' : 'INACTIVE',
      totalOrders: customer.orders.length,
      totalSpent,
      createdAt: customer.createdAt,
      lastOrderAt: null,
      addresses: customer.addresses.map(addr => ({
        id: addr.id,
        type: addr.type,
        line1: addr.addressLine1,
        line2: addr.addressLine2,
        city: addr.city,
        state: addr.state,
        pincode: addr.postalCode,
        isDefault: addr.isDefault,
      })),
    };

    res.json({ success: true, data: customerData });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch customer' });
  }
});

// Get customer orders
router.get('/customers/:id/orders', requirePermission('customers:view'), async (req, res) => {
  try {
    const orders = await req.prisma.order.findMany({
      where: { userId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        items: { select: { id: true } },
      },
    });

    const formattedOrders = orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      total: order.total,
      itemCount: order.items.length,
      createdAt: order.createdAt,
    }));

    res.json({ success: true, data: formattedOrders });
  } catch (error) {
    console.error('Get customer orders error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch customer orders' });
  }
});

router.put('/customers/:id/status', requirePermission('customers:edit'), async (req, res) => {
  try {
    const { status, isActive: isActiveParam } = req.body;

    // Support both status string and isActive boolean
    let isActive = isActiveParam;
    if (status !== undefined) {
      isActive = status === 'ACTIVE';
    }

    const customer = await req.prisma.user.update({
      where: { id: req.params.id },
      data: { isActive },
      select: { id: true, firstName: true, lastName: true, email: true, isActive: true },
    });

    res.json({
      success: true,
      customer: {
        ...customer,
        name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email,
        status: customer.isActive ? 'ACTIVE' : 'INACTIVE',
      }
    });
  } catch (error) {
    console.error('Update customer status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update customer status' });
  }
});

// ==================== INVENTORY ====================

router.get('/inventory', requirePermission('inventory:view'), async (req, res) => {
  try {
    const { page = 1, limit = 50, filter, category } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { isActive: true };
    if (filter === 'low') where.stockQuantity = { lte: req.prisma.raw('low_stock_threshold') };
    if (filter === 'out') where.stockQuantity = 0;
    if (category) where.categoryId = category;

    const [products, total] = await Promise.all([
      req.prisma.product.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { stockQuantity: 'asc' },
        select: {
          id: true,
          name: true,
          sku: true,
          stockQuantity: true,
          lowStockThreshold: true,
          price: true,
          category: { select: { name: true } },
        },
      }),
      req.prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch inventory' });
  }
});

router.put('/inventory/:id', requirePermission('inventory:update'), async (req, res) => {
  try {
    const { stockQuantity, lowStockThreshold } = req.body;

    const product = await req.prisma.product.update({
      where: { id: req.params.id },
      data: {
        stockQuantity: parseInt(stockQuantity),
        lowStockThreshold: lowStockThreshold ? parseInt(lowStockThreshold) : undefined,
      },
      select: {
        id: true,
        name: true,
        sku: true,
        stockQuantity: true,
        lowStockThreshold: true,
      },
    });

    res.json({ success: true, product });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to update inventory' });
  }
});

router.post('/inventory/bulk-update', requirePermission('inventory:update'), async (req, res) => {
  try {
    const { updates } = req.body; // [{ id, stockQuantity }]

    const results = await Promise.all(
      updates.map(({ id, stockQuantity }) =>
        req.prisma.product.update({
          where: { id },
          data: { stockQuantity: parseInt(stockQuantity) },
        })
      )
    );

    res.json({ success: true, updated: results.length });
  } catch (error) {
    console.error('Bulk inventory update error:', error);
    res.status(500).json({ success: false, message: 'Bulk update failed' });
  }
});

// ==================== CATEGORIES ====================

router.get('/categories', requirePermission('categories:view'), async (req, res) => {
  try {
    const categories = await req.prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: { select: { products: true } },
        parent: { select: { id: true, name: true } },
      },
    });

    // Build flat list with additional info
    const flat = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      parentId: cat.parentId,
      parentName: cat.parent?.name || null,
      productCount: cat._count?.products || 0,
      isActive: cat.isActive,
      sortOrder: cat.sortOrder,
    }));

    // Build tree structure
    const buildTree = (items, parentId = null) => {
      return items
        .filter(item => item.parentId === parentId)
        .map(item => ({
          ...item,
          children: buildTree(items, item.id)
        }));
    };

    const tree = buildTree(flat);

    res.json({ success: true, categories: flat, data: { categories: flat, flat, tree } });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
});

router.post('/categories', requirePermission('categories:create'), async (req, res) => {
  try {
    const { name, slug, description, parentId, image, sortOrder, isActive } = req.body;

    const category = await req.prisma.category.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        parentId,
        image,
        sortOrder: parseInt(sortOrder) || 0,
        isActive: isActive !== false,
      },
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    console.error('Create category error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'Category with this slug already exists' });
    }
    res.status(500).json({ success: false, message: 'Failed to create category' });
  }
});

router.put('/categories/:id', requirePermission('categories:edit'), async (req, res) => {
  try {
    const category = await req.prisma.category.update({
      where: { id: req.params.id },
      data: req.body,
    });

    res.json({ success: true, category });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ success: false, message: 'Failed to update category' });
  }
});

router.delete('/categories/:id', requirePermission('categories:delete'), async (req, res) => {
  try {
    // Check if category has products
    const productCount = await req.prisma.product.count({ where: { categoryId: req.params.id } });
    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${productCount} products. Move or delete products first.`,
      });
    }

    await req.prisma.category.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete category' });
  }
});

// ==================== ANALYTICS ====================

// Analytics overview KPIs (period-over-period growth)
// GET /admin/analytics/overview?period=7d|30d|90d|1y
router.get('/analytics/overview', requirePermission('analytics:view'), async (req, res) => {
  try {
    const period = ['7d', '30d', '90d', '1y'].includes(req.query.period) ? req.query.period : '30d';
    const days = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }[period];

    const now = new Date();
    const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const prevStart = new Date(now.getTime() - 2 * days * 24 * 60 * 60 * 1000);

    const paidStatuses = ['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

    const [curAgg, prevAgg, curOrders, prevOrders, curCustomers, prevCustomers] = await Promise.all([
      req.prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: periodStart }, status: { in: paidStatuses } } }),
      req.prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: prevStart, lt: periodStart }, status: { in: paidStatuses } } }),
      req.prisma.order.count({ where: { createdAt: { gte: periodStart }, status: { in: paidStatuses } } }),
      req.prisma.order.count({ where: { createdAt: { gte: prevStart, lt: periodStart }, status: { in: paidStatuses } } }),
      req.prisma.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: periodStart } } }),
      req.prisma.user.count({ where: { role: 'CUSTOMER', createdAt: { gte: prevStart, lt: periodStart } } }),
    ]);

    const pct = (current, previous) => (previous > 0 ? ((current - previous) / previous * 100) : current > 0 ? 100 : 0);

    const totalRevenue = parseFloat(curAgg._sum.total || 0);
    const prevRevenue = parseFloat(prevAgg._sum.total || 0);
    const averageOrderValue = curOrders > 0 ? totalRevenue / curOrders : 0;
    const prevAov = prevOrders > 0 ? prevRevenue / prevOrders : 0;

    res.json({
      success: true,
      overview: {
        totalRevenue,
        revenueGrowth: pct(totalRevenue, prevRevenue),
        totalOrders: curOrders,
        ordersGrowth: pct(curOrders, prevOrders),
        averageOrderValue,
        aovGrowth: pct(averageOrderValue, prevAov),
        newCustomers: curCustomers,
        customerGrowth: pct(curCustomers, prevCustomers),
      },
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics overview' });
  }
});

router.get('/analytics/sales', requirePermission('analytics:view'), async (req, res) => {
  try {
    const { period = '30days' } = req.query;
    
    let startDate;
    switch (period) {
      case '7days': startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); break;
      case '30days': startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); break;
      case '90days': startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); break;
      case '1year': startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000); break;
      default: startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const orders = await req.prisma.order.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true, total: true, status: true },
      orderBy: { createdAt: 'asc' },
    });

    // Group by date
    const salesByDate = orders.reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = { date, revenue: 0, orders: 0 };
      acc[date].revenue += order.total || 0;
      acc[date].orders += 1;
      return acc;
    }, {});

    const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    res.json({
      success: true,
      analytics: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        salesByDate: Object.values(salesByDate),
      },
    });
  } catch (error) {
    console.error('Sales analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch sales analytics' });
  }
});

router.get('/analytics/top-products', requirePermission('analytics:view'), async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const topProducts = await req.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, price: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: parseInt(limit),
    });

    const productIds = topProducts.map(p => p.productId);
    const products = await req.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, images: { take: 1 } },
    });

    const result = topProducts.map(tp => {
      const product = products.find(p => p.id === tp.productId);
      return {
        productId: tp.productId,
        name: product?.name || 'Unknown',
        image: product?.images?.[0]?.url,
        totalQuantity: tp._sum.quantity,
        totalRevenue: tp._sum.price,
      };
    });

    res.json({ success: true, topProducts: result });
  } catch (error) {
    console.error('Top products analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch top products' });
  }
});

router.get('/analytics/categories', requirePermission('analytics:view'), async (req, res) => {
  try {
    const categories = await req.prisma.category.findMany({
      include: {
        products: {
          select: {
            orderItems: { select: { quantity: true, price: true } },
          },
        },
      },
    });

    const categoryStats = categories.map(cat => {
      const allItems = cat.products.flatMap(p => p.orderItems);
      return {
        id: cat.id,
        name: cat.name,
        productCount: cat.products.length,
        totalSold: allItems.reduce((sum, i) => sum + i.quantity, 0),
        totalRevenue: allItems.reduce((sum, i) => sum + (i.price * i.quantity), 0),
      };
    });

    res.json({ success: true, categories: categoryStats });
  } catch (error) {
    console.error('Category analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch category analytics' });
  }
});

// ==================== SETTINGS ====================

router.get('/settings', requirePermission('settings:view'), async (req, res) => {
  try {
    const settings = await req.prisma.setting.findMany();
    const settingsObj = settings.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {});

    res.json({ success: true, settings: settingsObj });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch settings' });
  }
});

router.put('/settings', requirePermission('settings:edit'), async (req, res) => {
  try {
    const updates = Object.entries(req.body);

    await Promise.all(
      updates.map(([key, value]) =>
        req.prisma.setting.upsert({
          where: { key },
          create: { key, value: String(value) },
          update: { value: String(value) },
        })
      )
    );

    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to update settings' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// REVIEW MODERATION (master re-audit gap #1: reviews were permanently invisible
// because nothing ever set isApproved=true). Full moderation pipeline.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/reviews', requirePermission('products:view'), async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const where = {};
    if (status === 'pending') where.isApproved = false;
    if (status === 'approved') where.isApproved = true;
    const [reviews, total] = await Promise.all([
      req.prisma.review.findMany({
        where,
        include: {
          product: { select: { name: true, slug: true } },
          user: { select: { firstName: true, lastName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      req.prisma.review.count({ where }),
    ]);
    res.json({ success: true, reviews, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    console.error('Admin reviews error:', error);
    res.status(500).json({ success: false, message: 'Failed to load reviews' });
  }
});

router.put('/reviews/:id/approve', requirePermission('products:edit'), async (req, res) => {
  try {
    const review = await req.prisma.review.update({ where: { id: req.params.id }, data: { isApproved: true } });
    res.json({ success: true, review });
  } catch (error) {
    console.error('Approve review error:', error);
    res.status(500).json({ success: false, message: 'Failed to approve review' });
  }
});

router.put('/reviews/:id/reject', requirePermission('products:edit'), async (req, res) => {
  try {
    const review = await req.prisma.review.update({ where: { id: req.params.id }, data: { isApproved: false } });
    res.json({ success: true, review });
  } catch (error) {
    console.error('Reject review error:', error);
    res.status(500).json({ success: false, message: 'Failed to reject review' });
  }
});

router.delete('/reviews/:id', requirePermission('products:delete'), async (req, res) => {
  try {
    await req.prisma.review.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete review' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// COUPON MANAGEMENT (master re-audit gap #2: Coupon model + checkout validation
// existed but there was no way to create a coupon anywhere).
// ─────────────────────────────────────────────────────────────────────────────
const COUPON_FIELDS = [
  'code', 'description', 'type', 'value', 'minOrderAmount', 'maxDiscount',
  'usageLimit', 'perUserLimit', 'validFrom', 'validUntil', 'isActive',
  'applicableCategories', 'applicableProducts',
];

function pickCouponFields(body = {}) {
  const out = {};
  for (const key of COUPON_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  if (out.code) out.code = String(out.code).trim().toUpperCase();
  for (const key of ['value', 'minOrderAmount', 'maxDiscount']) {
    if (out[key] !== undefined && out[key] !== null && out[key] !== '') {
      out[key] = parseFloat(out[key]);
    } else if (out[key] === '') { out[key] = null; }
  }
  for (const key of ['usageLimit', 'perUserLimit']) {
    if (out[key] !== undefined && out[key] !== null && out[key] !== '') {
      out[key] = parseInt(out[key]);
    } else if (out[key] === '') { out[key] = null; }
  }
  for (const key of ['validFrom', 'validUntil']) {
    if (out[key]) { const d = new Date(out[key]); if (Number.isNaN(d.getTime())) return { error: `Invalid ${key}` }; out[key] = d; }
  }
  // Schema enum (CouponType) is PERCENTAGE | FIXED | FREE_SHIPPING — the order
  // engine keys off 'PERCENTAGE'. Accept the schema values and map legacy
  // aliases so older UI payloads still work.
  if (out.type !== undefined) {
    const t = { PERCENT: 'PERCENTAGE', FLAT: 'FIXED' }[out.type] || out.type;
    if (!['PERCENTAGE', 'FIXED', 'FREE_SHIPPING'].includes(t)) return { error: 'type must be PERCENTAGE, FIXED or FREE_SHIPPING' };
    out.type = t;
  }
  return { data: out };
}

router.get('/coupons', requirePermission('products:view'), async (req, res) => {
  try {
    const coupons = await req.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
    res.json({ success: true, coupons });
  } catch (error) {
    console.error('Admin coupons error:', error);
    res.status(500).json({ success: false, message: 'Failed to load coupons' });
  }
});

router.post('/coupons', requirePermission('products:create'), async (req, res) => {
  try {
    const { data, error } = pickCouponFields(req.body);
    if (error) return res.status(400).json({ success: false, message: error });
    if (!data.code || data.value === undefined || data.value === null) {
      return res.status(400).json({ success: false, message: 'Code and value are required' });
    }
    if (!data.validFrom || !data.validUntil) {
      return res.status(400).json({ success: false, message: 'validFrom and validUntil are required' });
    }
    const coupon = await req.prisma.coupon.create({ data });
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    console.error('Create coupon error:', error);
    if (error.code === 'P2002') return res.status(400).json({ success: false, message: 'Coupon code already exists' });
    res.status(500).json({ success: false, message: 'Failed to create coupon' });
  }
});

router.put('/coupons/:id', requirePermission('products:edit'), async (req, res) => {
  try {
    const { data, error } = pickCouponFields(req.body);
    if (error) return res.status(400).json({ success: false, message: error });
    const coupon = await req.prisma.coupon.update({ where: { id: req.params.id }, data });
    res.json({ success: true, coupon });
  } catch (error) {
    console.error('Update coupon error:', error);
    if (error.code === 'P2025') return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.status(500).json({ success: false, message: 'Failed to update coupon' });
  }
});

router.delete('/coupons/:id', requirePermission('products:delete'), async (req, res) => {
  try {
    await req.prisma.coupon.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    console.error('Delete coupon error:', error);
    if (error.code === 'P2025') return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.status(500).json({ success: false, message: 'Failed to delete coupon' });
  }
});

module.exports = router;
