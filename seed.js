
const db = require("./db");

const products = [
    {
        name: "Classic Tote Bag",
        description: "An elegant everyday handbag with a spacious interior.",
        price: 3499,
        category: "Handbags",
        image: "/images/tote.png",
        stock: 15
    },
    {
        name: "Rose Elegance Perfume",
        description: "A soft floral fragrance with a luxurious finish.",
        price: 2999,
        category: "Perfumes",
        image: "/images/perfume.jpg.jpg",
        stock: 20
    },
    {
        name: "Golden Pearl Earrings",
        description: "Minimal pearl earrings for an elegant look.",
        price: 1499,
        category: "Jewellery",
        image: "/images/earrings.png",
        stock: 25
    },
    {
        name: "Hydrating Face Serum",
        description: "A lightweight serum for your daily skincare routine.",
        price: 1899,
        category: "Skincare",
        image: "/images/serum.png",
        stock: 18
    },
    {
        name: "Luxe Shoulder Bag",
        description: "A stylish shoulder bag with a timeless design.",
        price: 4299,
        category: "Handbags",
        image: "/images/shoulder.png",
        stock: 12
    },
    {
        name: "Vanilla Mist",
        description: "A warm and refreshing vanilla fragrance.",
        price: 2499,
        category: "Perfumes",
        image: "/images/mist.png",
        stock: 20
    },
    {
        name: "Minimal Gold Necklace",
        description: "A delicate necklace for everyday styling.",
        price: 1999,
        category: "Jewellery",
        image: "/images/necklace.png",
        stock: 15
    },
    {
        name: "Glow Face Cream",
        description: "A nourishing cream for soft and hydrated skin.",
        price: 2199,
        category: "Skincare",
        image: "/images/cream.png",
        stock: 22
    }
];

const count = db.prepare(
    "SELECT COUNT(*) AS total FROM products"
).get();

if (count.total === 0) {

    const insert = db.prepare(`
        INSERT INTO products
        (name, description, price, category, image, stock)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const product of products) {
        insert.run(
            product.name,
            product.description,
            product.price,
            product.category,
            product.image,
            product.stock
        );
    }

    console.log("8 products added successfully!");

} else {
    console.log("Products already exist in the database.");
}

db.close();
