# Deployment & External Credentials Guide

## 1. Required Production Credentials (Backend Only)

Never place secret keys in `frontend/.env*` (`NEXT_PUBLIC_*`). Configure all secrets on the ASP.NET Core backend via environment variables or a secret manager:

| Setting Key / Env Variable | Purpose | Required For |
| :--- | :--- | :--- |
| `ConnectionStrings__DefaultConnection` | PostgreSQL connection string (`Host=...;Port=5432;Database=samarth_enterprises;Username=...;Password=...`) | Database connectivity |
| `Jwt__Key` | Strong 32+ character cryptographic signing secret | JWT access tokens |
| `Razorpay__KeyId` | Razorpay live/test Key ID (`rzp_live_...` or `rzp_test_...`) | Live Razorpay online payments |
| `Razorpay__KeySecret` | Razorpay Key Secret used for HMAC-SHA256 signature verification | Verifying online payments |
| `Smtp__Host`, `Smtp__Port`, `Smtp__Username`, `Smtp__Password`, `Smtp__FromEmail` | SMTP relay credentials (e.g., AWS SES, Zoho Mail, SendGrid, Google Workspace) | Automated order, rental, service & white-label emails |
| `Cors__AllowedOrigins__0` | Production frontend domain (e.g., `https://samarthenterprises.in`) | CORS security |

---

## 2. Frontend Environment Variables

In `frontend/.env.production`:
```env
NEXT_PUBLIC_API_URL=https://api.samarthenterprises.in
NEXT_PUBLIC_SITE_URL=https://samarthenterprises.in
```

---

## 3. Client Go-Live Handoff Checklist

1. **Replace Demo Data:** Sign in to `/admin` and update product names, official manufacturer datasheets/specifications, INR pricing, and stock counts.
2. **Upload Official Media:** Upload product photographs and brand logos via **Admin → Products** and **Admin → Banners**.
3. **Update Contact Details:** Verify primary/secondary phone numbers (`+91 90829 93647` / `+91 83569 13805`), WhatsApp number, email, and service address in **Admin → Contact Information**.
4. **Update Testimonials & Policies:** Replace sample demo testimonials in **Admin → Website Content** (`Testimonials Manager`) and finalize Privacy, Terms, Refund, and Shipping policy pages.
5. **Rotate Default Admin Password:** Change the seeded `admin@samarthenterprises.in` password immediately before public launch.
6. **Configure Razorpay & SMTP:** Supply production Razorpay and SMTP environment variables on the backend host.
