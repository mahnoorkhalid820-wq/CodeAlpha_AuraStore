require("dotenv").config();

const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Test backend API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Aura Store backend is working!"
    });
});

// Get all products
app.get("/api/products", (req, res) => {
    const products = db.prepare(
        "SELECT * FROM products ORDER BY id"
    ).all();

    res.json(products);
});

// Get a single product
app.get("/api/products/:id", (req, res) => {
    const product = db.prepare(
        "SELECT * FROM products WHERE id = ?"
    ).get(req.params.id);

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// User registration
app.post("/api/register", async (req, res) => {
    try {
        let { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        name = name.trim();
        email = email.trim().toLowerCase();

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: "Enter a valid email address."
            });
        }

        if (password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Use at least 8 characters and at most 72 bytes."
            });
        }

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email);

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        db.prepare(`
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `).run(name, email, hashedPassword);

        res.status(201).json({
            success: true,
            message: "Account created successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Registration failed."
        });
    }
});

// User login
app.post("/api/login", async (req, res) => {
    try {
        let { email, password } = req.body;

        if (typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        email = email.trim().toLowerCase();

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email);

        if (!user || !(await bcrypt.compare(
            password, user.password
        ))) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Login failed."
                });
            }

            req.session.user = {
                id: user.id,
                name: user.name,
                email: user.email
            };

            res.json({
                success: true,
                message: "Login successful!",
                user: req.session.user
            });
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Login failed."
        });
    }
});

// Get current logged-in user
app.get("/api/me", (req, res) => {
    if (!req.session.user) {
        return res.json({
            loggedIn: false
        });
    }

    res.json({
        loggedIn: true,
        user: req.session.user
    });
});

// User logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Logged out successfully!"
        });
    });
});

// ==========================================
// PLACE ORDER API
// ==========================================

app.post("/api/orders", (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    const {
        customerName,
        phone,
        address,
        city,
        payment,
        items
    } = req.body;

    if (
        ![customerName, phone, address, city].every(
            value => typeof value === "string" &&
                     value.trim().length > 0
        ) ||
        payment !== "cod" ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            message: "Please complete all checkout details."
        });
    }

    let transactionStarted = false;

    try {

        db.exec("BEGIN IMMEDIATE");
        transactionStarted = true;

        let total = 0;
        const orderItems = [];
        const seen = new Set();

        for (const item of items) {

            const productId = Number(item.productId);
            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(productId) ||
                !Number.isSafeInteger(quantity) ||
                quantity <= 0 ||
                seen.has(productId)
            ) {
                throw new Error("Invalid product quantity or item.");
            }

            seen.add(productId);

            const product = db.prepare(`
                SELECT * FROM products WHERE id = ?
            `).get(productId);

            if (!product) {
                throw new Error("Product not found.");
            }

            if (product.stock < quantity) {
                throw new Error(
                    "Insufficient stock for " + product.name
                );
            }

            total += product.price * quantity;

            orderItems.push({
                productId: product.id,
                quantity: quantity,
                price: product.price
            });
        }

        const deliveryAddress =
            customerName.trim() + ", " +
            phone.trim() + ", " +
            address.trim() + ", " +
            city.trim();

        const result = db.prepare(`
            INSERT INTO orders
            (user_id, total, address, status)
            VALUES (?, ?, ?, ?)
        `).run(
            req.session.user.id,
            total,
            deliveryAddress,
            "Pending"
        );

        const orderId = Number(result.lastInsertRowid);

        for (const item of orderItems) {

            db.prepare(`
                INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)
            `).run(
                orderId,
                item.productId,
                item.quantity,
                item.price
            );

            db.prepare(`
                UPDATE products
                SET stock = stock - ?
                WHERE id = ?
            `).run(
                item.quantity,
                item.productId
            );
        }

        db.exec("COMMIT");
        transactionStarted = false;

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            orderId: orderId,
            total: total
        });

    } catch (error) {

        if (transactionStarted) {
            db.exec("ROLLBACK");
        }

        console.error(error);

        res.status(400).json({
            message: error.message
        });
    }
});


// ==========================================
// ORDER HISTORY API
// ==========================================

app.get("/api/orders", (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    try {

        const orders = db.prepare(`
            SELECT * FROM orders
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(req.session.user.id);

        for (const order of orders) {

            order.items = db.prepare(`
                SELECT
                    order_items.quantity,
                    order_items.price,
                    products.name,
                    products.image
                FROM order_items
                JOIN products
                ON order_items.product_id = products.id
                WHERE order_items.order_id = ?
            `).all(order.id);
        }

        res.json(orders);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to load order history."
        });
    }
});



// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Start the server
app.listen(PORT, () => {
    console.log("Aura Store server is running!");
    console.log(`Open http://localhost:${PORT}`);
});