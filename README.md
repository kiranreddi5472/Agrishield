# AGRISHIELD v2.0
**AI Powered Farm-To-Customer Marketplace**

A full-stack agriculture e-commerce platform built using React, Django REST Framework, MySQL, and Machine Learning, enabling farmers to create stores, sell products directly to customers, and receive intelligent agricultural recommendations.

## Project Architecture
![Architecture Diagram](./submission_docs/Architecture_Diagram.pdf)

The platform is designed with a decoupled architecture:
1. **Frontend**: React (Vite) interacting via Axios.
2. **Backend**: Django REST Framework serving JSON APIs and JWT Authentication.
3. **Database**: MySQL handling relational data.
4. **Machine Learning**: Scikit-Learn models exposed via Django views.

## Screenshots
- **Customer Marketplace**: High-quality product grids and dynamic shopping cart.
- **Farmer Dashboard**: Store management and product uploading.
- **Admin Dashboard**: Verification and approval of farmer stores.
- **ML Dashboard**: Interactive forms for Crop, Yield, Fertilizer, and Price predictions.

## Core Features
- **Customer Marketplace**: Premium e-commerce UI (Search, Categories, Cart, Wishlist, Order Tracking).
- **Farmer Dashboard**: Store management, product inventory, and ML-assisted insights.
- **Admin Dashboard**: Verification and approval of farmer stores.
- **Machine Learning**: Crop Recommendation, Yield Prediction, Price Prediction, and Fertilizer Recommendation.

---

## Quick Start Guide

**Step 1:** Install MySQL
**Step 2:** Create database: `CREATE DATABASE agrishield_db;`
**Step 3:** Import schema: `mysql -u root -p agrishield_db < db_schema.sql`
**Step 4:** Import data: `mysql -u root -p agrishield_db < sample_data.sql`
**Step 5:** Install Python dependencies: `cd backend && pip install -r requirements.txt`
**Step 6:** Run Django Backend: `python manage.py runserver`
**Step 7:** Install Frontend dependencies: `cd frontend && npm install`
**Step 8:** Run React Frontend: `npm run dev`
**Step 9:** Login using test credentials provided in `Test_Credentials.txt`

---

## Future Enhancements
- **Online Payments**: Integration with UPI and Razorpay for seamless digital transactions.
- **Live Delivery Tracking**: Real-time GPS tracking of placed orders.
- **AI Chatbot for Farmers**: 24/7 multilingual assistant for agricultural queries.
- **Multi-language Support**: Native localization for English, Telugu, and Hindi to support regional farmers.

---

## API Documentation
Base URL: `http://127.0.0.1:8000/api/`

- `POST /users/register/` - Register a new user
- `POST /users/login/` - Login and receive JWT tokens
- `GET, POST /marketplace/stores/` - Manage Stores
- `GET, POST /marketplace/products/` - Manage Products
- `GET, POST /marketplace/orders/` - Order placement and tracking
- `GET, POST /marketplace/wishlists/` - Manage user wishlist
- `POST /ml/predict/crop/` - ML Crop Prediction

---
© 2026 AgriShield Market. All Rights Reserved.
