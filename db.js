const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");

// Create database folder if it does not exist
const databaseFolder = path.join(__dirname, "database");

fs.mkdirSync(databaseFolder, { recursive: true });

// Connect to SQLite database
const db = new DatabaseSync(
    path.join(databaseFolder, "aura.db")
);

// Enable foreign key constraints
db.exec("PRAGMA foreign_keys = ON");

// Create users table
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Create products table
db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price INTEGER NOT NULL CHECK (price >= 0),
        category TEXT NOT NULL,
        image TEXT NOT NULL,
        stock INTEGER DEFAULT 10 CHECK (stock >= 0),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Create orders table
db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        total INTEGER NOT NULL CHECK (total >= 0),
        address TEXT NOT NULL,
        status TEXT DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`);

// Create order items table
db.exec(`
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        price INTEGER NOT NULL CHECK (price >= 0),
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
    )
`);

console.log("Database connected successfully!");
console.log("All database tables are ready!");

module.exports = db;