const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'gd_subway_secret_key_2026';

// Setup SQLite Database
const db = new sqlite3.Database(':memory:', (err) => {
  if (err) console.error(err.message);
  else console.log('Connected to the in-memory SQLite database.');
});

const initialMenuItems = [
  { name: "Cold Coffee", description: "Rich, creamy, and perfectly blended iced coffee.", price: 99, image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Beverages", isVeg: true },
  { name: "Chole Kulche", description: "Classic North Indian street food: spicy chole served with fluffy soft kulchas.", price: 120, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Street Food", isVeg: true },
  { name: "Dahi Bhalla", description: "Soft lentil fritters drenched in creamy yogurt and topped with sweet & spicy chutneys.", price: 80, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Snacks", isVeg: true },
  { name: "Veggie Supreme Pizza", description: "Loaded with fresh bell peppers, onions, tomatoes, and gooey mozzarella cheese.", price: 249, image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Main Course", isVeg: true },
  { name: "Hakka Noodles", description: "Stir-fried noodles loaded with crunchy vegetables and savory sauces.", price: 150, image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Chinese", isVeg: true },
  { name: "Paneer Tikka Wrap", description: "Spicy marinated paneer wrapped in a soft tortilla with mint chutney.", price: 130, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Wraps", isVeg: true },
  { name: "Aloo Tikki Burger", description: "Crispy potato patty with fresh veggies and tangy mayo.", price: 79, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Burgers", isVeg: true },
  { name: "Veg Biryani", description: "Aromatic basmati rice cooked with mixed vegetables and rich spices.", price: 180, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Main Course", isVeg: true },
  { name: "Punjabi Samosa (2 pcs)", description: "Crispy pastry filled with spiced potatoes and peas.", price: 40, image: "https://images.unsplash.com/photo-1601050690117-94f5f6af8bd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Snacks", isVeg: true },
  { name: "Pav Bhaji", description: "Spicy mashed vegetable curry served with butter-toasted buns.", price: 140, image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Street Food", isVeg: true },
  { name: "Masala Dosa", description: "Crispy rice crepe filled with spiced potato curry, served with sambar and chutney.", price: 110, image: "https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "South Indian", isVeg: true },
  { name: "Veg Manchurian", description: "Vegetable dumplings tossed in a spicy, sweet, and tangy soy-based sauce.", price: 160, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", category: "Chinese", isVeg: true }
];

// Create Tables
db.serialize(() => {
  db.run(`CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user'
  )`);

  db.run(`CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'Pending',
    payment_method TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image TEXT,
    category TEXT,
    isVeg BOOLEAN DEFAULT 1
  )`);

  // Seed Menu
  const insertMenu = db.prepare(`INSERT INTO menu_items (name, description, price, image, category, isVeg) VALUES (?, ?, ?, ?, ?, ?)`);
  initialMenuItems.forEach(item => {
    insertMenu.run([item.name, item.description, item.price, item.image, item.category, item.isVeg ? 1 : 0]);
  });
  insertMenu.finalize();

  // Seed Admin
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run(`INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`, 
    ['Admin', 'admin@gdsubway.com', adminPassword, 'admin']
  );
});

// Middleware for auth
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  next();
};

// API: Register User
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

  const hashedPassword = bcrypt.hashSync(password, 10);
  db.run(`INSERT INTO users (name, email, password) VALUES (?, ?, ?)`, [name, email, hashedPassword], function(err) {
    if (err) return res.status(400).json({ error: 'Email already exists' });
    const token = jwt.sign({ id: this.lastID, email, role: 'user', name }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: this.lastID, name, email, role: 'user' } });
  });
});

// API: Login User
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
    if (err || !user) return res.status(400).json({ error: 'User not found' });
    if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid password' });
    
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });
});

// API: Get Menu
app.get('/api/menu', (req, res) => {
  db.all(`SELECT * FROM menu_items`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    // Convert isVeg from int to boolean for frontend
    res.json(rows.map(r => ({ ...r, isVeg: r.isVeg === 1 })));
  });
});

// API: Add Menu Item
app.post('/api/menu', authenticate, authorizeAdmin, (req, res) => {
  const { name, description, price, image, category, isVeg } = req.body;
  db.run(`INSERT INTO menu_items (name, description, price, image, category, isVeg) VALUES (?, ?, ?, ?, ?, ?)`,
    [name, description, price, image, category, isVeg ? 1 : 0], function(err) {
      if (err) return res.status(500).json({ error: 'Failed to add item' });
      res.json({ message: 'Item added', id: this.lastID });
    });
});

// API: Update Menu Item
app.put('/api/menu/:id', authenticate, authorizeAdmin, (req, res) => {
  const { name, description, price, image, category, isVeg } = req.body;
  db.run(`UPDATE menu_items SET name = ?, description = ?, price = ?, image = ?, category = ?, isVeg = ? WHERE id = ?`,
    [name, description, price, image, category, isVeg ? 1 : 0, req.params.id], function(err) {
      if (err) return res.status(500).json({ error: 'Failed to update item' });
      res.json({ message: 'Item updated' });
    });
});

// API: Place Order
app.post('/api/orders', authenticate, (req, res) => {
  const { items, total, payment_method } = req.body;
  db.run(`INSERT INTO orders (user_id, items, total, payment_method) VALUES (?, ?, ?, ?)`, 
    [req.user.id, JSON.stringify(items), total, payment_method], function(err) {
      if (err) return res.status(500).json({ error: 'Failed to place order' });
      res.json({ message: 'Order placed successfully', orderId: this.lastID });
    });
});

// API: Get User Orders (Track Order)
app.get('/api/orders', authenticate, (req, res) => {
  if (req.user.role === 'admin') {
    db.all(`SELECT o.*, u.name as customer_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC`, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  } else {
    db.all(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  }
});

// API: Update Order Status (Admin)
app.put('/api/orders/:id/status', authenticate, authorizeAdmin, (req, res) => {
  const { status } = req.body;
  db.run(`UPDATE orders SET status = ? WHERE id = ?`, [status, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: 'Failed to update status' });
    res.json({ message: 'Status updated' });
  });
});

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Backend server running on port ${PORT}`));
