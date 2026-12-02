const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');

const PERMISSIONS = {
  'dashboard:view': ['SUPPORT_AGENT', 'WAREHOUSE_STAFF', 'SALES_REP', 'MARKETING_MANAGER', 'WAREHOUSE_MANAGER', 'ACCOUNTANT', 'SALES_LEAD', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'products:view': ['SUPPORT_AGENT', 'SALES_REP', 'MARKETING_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'products:create': ['MARKETING_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'products:update': ['MARKETING_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'products:delete': ['ADMIN', 'SUPER_ADMIN'],
  'orders:view': ['SUPPORT_AGENT', 'SALES_REP', 'WAREHOUSE_STAFF', 'WAREHOUSE_MANAGER', 'SALES_LEAD', 'ACCOUNTANT', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'orders:update': ['SUPPORT_AGENT', 'WAREHOUSE_STAFF', 'WAREHOUSE_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'users:view': ['MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'users:create': ['ADMIN', 'SUPER_ADMIN'],
  'users:delete': ['SUPER_ADMIN'],
  'returns:view': ['SUPPORT_AGENT', 'WAREHOUSE_STAFF', 'WAREHOUSE_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'returns:update': ['SUPPORT_AGENT', 'WAREHOUSE_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'support:view': ['SUPPORT_AGENT', 'SALES_REP', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'support:update': ['SUPPORT_AGENT', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  // Promotions / CMS campaigns / floating video ads (spec V2 §5/§7)
  'cms:manage': ['MARKETING_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
  'coupons:manage': ['MARKETING_MANAGER', 'MANAGER', 'ADMIN', 'SUPER_ADMIN'],
};

const authenticate = async (req, res, next) => {
  try {
    let token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.accessToken;
    if (!token) throw new AppError('Authentication required', 401);
    
    const decoded = require('../config/auth.config').verifyToken(token);
    const user = await req.prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, phone: true, firstName: true, lastName: true, role: true, isActive: true, customPermissions: true, deniedPermissions: true }
    });
    
    if (!user || !user.isActive) throw new AppError('User not found or inactive', 401);
    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired token', 401));
    }
    next(error);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    let token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.accessToken;
    if (token) {
      const decoded = require('../config/auth.config').verifyToken(token);
      const user = await req.prisma.user.findUnique({ where: { id: decoded.userId } });
      if (user?.isActive) { req.user = user; req.userId = user.id; }
    }
  } catch {}
  next();
};

const hasPermission = (user, permission) => {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.deniedPermissions?.includes(permission)) return false;
  if (user.customPermissions?.includes(permission)) return true;
  return PERMISSIONS[permission]?.includes(user.role) || false;
};

const requirePermission = (...permissions) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));
  if (!permissions.some(p => hasPermission(req.user, p))) return next(new AppError('Permission denied', 403));
  next();
};

const staffOnly = (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));
  if (req.user.role === 'CUSTOMER') return next(new AppError('Staff access required', 403));
  next();
};
const authorize = (allowedRoles) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));
  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('Access denied. Insufficient role permissions.', 403));
  }
  next();
};
module.exports = { authenticate, optionalAuth, requirePermission, staffOnly, hasPermission, authorize };
