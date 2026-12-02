# 📚 API DOCUMENTATION

## Welnaceuticals API - Saroni Wellness

Base URL: `https://api.welnaceuticals.in/api/v1`

---

## Authentication

### Send Phone OTP
```
POST /auth/phone/send-otp
Body: { "phone": "+919876543210" }
Response: { "success": true, "maskedPhone": "+91******10", "expiresIn": 300 }
```

### Verify OTP
```
POST /auth/phone/verify-otp
Body: { "phone": "+919876543210", "otp": "123456" }
Response: { "success": true, "user": {...}, "tokens": { "accessToken": "...", "refreshToken": "..." } }
```

### Send Magic Link
```
POST /auth/email/send-link
Body: { "email": "user@example.com" }
```

### Refresh Token
```
POST /auth/refresh
Body: { "refreshToken": "..." }
```

### Get Current User
```
GET /auth/me
Headers: Authorization: Bearer <token>
```

---

## Products

### List Products
```
GET /products?category=skin-cure&minPrice=100&maxPrice=1000&featured=true&page=1&limit=20
```

### Featured Products
```
GET /products/featured
```

### Get by Slug
```
GET /products/slug/:slug
```

### Search
```
GET /products/search?q=skin
```

---

## Categories

### List All
```
GET /categories
```

### Get by Slug
```
GET /categories/:slug
```

---

## Cart

### Get Cart
```
GET /cart
Headers: Authorization: Bearer <token>
```

### Add to Cart
```
POST /cart/add
Body: { "productId": "...", "quantity": 1 }
```

### Remove from Cart
```
DELETE /cart/:productId
```

---

## Orders

### Create Order
```
POST /orders
Body: { "shippingAddressId": "...", "paymentMethod": "COD", "couponCode": "SAVE10" }
```

### List Orders
```
GET /orders?status=DELIVERED&page=1
```

### Get Order
```
GET /orders/:id
```

### Cancel Order
```
POST /orders/:id/cancel
Body: { "reason": "Changed my mind" }
```

---

## AI Consultant

### Chat
```
POST /ai/chat
Body: { "message": "I have skin problems", "conversationId": "..." }
Response: { "conversationId": "...", "message": "...", "recommendations": [...] }
```

### Get Conversations
```
GET /ai/conversations
```

---

## Payments

### Create Razorpay Order
```
POST /payments/razorpay/create-order
Body: { "orderId": "..." }
```

### Verify Payment
```
POST /payments/razorpay/verify
Body: { "razorpay_order_id": "...", "razorpay_payment_id": "...", "razorpay_signature": "...", "orderId": "..." }
```

---

## Admin Endpoints

### Dashboard Stats
```
GET /admin/dashboard
```

### All Orders
```
GET /orders/admin/all?status=PENDING
```

### Update Order Status
```
PATCH /orders/:id/status
Body: { "status": "SHIPPED", "trackingNumber": "AWB123" }
```

---

## Error Responses

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

Codes: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `DUPLICATE_ENTRY`

---

© Saroni Wellness
