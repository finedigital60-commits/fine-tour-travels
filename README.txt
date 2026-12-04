FINE TOUR & TRAVELS — WEBSITE + TRAVEL GALLERY ADMIN

WHAT'S INCLUDED
- public/index.html: existing website with a new Travel Gallery section
- public/admin.html: private photo upload and delete panel
- public/assets/: existing vehicle/gallery images
- src/worker.js: API for publishing and deleting travel photos
- wrangler.toml: Cloudflare Worker + static assets + R2 configuration

IMPORTANT
The existing static-only Worker cannot permanently accept customer-visible uploads by itself.
This package adds a Worker API and uses Cloudflare R2 for permanent photo storage. A Cloudflare R2 bucket and one-time Worker deployment/configuration are required before the Admin Panel can publish photos.

SETUP (one-time, from a computer with Node.js and Wrangler)
1. In Cloudflare Dashboard, create an R2 bucket named: fine-tour-travels-gallery
2. Open this package folder in a terminal.
3. Install Wrangler if needed: npm install -g wrangler
4. Log in: wrangler login
5. Set a strong private admin password:
   wrangler secret put ADMIN_PASSWORD
   (type a strong password when prompted; do not share it)
6. Deploy:
   wrangler deploy

After deployment:
- Public website: your Worker URL
- Admin panel: add /admin to the same URL, e.g. https://YOUR-WORKER.workers.dev/admin
- Customers can view Travel Gallery on the public website.
- Only a person with the admin password can upload or delete photos.

SECURITY
Keep the admin URL and password private. Use a long unique password. Do not put the password in index.html or share it with customers.

PHOTO UPLOAD
The panel accepts JPG, PNG and WebP images up to 8 MB. Add the destination name and an optional caption. Uploaded photos are stored in R2 and become visible in the public Travel Gallery.

NOTE
The vehicle cards still use your existing photos/placeholders. This gallery upload feature is for adding trip/destination photos; it does not automatically assign a travel photo to a vehicle card.
