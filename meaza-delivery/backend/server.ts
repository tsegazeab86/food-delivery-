import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  computeLoyaltySummary,
  createOrderOnServer,
  evaluatePromo,
  hashPassword,
  sanitizeUser,
  saveStore,
  signAccessToken,
  store,
  updateOrderStatusOnServer,
  verifyAccessToken,
  verifyPassword,
} from './store';
import type { OrderStatus, Restaurant, RiderProfile, UserRole } from '../frontend/src/types/quickbite';
import { calculateLoyaltyDiscountETB, getMaxRedeemablePoints } from '../frontend/src/utils/loyalty';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface AuthedRequest extends Request {
  authUser?: { sub: string; role: UserRole; email: string };
}

function attachAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifyAccessToken(token);
    if (verified) {
      req.authUser = verified;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

function requireRole(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this role.' });
      return;
    }
    next();
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use('/api', attachAuth);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'quickbite-web',
      databaseConnected: true,
      storageMode: 'express-json-store',
    });
  });

  // Bootstrap full initial storefront & workspace state from real server store
  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      users: store.users.map(sanitizeUser),
      categories: store.categories,
      restaurants: store.restaurants,
      menuItems: store.menuItems,
      orders: store.orders,
      reviews: store.reviews,
      promos: store.promos,
      riders: store.riders,
      savedAddresses: store.savedAddresses,
      notifications: store.notifications,
      loyalty: computeLoyaltySummary(),
      partnerApplications: store.partnerApplications,
      supportInquiries: store.supportInquiries,
      favoriteRestaurantIds: store.favoriteRestaurantIds,
      favoriteMenuItemIds: store.favoriteMenuItemIds,
    });
  });

  // Auth endpoints
  app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, address, password } = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      password?: string;
    };

    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const created = {
      id: `user-cust-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: (phone || '+251 911 000 000').trim(),
      role: 'customer' as UserRole,
      address: (address || 'Addis Ababa').trim(),
      status: 'Active' as const,
      joinedAt: new Date().toISOString().slice(0, 10),
      passwordHash: hashPassword(password),
    };

    store.users.unshift(created);
    saveStore();
    const publicUser = sanitizeUser(created);
    const accessToken = signAccessToken(publicUser);
    res.status(201).json({
      user: publicUser,
      accessToken,
      isPreviewSession: false,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const matched = store.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({
        error: 'Invalid email or password. Register a new account or select a role preview below.',
      });
      return;
    }
    if (matched.status === 'Suspended') {
      res.status(403).json({ error: 'This account is currently suspended.' });
      return;
    }
    const publicUser = sanitizeUser(matched);
    const accessToken = signAccessToken(publicUser);
    res.json({
      user: publicUser,
      accessToken,
      isPreviewSession: false,
    });
  });

  app.post('/api/auth/preview', (req, res) => {
    const { role } = req.body as { role?: UserRole };
    const targetRole: UserRole = role || 'customer';
    const matched = store.users.find((u) => u.role === targetRole) || store.users[0];
    const publicUser = sanitizeUser(matched);
    const accessToken = signAccessToken(publicUser);
    res.json({
      user: publicUser,
      accessToken,
      isPreviewSession: true,
    });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body as { email?: string };
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    res.json({
      message: `Password recovery token prepared for ${email.trim()}.`,
    });
  });

  app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const user = store.users.find((u) => u.id === req.authUser?.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { name, phone, address } = req.body as {
      name?: string;
      phone?: string;
      address?: string;
    };
    if (name && name.trim().length >= 2) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (address !== undefined) user.address = address.trim();
    saveStore();
    res.json({ user: sanitizeUser(user) });
  });

  // Storefront Catalog
  app.get('/api/restaurants', (_req, res) => {
    res.json({
      restaurants: store.restaurants,
      categories: store.categories,
      menuItems: store.menuItems,
    });
  });

  // Favorites sync
  app.post('/api/favorites/toggle', (req, res) => {
    const { kind, id } = req.body as { kind?: 'restaurant' | 'menuItem'; id?: string };
    if (!id || (kind !== 'restaurant' && kind !== 'menuItem')) {
      res.status(400).json({ error: 'Invalid favorite target.' });
      return;
    }
    if (kind === 'restaurant') {
      const exists = store.favoriteRestaurantIds.includes(id);
      store.favoriteRestaurantIds = exists
        ? store.favoriteRestaurantIds.filter((x) => x !== id)
        : [...store.favoriteRestaurantIds, id];
    } else {
      const exists = store.favoriteMenuItemIds.includes(id);
      store.favoriteMenuItemIds = exists
        ? store.favoriteMenuItemIds.filter((x) => x !== id)
        : [...store.favoriteMenuItemIds, id];
    }
    saveStore();
    res.json({
      favoriteRestaurantIds: store.favoriteRestaurantIds,
      favoriteMenuItemIds: store.favoriteMenuItemIds,
    });
  });

  // Promos & Loyalty
  app.post('/api/promos/validate', (req, res) => {
    const { code, subtotal } = req.body as { code?: string; subtotal?: number };
    const sub = Number(subtotal) || 0;
    const normalized = (code || '').trim().toUpperCase();
    const match = store.promos.find((p) => p.code === normalized);
    if (!match) {
      res.status(404).json({ valid: false, error: 'Promo code not found.' });
      return;
    }
    if (sub > 0 && sub < match.minOrder) {
      res.status(400).json({
        valid: false,
        error: `Minimum subtotal of ${match.minOrder} ETB required.`,
      });
      return;
    }
    const evaluated = evaluatePromo(normalized, sub, 75);
    res.json({ valid: true, promo: match, discountEtb: evaluated.discount });
  });

  app.get('/api/loyalty', (_req, res) => {
    res.json(computeLoyaltySummary());
  });

  app.post('/api/loyalty/redeem', (req, res) => {
    const { points, subtotal } = req.body as { points?: number; subtotal?: number };
    const summary = computeLoyaltySummary();
    const maxPts = getMaxRedeemablePoints(summary.balance, Number(subtotal) || 0);
    const requested = Math.max(0, Math.floor(Number(points) || 0));
    const applied = Math.floor(Math.min(requested, maxPts) / 2) * 2;
    res.json({
      valid: requested <= maxPts,
      appliedPoints: applied,
      discountEtb: calculateLoyaltyDiscountETB(applied),
      maxRedeemablePoints: maxPts,
    });
  });

  // Orders (Server-authoritative pricing & loyalty update)
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const {
      customerName,
      customerPhone,
      restaurantId,
      deliveryAddress,
      deliveryInstructions,
      paymentMethodLabel,
      promoCode,
      redeemedPoints,
      items,
    } = req.body as {
      customerName?: string;
      customerPhone?: string;
      restaurantId?: string;
      deliveryAddress?: string;
      deliveryInstructions?: string;
      paymentMethodLabel?: string;
      promoCode?: string;
      redeemedPoints?: number;
      items?: { menuItemId: string; quantity: number; note?: string }[];
    };

    if (!restaurantId || !deliveryAddress || !items?.length) {
      res.status(400).json({ error: 'Restaurant, delivery address, and items are required.' });
      return;
    }

    const result = createOrderOnServer({
      customerId: req.authUser?.sub || 'guest-preview',
      customerName: customerName || 'QuickBite Guest',
      customerPhone: customerPhone || '+251 911 000 000',
      restaurantId,
      deliveryAddress,
      deliveryInstructions,
      paymentMethodLabel: paymentMethodLabel || 'Cash on Delivery',
      promoCode,
      redeemedPoints,
      items,
    });

    if (!result.ok || !result.order) {
      res.status(400).json({ error: result.error || 'Could not place order.' });
      return;
    }

    res.status(201).json({
      order: result.order,
      loyalty: result.loyalty,
    });
  });

  // Reviews
  app.post('/api/reviews', (req, res) => {
    const { restaurantId, orderId, customerName, rating, comment } = req.body as {
      restaurantId?: string;
      orderId?: string;
      customerName?: string;
      rating?: number;
      comment?: string;
    };
    if (!restaurantId || !comment || comment.trim().length < 2) {
      res.status(400).json({ error: 'Restaurant and comment are required.' });
      return;
    }
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    const review = {
      id: `rev-${Date.now()}`,
      restaurantId,
      orderId,
      customerName: (customerName || 'Guest Diner').trim(),
      rating: cleanRating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);

    const rest = store.restaurants.find((r) => r.id === restaurantId);
    if (rest) {
      const nextCount = rest.reviewCount + 1;
      rest.rating = Number(((rest.rating * rest.reviewCount + cleanRating) / nextCount).toFixed(1));
      rest.reviewCount = nextCount;
    }
    saveStore();
    res.status(201).json({ review, restaurant: rest });
  });

  // Saved Addresses
  app.post('/api/addresses', (req, res) => {
    const { label, customLabel, street, instructions, isDefault } = req.body as {
      label?: 'Home' | 'Work' | 'Campus' | 'Other';
      customLabel?: string;
      street?: string;
      instructions?: string;
      isDefault?: boolean;
    };
    if (!street || street.trim().length < 4) {
      res.status(400).json({ error: 'Street address is required.' });
      return;
    }
    const makeDefault = Boolean(isDefault) || store.savedAddresses.length === 0;
    if (makeDefault) {
      store.savedAddresses = store.savedAddresses.map((a) => ({ ...a, isDefault: false }));
    }
    const created = {
      id: `addr-${Date.now()}`,
      label: label || 'Home',
      customLabel: customLabel?.trim() || undefined,
      street: street.trim(),
      instructions: instructions?.trim() || undefined,
      isDefault: makeDefault,
    };
    store.savedAddresses.unshift(created);
    saveStore();
    res.status(201).json({ address: created });
  });

  app.delete('/api/addresses/:id', (req, res) => {
    store.savedAddresses = store.savedAddresses.filter((a) => a.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.patch('/api/addresses/:id/default', (req, res) => {
    store.savedAddresses = store.savedAddresses.map((a) => ({
      ...a,
      isDefault: a.id === req.params.id,
    }));
    saveStore();
    res.json({ savedAddresses: store.savedAddresses });
  });

  // Notifications
  app.patch('/api/notifications/:id/read', (req, res) => {
    store.notifications = store.notifications.map((n) =>
      n.id === req.params.id ? { ...n, read: true } : n,
    );
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/notifications/read-all', (_req, res) => {
    store.notifications = store.notifications.map((n) => ({ ...n, read: true }));
    saveStore();
    res.json({ ok: true });
  });

  // Partner & Support
  app.post('/api/partners/apply', (req, res) => {
    const { type, applicantName, phone, cityArea, businessOrVehicle, categoryOrShift, notes } =
      req.body as {
        type?: 'restaurant' | 'rider';
        applicantName?: string;
        phone?: string;
        cityArea?: string;
        businessOrVehicle?: string;
        categoryOrShift?: string;
        notes?: string;
      };
    if (!applicantName || !phone || !businessOrVehicle) {
      res.status(400).json({ error: 'Name, phone, and business or vehicle details are required.' });
      return;
    }
    const application = {
      id: `part-${Date.now()}`,
      type: (type === 'rider' ? 'rider' : 'restaurant') as 'restaurant' | 'rider',
      applicantName: applicantName.trim(),
      phone: phone.trim(),
      cityArea: (cityArea || 'Addis Ababa').trim(),
      businessOrVehicle: businessOrVehicle.trim(),
      categoryOrShift: categoryOrShift || 'Traditional Wats',
      notes: notes?.trim() || undefined,
      submittedAt: new Date().toISOString(),
    };
    store.partnerApplications.unshift(application);
    saveStore();
    res.status(201).json({ application });
  });

  app.post('/api/support', (req, res) => {
    const { name, email, topic, message } = req.body as {
      name?: string;
      email?: string;
      topic?: string;
      message?: string;
    };
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    const inquiry = {
      id: `sup-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      topic: topic || 'General',
      message: message.trim(),
      submittedAt: new Date().toISOString(),
    };
    store.supportInquiries.unshift(inquiry);
    saveStore();
    res.status(201).json({ inquiry });
  });

  // Owner Role Endpoints
  app.post('/api/owner/menu-items', requireRole('owner', 'admin'), (req, res) => {
    const { restaurantId, name, nameAm, description, descriptionAm, price, category, image } =
      req.body as {
        restaurantId?: string;
        name?: string;
        nameAm?: string;
        description?: string;
        descriptionAm?: string;
        price?: number;
        category?: string;
        image?: string;
      };
    if (!restaurantId || !name || !Number.isFinite(Number(price))) {
      res.status(400).json({ error: 'Valid restaurant, name, and price required.' });
      return;
    }
    const item = {
      id: `menu-${Date.now()}`,
      restaurantId,
      name: name.trim(),
      nameAm,
      description: (description || 'Freshly prepared to order.').trim(),
      descriptionAm,
      price: Number(Number(price).toFixed(2)),
      category: category || 'Traditional Wats',
      image: image || '/src/assets/images/dish_doro_wat_1796122421023.jpg',
      isAvailable: true,
    };
    store.menuItems.unshift(item);
    saveStore();
    res.status(201).json({ item });
  });

  app.patch('/api/owner/menu-items/:id', requireRole('owner', 'admin'), (req, res) => {
    const item = store.menuItems.find((m) => m.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    const { name, nameAm, description, descriptionAm, price, category, image, isAvailable, isPopular } =
      req.body as Partial<typeof item>;
    if (typeof name === 'string' && name.trim().length > 0) item.name = name.trim();
    if (typeof nameAm === 'string') item.nameAm = nameAm.trim();
    if (typeof description === 'string') item.description = description.trim();
    if (typeof descriptionAm === 'string') item.descriptionAm = descriptionAm.trim();
    if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
      item.price = Number(price.toFixed(2));
    }
    if (typeof category === 'string' && category.trim().length > 0) item.category = category.trim();
    if (typeof image === 'string' && image.trim().length > 0) item.image = image.trim();
    if (typeof isAvailable === 'boolean') item.isAvailable = isAvailable;
    if (typeof isPopular === 'boolean') item.isPopular = isPopular;
    saveStore();
    res.json({ item });
  });

  app.delete('/api/owner/menu-items/:id', requireRole('owner', 'admin'), (req, res) => {
    store.menuItems = store.menuItems.filter((m) => m.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/owner/categories', requireRole('owner', 'admin'), (req, res) => {
    const { name } = req.body as { name?: string };
    const trimmed = name?.trim();
    if (!trimmed || trimmed.length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const created = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      slug: trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      image: '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
      itemCount: 0,
    };
    store.categories.push(created);
    saveStore();
    res.status(201).json({ category: created });
  });

  app.delete('/api/owner/categories/:id', requireRole('owner', 'admin'), (req, res) => {
    store.categories = store.categories.filter((c) => c.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.patch('/api/owner/restaurants/:id/toggle', requireRole('owner', 'admin'), (req, res) => {
    const rest = store.restaurants.find((r) => r.id === req.params.id);
    if (!rest) {
      res.status(404).json({ error: 'Restaurant not found.' });
      return;
    }
    rest.isOpen = !rest.isOpen;
    saveStore();
    res.json({ restaurant: rest });
  });

  // Order Status Transitions (Owner / Rider / Admin)
  app.patch('/api/:roleScope/orders/:id/status', requireRole('owner', 'rider', 'admin'), (req, res) => {
    const { status } = req.body as { status?: OrderStatus };
    if (!status) {
      res.status(400).json({ error: 'Order status is required.' });
      return;
    }
    const updated = updateOrderStatusOnServer(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.patch('/api/rider/status', requireRole('rider', 'admin'), (req, res) => {
    const { riderId, status } = req.body as {
      riderId?: string;
      status?: RiderProfile['status'];
    };
    const rider = store.riders.find((r) => r.id === riderId);
    if (!rider || !status) {
      res.status(404).json({ error: 'Rider not found.' });
      return;
    }
    rider.status = status;
    saveStore();
    res.json({ rider });
  });

  // Admin Role Endpoints
  app.get('/api/admin/analytics', requireRole('admin'), (_req, res) => {
    const validOrders = store.orders.filter((o) => o.status !== 'Cancelled');
    res.json({
      totalUsers: store.users.length,
      totalRestaurants: store.restaurants.length,
      totalOrders: store.orders.length,
      totalRevenue: validOrders.reduce((acc, o) => acc + o.total, 0),
    });
  });

  app.patch('/api/admin/users/:id/toggle', requireRole('admin'), (req, res) => {
    const user = store.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    user.status = user.status === 'Active' ? 'Suspended' : 'Active';
    saveStore();
    res.json({ user: sanitizeUser(user) });
  });

  app.post('/api/admin/restaurants', requireRole('admin'), (req, res) => {
    const rest = req.body as Partial<Restaurant>;
    if (!rest.name || !rest.address) {
      res.status(400).json({ error: 'Restaurant name and address required.' });
      return;
    }
    const created: Restaurant = {
      id: `rest-${Date.now()}`,
      ownerId: rest.ownerId || 'user-owner-1',
      name: rest.name.trim(),
      description: rest.description || 'Newly onboarded partner kitchen.',
      category: rest.category || 'Traditional Wats',
      rating: 4.8,
      reviewCount: 0,
      estimatedDeliveryTime: rest.estimatedDeliveryTime || '20-30 min',
      deliveryFee: Math.max(0, Number(rest.deliveryFee) || 75),
      minOrder: rest.minOrder || 250,
      isOpen: true,
      isFeatured: Boolean(rest.isFeatured),
      address: rest.address.trim(),
      image: rest.image || '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
    };
    store.restaurants.unshift(created);
    saveStore();
    res.status(201).json({ restaurant: created });
  });

  app.patch('/api/admin/orders/:id/assign-rider', requireRole('admin'), (req, res) => {
    const { riderId } = req.body as { riderId?: string };
    const order = store.orders.find((o) => o.id === req.params.id);
    const rider = store.riders.find((r) => r.id === riderId);
    if (!order || !rider) {
      res.status(404).json({ error: 'Order or rider not found.' });
      return;
    }
    order.riderId = rider.id;
    order.riderName = rider.name;
    saveStore();
    res.json({ order });
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, '../../vite.config.ts'),
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, '../../dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuickBite server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
