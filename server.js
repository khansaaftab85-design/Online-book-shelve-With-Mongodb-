const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware - This allows the frontend and backend to communicate with each other
app.use(cors());
app.use(express.json());

// 1. Database Connection
mongoose.connect('mongodb://localhost:27017/bookshelf')
    .then(() => console.log("✅ MongoDB Connected Successfully!"))
    .catch(err => console.log("❌ DB Error: ", err));

// 2. Data Models (Schema definitions for MongoDB collections)
const User = mongoose.model('User', { 
    username: String, 
    email: String, 
    password: String 
});

const Contact = mongoose.model('Contact', { 
    name: String, 
    email: String, 
    message: String 
});

const Order = mongoose.model('Order', { 
    customerName: String, 
    email: String, 
    address: String, 
    paymentMethod: String,
    cartItems: Array, 
    totalPrice: String, 
    date: { type: Date, default: Date.now } 
});

const Cart = mongoose.model('Cart', { 
    userId: String, 
    items: Array 
});

const Book = mongoose.model('Book', { 
    id: Number, 
    title: String, 
    author: String, 
    price: Number, 
    cover: String 
});

// 3. API Routes

// --- AUTHENTICATION (Signup & Login) ---
app.post('/api/auth/signup', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    user ? res.json({ success: true, user }) : res.status(401).json({ success: false });
});

// --- CONTACT FORM ---
app.post('/api/contact', async (req, res) => {
    try {
        const newContact = new Contact(req.body);
        await newContact.save();
        res.json({ success: true, message: "Message sent!" });
    } catch (err) { res.status(500).json({ success: false }); }
});

// --- SHOPPING CART ---
app.post('/api/cart/save', async (req, res) => {
    try {
        await Cart.findOneAndUpdate(
            { userId: req.body.userId }, 
            { items: req.body.items }, 
            { upsert: true }
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); }
});

// --- CHECKOUT & ORDERS ---
app.post('/api/orders', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.json({ success: true, message: "Order placed!" });
    } catch (err) { res.status(500).json({ success: false }); }
});

// --- BOOKS DATA ---
// Route to fetch all books for your category page
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) { res.status(500).json([]); }
});

// Start Server
app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));