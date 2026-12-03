const jwt = require('jsonwebtoken');

// Admin-allowed roles (must match Prisma Role enum)
const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MANAGER'];

// Verify JWT token for admin routes
const verifyAdminToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const decoded = require('../config/auth.config').verifyToken(token);

    const user = await req.prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated.',
      });
    }

    if (!ADMIN_ROLES.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.',
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
      });
    }
    if (['P1000', 'P1001', 'P1002', 'P1008', 'P1010', 'P1017'].includes(error.code)) {
      console.error('Admin auth error: database unreachable (', error.code, ')');
      return res.status(503).json({
        success: false,
        message: 'Database is unreachable, so your session cannot be verified. Check DATABASE_URL in backend/.env and run `npm run db:doctor`.',
        code: 'DB_UNREACHABLE',
      });
    }
    if (['P2021', 'P2022'].includes(error.code)) {
      console.error('Admin auth error: schema out of sync (', error.code, ')');
      return res.status(503).json({
        success: false,
        message: 'Schema is out of sync with the database. Run `npm run db:sync` inside backend/ to push the current schema.',
        code: 'SCHEMA_OUT_OF_SYNC',
      });
    }
    if (error instanceof TypeError) {
      console.error('Admin auth error: stale Prisma client');
      return res.status(503).json({
        success: false,
        message: 'Prisma client is out of date. Stop the backend and run `npx prisma generate`, then start it again.',
        code: 'PRISMA_CLIENT_STALE',
      });
    }
    console.error('Admin auth error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed.',
    });
  }
};

// Role-based access control
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }

    next();
  };
};

// Permission-based access control
const rolePermissions = {
  SUPER_ADMIN: ['*'], // All permissions
  ADMIN: ['*'], // All permissions
  MANAGER: [
    'dashboard:view',
    'products:view', 'products:create', 'products:edit',
    'orders:view', 'orders:update',
    'customers:view',
    'inventory:view', 'inventory:update',
    'categories:view', 'categories:create', 'categories:edit',
    'analytics:view',
    'design:view',
    'design:update',
  ],
};

const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const userPermissions = rolePermissions[req.user.role] || [];

    if (userPermissions.includes('*') || userPermissions.includes(permission)) {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: `Access denied. Missing permission: ${permission}`,
      });
    }
  };
};

module.exports = {
  verifyAdminToken,
  requireRole,
  requirePermission,
};
