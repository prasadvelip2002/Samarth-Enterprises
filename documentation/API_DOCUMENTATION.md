# Samarth Enterprises — REST API Documentation

Base URL (Development): `http://localhost:5000`  
Interactive OpenAPI / Swagger UI: `http://localhost:5000/swagger`

All responses follow a consistent envelope:
```json
{
  "success": true,
  "message": "Success",
  "data": { ... },
  "errors": null
}
```

## Authentication & Account (`/api/auth`)
- `POST /api/auth/register` — Register customer account (`FullName`, `Email`, `Phone`, `Password`, optional `CompanyName`)
- `POST /api/auth/login` — Authenticate and receive JWT Access Token + Refresh Token
- `POST /api/auth/refresh` — Rotate refresh token and issue new access token
- `POST /api/auth/forgot-password` — Generate password reset token
- `POST /api/auth/reset-password` — Reset password using token
- `GET /api/auth/profile` *(Auth)* — Fetch authenticated user profile
- `PUT /api/auth/profile` *(Auth)* — Update profile & GST/company info
- `POST /api/auth/change-password` *(Auth)* — Change password
- `GET / POST /api/auth/addresses` *(Auth)* — List or add customer delivery addresses
- `PUT / DELETE /api/auth/addresses/{id}` *(Auth)* — Update or delete saved address

## Catalog (`/api/categories`, `/api/brands`, `/api/products`, `/api/reviews`)
- `GET /api/categories` — List active categories (`includeInactive=true` for staff)
- `POST / PUT / DELETE /api/categories` *(Admin/InventoryManager)*
- `GET /api/brands` — List active brands
- `POST / PUT / DELETE /api/brands` *(Admin/InventoryManager)*
- `GET /api/products` — Search, filter (`categorySlug`, `brandSlug`, `productType`, `minPrice`, `maxPrice`, `inStock`, `featured`), sort (`latest`, `price_asc`, `price_desc`, `popularity`), and paginate
- `GET /api/products/{slugOrId}` — Product details, images, specifications, and approved reviews
- `GET /api/products/{id}/related` — Related products
- `POST / PUT / DELETE /api/products` *(Admin/InventoryManager)*
- `POST /api/products/{id}/reviews` *(Auth)* — Submit verified or customer review
- `GET / PATCH /api/reviews` *(Admin)* — Moderate reviews

## Cart & Wishlist (`/api/cart`, `/api/wishlist`)
- `GET /api/cart` — Fetch logged-in user cart or guest cart via `?guestToken=...`
- `POST /api/cart/items` — Add product to cart
- `PUT /api/cart/items/{cartItemId}` — Update item quantity
- `DELETE /api/cart/items/{cartItemId}` — Remove item
- `POST /api/cart/coupon` — Validate and apply coupon code
- `POST /api/cart/merge` *(Auth)* — Merge guest cart into customer cart upon sign-in
- `GET /api/wishlist` *(Auth)* & `POST /api/wishlist/toggle/{productId}` *(Auth)*

## Checkout, Orders, Payments & Coupons
- `POST /api/checkout` — Transactional order creation, stock deduction, `InventoryTransaction` audit trail, and optional Razorpay order initialization
- `GET /api/checkout/pincode/{pincode}` — Check serviceability & installation zone
- `POST /api/payments/razorpay/verify` — HMAC-SHA256 signature verification (orders are never marked Paid without backend verification)
- `GET /api/orders` *(Auth)* — Customer order history or Admin order management (`adminView=true`)
- `GET /api/orders/{id}` *(Auth)* — Order details & payment records
- `PUT /api/orders/{id}/status` *(Admin/SalesManager)* — Update order & payment status
- `POST /api/orders/{id}/cancel` *(Auth)* — Customer cancellation with automatic inventory restock
- `GET / POST / PUT / DELETE /api/coupons`

## Business Modules (`/api/rentals`, `/api/services`, `/api/amc`, `/api/enquiries`, `/api/white-label`)
- `GET /api/rentals` & `POST / PUT / DELETE /api/rentals`
- `POST /api/rentals/requests`, `GET /api/rentals/requests`, `PUT /api/rentals/requests/{id}/status`
- `GET /api/services`, `POST /api/services/requests`, `GET /api/services/requests`, `PUT /api/services/requests/{id}/status`
- `GET / POST / PUT / DELETE /api/amc`
- `POST / GET /api/enquiries`, `PUT /api/enquiries/{id}/status`
- `POST / GET /api/white-label`, `PUT /api/white-label/{id}/status`

## Admin ERP, Inventory, CMS & Uploads
- `GET /api/admin/dashboard` — Live KPI aggregations & chart series
- `GET /api/admin/dashboard/notifications` & `POST /api/admin/dashboard/notifications/{id}/read`
- `GET /api/reports/summary` — Date-range business report
- `GET / PUT /api/inventory` & `GET /api/inventory/transactions`
- `GET / PATCH /api/customers`
- `GET / POST / PUT /api/users`
- `GET / POST / PUT / DELETE /api/banners`, `/api/testimonials`
- `GET / PUT /api/content`, `/api/settings`
- `POST /api/uploads/image` *(Admin/InventoryManager)* — Validated multipart image upload (`.jpg`, `.jpeg`, `.png`, `.webp`, max 5 MB)
