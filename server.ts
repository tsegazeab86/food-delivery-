import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { INJIBARA_ADDRESSES, RESTAURANTS, findMenuItemById } from './src/data/catalog.ts';
import type { Order, OrderStatus, PaymentMethod, PromoValidation } from './src/types/delivery.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ordersStore = new Map<string, Order>();

const COURIER_ROSTER = [
  {
    name: { am: 'ዳዊት በቀለ', en: 'Dawit Bekele' },
    phone: '+251 918 48 22 19',
    vehicle: { am: 'ቀይ ሞተር ሳይክል', en: 'Red Delivery Scooter' },
    plate: 'AN-3-84920',
    rating: 4.9,
  },
  {
    name: { am: 'ሳሙኤል አበበ', en: 'Samuel Abebe' },
    phone: '+251 918 73 10 84',
    vehicle: { am: 'ሰማያዊ ኢ-ባይክ', en: 'Blue Electric Bike' },
    plate: 'AN-2-51044',
    rating: 4.8,
  },
  {
    name: { am: 'ሚካኤል ታደሰ', en: 'Mikael Tadesse' },
    phone: '+251 922 19 65 03',
    vehicle: { am: 'ቀይ ዴሊቨሪ ሞተር', en: 'Red Courier Scooter' },
    plate: 'AN-3-67211',
    rating: 5.0,
  },
];

function evaluatePromo(codeRaw: string | undefined, subtotal: number): PromoValidation {
  const code = (codeRaw || '').trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      discountAmount: 0,
      label: { am: '', en: '' },
      error: { am: 'እባክዎ የቅናሽ ኮድ ያስገቡ', en: 'Please enter a promo code' },
    };
  }
  if (code === 'INJIBARA20' || code === 'ADDIS20') {
    const discountAmount = Math.round(subtotal * 0.2);
    return {
      valid: true,
      code,
      discountAmount,
      label: { am: '20% የእንጅባራ ቅናሽ', en: '20% Injibara Welcome Discount' },
    };
  }
  if (code === 'AWI50' || code === 'MEAZA50') {
    if (subtotal < 200) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        label: { am: '', en: '' },
        error: {
          am: 'ለ AWI50 ቢያንስ 200 ብር ትዕዛዝ ያስፈልጋል',
          en: 'AWI50 requires at least 200 ETB subtotal',
        },
      };
    }
    return {
      valid: true,
      code,
      discountAmount: 50,
      label: { am: '50 ብር ቅናሽ', en: '50 ETB Flat Discount' },
    };
  }
  return {
    valid: false,
    code,
    discountAmount: 0,
    label: { am: '', en: '' },
    error: {
      am: 'ትክክለኛ ያልሆነ ኮድ (INJIBARA20 ወይም AWI50 ይሞክሩ)',
      en: 'Invalid code (try INJIBARA20 or AWI50)',
    },
  };
}

