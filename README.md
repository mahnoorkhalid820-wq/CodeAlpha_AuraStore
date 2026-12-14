
# Aura Store | Full-Stack E-Commerce Website

Aura Store is a modern, responsive e-commerce website developed as part of my Full-Stack Development Internship at CodeAlpha.

The platform offers a luxury shopping experience for handbags, perfumes, jewellery and skincare products, combining an elegant user interface with a functional backend and database.

## Features

- Elegant and responsive storefront
- Dynamic product catalogue
- Product search and category filtering
- Detailed product information
- Interactive shopping cart
- Automatic subtotal calculation
- Persistent shopping cart
- User registration and login
- Session-based authentication
- Checkout with Cash on Delivery
- Order placement and order history
- Automatic inventory updates
- SQLite database integration

## Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Server and REST APIs |
| SQLite | Database management |
| Git & GitHub | Version control |

## Product Categories

- Handbags
- Perfumes
- Jewellery
- Skincare

## Project Structure

    CodeAlpha_AuraStore/
    ├── public/
    │   ├── images/
    │   ├── index.html
    │   ├── style.css
    │   └── script.js
    ├── database/
    ├── db.js
    ├── seed.js
    ├── server.js
    ├── package.json
    ├── package-lock.json
    ├── .env.example
    ├── .gitignore
    └── README.md

## Installation and Setup

### Prerequisites

- Node.js 24 LTS or a compatible newer version
- npm
- Git

### 1. Clone the repository

    git clone https://github.com/mahnoorkhalid820-wq/CodeAlpha_AuraStore.git

### 2. Open the project directory

    cd CodeAlpha_AuraStore

### 3. Install dependencies

    npm install

### 4. Configure environment variables

Create a .env file in the root directory using
.env.example as a reference.

    PORT=3000
    SESSION_SECRET=your_unique_secret_key

Replace the example secret with a strong random value.

### 5. Initialize the database and products

    node seed.js

### 6. Start the server

    node server.js

### 7. Open the website

Visit http://localhost:3000 in your browser.

Keep the server terminal running while using the website.

## Database Structure

The application uses four relational database tables:

- users: Stores registered customer accounts.
- products: Stores product information and inventory.
- orders: Stores customer orders and delivery details.
- order_items: Stores individual purchased products.

## Shopping Workflow

1. Browse or search for products.
2. Select a product and add it to the shopping cart.
3. Register or log in to an account.
4. Proceed to checkout.
5. Enter delivery information.
6. Confirm the order using Cash on Delivery.
7. View previous orders through the account section.

## Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web application development
- REST API development and integration
- Relational database management
- User authentication and session management
- Frontend and backend communication
- Responsive web design
- E-commerce workflow implementation
- Git and GitHub version control

## Future Enhancements

- Online payment gateway integration
- Admin dashboard
- Product reviews and ratings
- Wishlist functionality
- Advanced inventory management
- Cloud deployment

## Developer

**Mahnoor Khalid**

Software Engineering Student | NUML

Full-Stack Development Internship Project — CodeAlpha

GitHub: https://github.com/mahnoorkhalid820-wq

## Acknowledgements

This project was developed as part of the CodeAlpha
internship to strengthen my practical understanding
of full-stack web development.

This is an educational demonstration project and
does not process real online payments.
