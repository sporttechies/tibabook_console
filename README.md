# TibaBook Admin Portal (Next.js 14, TypeScript)

For the TibaBook team only. Suggested domain: admin.tibabook.com.

    cp .env.example .env.local
    npm install
    npm run dev          # http://localhost:3002

Sign in with a platform admin created via `node scripts/create-admin.js` on the API.
Add this origin (and the live one) to the API's CORS_ORIGIN.

Part 1 features: approve, reject or suspend hospitals, set the per-booking commission, notifications.