function syncOrderProgress(order: Order): Order {
  const elapsedSec = Math.max(0, (Date.now() - order.createdAt) / 1000);
  // Real-time progression across 90 seconds unless manually advanced further
  let derivedStatus: OrderStatus = order.status;
  let derivedProgress = order.progress;

  if (order.status !== 'delivered') {
    if (elapsedSec >= 75) {
      derivedStatus = 'delivered';
      derivedProgress = 100;
    } else if (elapsedSec >= 40 && (order.status === 'confirmed' || order.status === 'preparing')) {
      derivedStatus = 'picked_up';
      derivedProgress = Math.min(92, 55 + Math.round(((elapsedSec - 40) / 35) * 37));
    } else if (elapsedSec >= 12 && order.status === 'confirmed') {
      derivedStatus = 'preparing';
      derivedProgress = Math.min(50, 22 + Math.round(((elapsedSec - 12) / 28) * 28));
    } else if (order.status === 'preparing') {
      derivedProgress = Math.max(order.progress, Math.min(50, 25 + Math.round((elapsedSec / 35) * 25)));
    } else if (order.status === 'picked_up') {
      derivedProgress = Math.max(order.progress, Math.min(95, 62 + Math.round(((elapsedSec - 15) / 45) * 33)));
    } else {
      derivedProgress = Math.max(order.progress, 12);
    }
  }

  order.status = derivedStatus;
  order.progress = derivedProgress;
  order.etaMinutes =
    derivedStatus === 'delivered'
      ? 0
      : Math.max(2, Math.round(((100 - derivedProgress) / 100) * 26));

  return order;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health & Restaurants API
  app.get('/api/restaurants', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const filtered = RESTAURANTS.filter((r) => {
      const matchesCat = category === 'all' || r.categories.includes(category as never);
      if (!matchesCat) return false;
      if (!q) return true;
      const inRest =
        r.name.am.toLowerCase().includes(q) ||
        r.name.en.toLowerCase().includes(q) ||
        r.cuisine.am.toLowerCase().includes(q) ||
        r.cuisine.en.toLowerCase().includes(q);
      const inMenu = r.menu.some(
        (m) =>
          m.name.am.toLowerCase().includes(q) ||
          m.name.en.toLowerCase().includes(q) ||
          m.description.am.toLowerCase().includes(q) ||
          m.description.en.toLowerCase().includes(q),
      );
      return inRest || inMenu;
    });

    res.json({ restaurants: filtered });
  });

  app.post('/api/promo/validate', (req, res) => {
    const { code, subtotal } = req.body as { code?: string; subtotal?: number };
    const safeSubtotal = Math.max(0, Number(subtotal) || 0);
    res.json(evaluatePromo(code, safeSubtotal));
  });

  app.get('/api/orders', (_req, res) => {
    const list = Array.from(ordersStore.values())
      .map(syncOrderProgress)
      .sort((a, b) => b.createdAt - a.createdAt);
    res.json({ orders: list });
  });

  app.post('/api/orders', (req, res) => {
    try {
      const body = req.body as {
        restaurantId: string;
        items: {
          menuItemId: string;
          quantity: number;
          portion: 'regular' | 'large';
          spiceLevel: 'mild' | 'medium' | 'hot';
          addonIds: string[];
          note?: string;
        }[];
        addressId?: string;
        customAddress?: Order['address'];
        paymentMethod: PaymentMethod;
        promoCode?: string;
        tip?: number;
      };

      const restaurant = RESTAURANTS.find((r) => r.id === body.restaurantId);
      if (!restaurant) {
        res.status(400).json({ error: 'Restaurant not found' });
        return;
      }

      if (!Array.isArray(body.items) || body.items.length === 0) {
        res.status(400).json({ error: 'Order must contain at least one item' });
        return;
      }

      let subtotal = 0;
      const computedItems: Order['items'] = [];

      for (const reqItem of body.items) {
        const lookup = findMenuItemById(reqItem.menuItemId);
        if (!lookup || lookup.restaurant.id !== restaurant.id) {
          res.status(400).json({ error: `Invalid menu item: ${reqItem.menuItemId}` });
          return;
        }
        const qty = Math.max(1, Math.min(25, Math.floor(Number(reqItem.quantity) || 1)));
        const portion = reqItem.portion === 'large' ? 'large' : 'regular';
        const basePrice =
          portion === 'large' ? Math.round(lookup.item.price * 1.35) : lookup.item.price;

        const validAddons = lookup.item.addons.filter((a) =>
          Array.isArray(reqItem.addonIds) ? reqItem.addonIds.includes(a.id) : false,
        );
        const addonsCost = validAddons.reduce((sum, a) => sum + a.price, 0);
        const unitTotal = basePrice + addonsCost;
        const lineTotal = unitTotal * qty;
        subtotal += lineTotal;

        computedItems.push({
          name: lookup.item.name,
          quantity: qty,
          portion,
          spiceLevel: reqItem.spiceLevel || 'medium',
          addons: validAddons.map((a) => a.name),
          note: (reqItem.note || '').slice(0, 180),
          lineTotal,
        });
      }

      const promo = body.promoCode ? evaluatePromo(body.promoCode, subtotal) : null;
      const discount = promo?.valid ? promo.discountAmount : 0;
      const deliveryFee = subtotal >= 1200 ? 0 : restaurant.deliveryFee;
      const serviceFee = Math.round(subtotal * 0.04);
      const tip = Math.max(0, Math.min(1000, Math.round(Number(body.tip) || 0)));
      const total = Math.max(0, subtotal - discount + deliveryFee + serviceFee + tip);

      const address =
        body.customAddress ||
        INJIBARA_ADDRESSES.find((a) => a.id === body.addressId) ||
        INJIBARA_ADDRESSES[0];

      const courier = COURIER_ROSTER[ordersStore.size % COURIER_ROSTER.length];
      const orderNum = `MZ-${Math.floor(1000 + Math.random() * 8999)}`;
      const id = `ord_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const nowStr = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const order: Order = {
        id,
        orderNumber: orderNum,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantNeighborhood: restaurant.neighborhood,
        items: computedItems,
        address,
        paymentMethod: body.paymentMethod || 'telebirr',
        promoCode: promo?.valid ? promo.code : undefined,
        subtotal,
        deliveryFee,
        serviceFee,
        discount,
        tip,
        total,
        status: 'confirmed',
        progress: 14,
        etaMinutes: restaurant.etaMax,
        createdAt: Date.now(),
        courier,
        messages: [
          {
            id: `msg_${Date.now()}`,
            sender: 'courier',
            text: `ሰላም! ትዕዛዝዎን (#${orderNum}) ተቀብያለሁ። ከ${restaurant.name.am} በቅርቡ ይዤ እመጣለሁ።`,
            timestamp: nowStr,
          },
        ],
      };

      ordersStore.set(id, order);
      res.status(201).json({ order });
    } catch (err) {
      console.error('Failed to create order:', err);
      res.status(500).json({ error: 'Unable to create order' });
    }
  });

  app.get('/api/orders/:id', (req, res) => {
    const order = ordersStore.get(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json({ order: syncOrderProgress(order) });
  });

  app.post('/api/orders/:id/advance', (req, res) => {
    const order = ordersStore.get(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    if (order.status === 'confirmed') {
      order.status = 'preparing';
      order.progress = 38;
      order.etaMinutes = 18;
    } else if (order.status === 'preparing') {
      order.status = 'picked_up';
      order.progress = 72;
      order.etaMinutes = 9;
    } else if (order.status === 'picked_up') {
      order.status = 'delivered';
      order.progress = 100;
      order.etaMinutes = 0;
    }
    res.json({ order });
  });

  app.post('/api/orders/:id/messages', (req, res) => {
    const order = ordersStore.get(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 300) : '';
    const lang = req.body?.lang === 'en' ? 'en' : 'am';
    if (!text) {
      res.status(400).json({ error: 'Empty message' });
      return;
    }
    const nowStr = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    order.messages.push({
      id: `msg_c_${Date.now()}`,
      sender: 'customer',
      text,
      timestamp: nowStr,
    });

    const replyText =
      lang === 'am'
        ? order.status === 'delivered'
          ? 'ትዕዛዝዎ ደርሷል። መልካም ምግብ ይሁንልዎ!'
          : 'እሺ፣ መልዕክትዎ ደርሶኛል። በፍጥነት እየመጣሁ ነው፣ ስደርስ እደውልልዎታለሁ!'
        : order.status === 'delivered'
          ? 'Your order has been handed over. Enjoy your meal!'
          : 'Got it, thank you! I am on my way and will call as soon as I reach the gate.';

    order.messages.push({
      id: `msg_d_${Date.now() + 1}`,
      sender: 'courier',
      text: replyText,
      timestamp: nowStr,
    });

    res.json({ order: syncOrderProgress(order) });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meaza Delivery server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
