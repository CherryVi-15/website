# IZIH storefront and Cashfree checkout

This release uses the supplied storefront design, photos, product range, and shipping rules. Checkout is guest-only. Product prices include GST. Delivery is ₹20 up to and including ₹100 and free above ₹100. The browser and the order API share the same catalog and Indore delivery PIN list.

## Update your current GitHub and Vercel project

1. In your existing Supabase project, open SQL Editor. Run cashfree-migration.sql before deploying. It accepts the new delivery and pack options and preserves the existing order rows. For a new database only, run schema.sql instead.
2. Upload the contents of this folder to your GitHub repository root. Keep public, api, and server as folders. The production entry point is public/index.html. In your existing repository, remove api/razorpay-webhook.mjs and api/payment-confirm.mjs to retire the old gateway routes. If an account release was uploaded earlier, also remove api/account-config.mjs, api/order-history.mjs, server/auth.mjs and public/store-accounts.js.
3. In Vercel, use the same repository and Production branch. The project root should contain package.json and vercel.json. The included Vercel configuration serves public and builds the API routes. Use the default install command.
4. Keep the existing POSTGRES_URL. In Vercel Project Settings > Environment Variables, add the following variables for the deployment environment you plan to test.

| Variable | Value |
| --- | --- |
| SITE_URL | Your actual HTTPS storefront origin, for example https://www.izih.in |
| CASHFREE_ENV | sandbox for Cashfree test keys, or production for live keys |
| CASHFREE_APP_ID | Cashfree Payment Gateway App ID |
| CASHFREE_SECRET_KEY | Cashfree Payment Gateway Secret Key |
| RESEND_API_KEY | Resend sending API key for confirmation emails |
| ORDER_EMAIL_FROM | Verified sender, for example IZIH <orders@izih.in> |

Store real credentials only in Vercel. The included .env.example contains placeholders. Use a separate test database if testing on a Preview deployment.

## Activate and test

1. In Cashfree, whitelist your actual checkout domain and configure the Payment Success webhook at your SITE_URL followed by /api/cashfree-webhook. Match the Cashfree environment to your credentials. The API sets the browser return URL automatically. Use the canonical storefront domain in SITE_URL to avoid redirects on the webhook route.
2. If you want confirmation emails, verify the sending domain in Resend before setting RESEND_API_KEY and ORDER_EMAIL_FROM. Redeploy after changing environment variables. Orders can still be paid and stored while email is unconfigured.
3. Test a trial cup and a larger order. Verify that Cashfree charges the storefront total, the browser returns to the order status page, and the matching row in izih.orders becomes paid. Check izih.order_items for items. Test a failed payment and confirm it stays unpaid.
4. For a successful payment, the signed Cashfree webhook triggers the email after verifying the payment through Cashfree's API. confirmation_sent_at records when Resend accepted the email. Verify arrival in your test inbox before switching to live credentials.

Existing orders and customer records remain in Supabase. New orders store the shipping details entered at checkout. Historical Razorpay orders are not reprocessed by the Cashfree endpoints.

Official guides:
- Cashfree checkout: https://www.cashfree.com/devstudio/preview/pg/web/checkout
- Cashfree webhook signatures: https://www.cashfree.com/docs/payments/online/webhooks/signature-verification
- Resend sending: https://resend.com/docs/api-reference/emails/send-email
