import express from "express";
import cors from "cors";
import { customAlphabet } from "nanoid";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const pinGenerator = customAlphabet("0123456789", 4);
const fourDigitOrderId = customAlphabet("0123456789", 4);

const ORDER_STAGES = [
  "NEW",
  "PICKUP_ASSIGNED",
  "PICKED_UP",
  "QUALITY_CHECK",
  "WASHING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED"
];

const state = {
  admin: {
    passcode: process.env.ADMIN_PASSCODE || "0000",
    codFeeRate: 0.1,
    sundayClosed: true,
    paymentNumbers: {
      jazzcash: "",
      easypaisa: ""
    },
    connectedSheets: {
      ordersSheetId: "",
      usersSheetId: ""
    },
    connectedDriveFolderId: ""
  },
  services: [
    { id: "svc-1", name: "Wash & Fold", unit: "KG", price: 150, active: true },
    { id: "svc-2", name: "Dry Cleaning", unit: "PIECE", price: 250, active: true },
    { id: "svc-3", name: "Premium Steam Press", unit: "PIECE", price: 120, active: true }
  ],
  users: [],
  riders: [],
  orders: [],
  notifications: []
};

const addNotification = (userId, text) => {
  state.notifications.push({
    id: `${Date.now()}-${Math.random()}`,
    userId,
    text,
    createdAt: new Date().toISOString()
  });
};

const getOrderCost = (order) => {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const codFee = order.paymentMethod === "COD" ? subtotal * state.admin.codFeeRate : 0;
  return {
    subtotal,
    codFee,
    total: subtotal + codFee
  };
};

app.get("/health", (_, res) => {
  res.json({ ok: true, app: "laundry-flow-backend" });
});

app.post("/auth/customer", (req, res) => {
  const { name, phone, email } = req.body;
  if (!name || !phone || !email) {
    return res.status(400).json({ message: "name, phone, email required" });
  }
  const user = { id: `usr-${Date.now()}`, name, phone, email, blocked: false };
  state.users.push(user);
  return res.status(201).json({ user, sessionExpiresInSeconds: 3600 });
});

app.post("/auth/admin", (req, res) => {
  const { passcode } = req.body;
  if (passcode !== state.admin.passcode) {
    return res.status(401).json({ message: "invalid passcode" });
  }
  return res.json({ role: "ADMIN", token: `admin-${Date.now()}` });
});

app.get("/services", (_, res) => {
  res.json(state.services.filter((service) => service.active));
});

app.post("/admin/services", (req, res) => {
  const { name, unit, price } = req.body;
  if (!name || !unit || Number.isNaN(price)) {
    return res.status(400).json({ message: "name, unit, price required" });
  }
  const service = { id: `svc-${Date.now()}`, name, unit, price: Number(price), active: true };
  state.services.push(service);
  res.status(201).json(service);
});

app.patch("/admin/services/:serviceId", (req, res) => {
  const service = state.services.find((s) => s.id === req.params.serviceId);
  if (!service) {
    return res.status(404).json({ message: "service not found" });
  }
  Object.assign(service, req.body);
  res.json(service);
});

app.post("/orders", (req, res) => {
  const { customerId, items, address, pickupTime, deliveryTime, paymentMethod, termsAgreed, location } = req.body;
  if (!customerId || !Array.isArray(items) || !items.length || !address || !pickupTime || !deliveryTime || !termsAgreed) {
    return res.status(400).json({ message: "missing required fields" });
  }

  const order = {
    id: `ord-${Date.now()}`,
    orderCode: fourDigitOrderId(),
    customerId,
    items,
    address,
    location,
    pickupTime,
    deliveryTime,
    paymentMethod: paymentMethod || "COD",
    stage: "NEW",
    termsAgreed: Boolean(termsAgreed),
    qualityCheck: {
      status: "PENDING",
      notes: ""
    },
    riderId: null,
    createdAt: new Date().toISOString()
  };

  const costs = getOrderCost(order);
  order.costs = costs;

  state.orders.push(order);
  addNotification(customerId, `Order ${order.orderCode} placed. Ask the picker this code at your door.`);

  res.status(201).json(order);
});

app.get("/orders", (_, res) => {
  res.json(state.orders);
});

app.get("/orders/:orderId", (req, res) => {
  const order = state.orders.find((o) => o.id === req.params.orderId || o.orderCode === req.params.orderId);
  if (!order) {
    return res.status(404).json({ message: "order not found" });
  }
  res.json(order);
});

app.patch("/admin/orders/:orderId/stage", (req, res) => {
  const order = state.orders.find((o) => o.id === req.params.orderId || o.orderCode === req.params.orderId);
  if (!order) {
    return res.status(404).json({ message: "order not found" });
  }
  const { stage } = req.body;
  if (!ORDER_STAGES.includes(stage)) {
    return res.status(400).json({ message: "invalid stage" });
  }
  order.stage = stage;
  addNotification(order.customerId, `Order ${order.orderCode} status: ${stage}`);
  res.json(order);
});

app.patch("/orders/:orderId/quality-check", (req, res) => {
  const order = state.orders.find((o) => o.id === req.params.orderId || o.orderCode === req.params.orderId);
  if (!order) {
    return res.status(404).json({ message: "order not found" });
  }
  const { status, notes } = req.body;
  order.qualityCheck = { status, notes };
  order.stage = "QUALITY_CHECK";
  addNotification(
    order.customerId,
    "Quality check found an issue. We sent a WhatsApp consent message: proceed at your own risk or return unwashed."
  );
  res.json(order);
});

app.get("/customers", (_, res) => {
  const customers = state.users.map((user) => ({
    ...user,
    addresses: state.orders.filter((o) => o.customerId === user.id).map((o) => o.address)
  }));
  res.json(customers);
});

app.post("/riders/register", (req, res) => {
  const rider = {
    id: `rdr-${Date.now()}`,
    status: "PENDING_APPROVAL",
    blocked: false,
    ...req.body
  };
  state.riders.push(rider);
  res.status(201).json(rider);
});

app.get("/riders", (_, res) => {
  res.json(state.riders);
});

app.patch("/admin/riders/:riderId", (req, res) => {
  const rider = state.riders.find((r) => r.id === req.params.riderId);
  if (!rider) {
    return res.status(404).json({ message: "rider not found" });
  }
  Object.assign(rider, req.body);
  res.json(rider);
});

app.get("/riders/jobs/open", (_, res) => {
  const openJobs = state.orders.filter((o) => ["NEW", "READY"].includes(o.stage));
  res.json(openJobs);
});

app.post("/riders/jobs/:orderId/accept", (req, res) => {
  const { riderId } = req.body;
  const order = state.orders.find((o) => o.id === req.params.orderId || o.orderCode === req.params.orderId);
  if (!order) {
    return res.status(404).json({ message: "order not found" });
  }
  order.riderId = riderId;
  order.stage = order.stage === "READY" ? "OUT_FOR_DELIVERY" : "PICKUP_ASSIGNED";
  res.json(order);
});

app.get("/notifications/:userId", (req, res) => {
  res.json(state.notifications.filter((n) => n.userId === req.params.userId));
});

app.delete("/notifications/:userId/:notificationId", (req, res) => {
  state.notifications = state.notifications.filter(
    (n) => !(n.userId === req.params.userId && n.id === req.params.notificationId)
  );
  res.status(204).send();
});

app.patch("/admin/settings", (req, res) => {
  state.admin = {
    ...state.admin,
    ...req.body,
    paymentNumbers: {
      ...state.admin.paymentNumbers,
      ...(req.body.paymentNumbers || {})
    },
    connectedSheets: {
      ...state.admin.connectedSheets,
      ...(req.body.connectedSheets || {})
    }
  };
  res.json(state.admin);
});

app.get("/admin/settings", (_, res) => {
  const { passcode, ...safeAdmin } = state.admin;
  res.json(safeAdmin);
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Laundry Flow API on port ${port}`);
});
