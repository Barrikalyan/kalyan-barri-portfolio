# Portfolio Admin and Sanity Setup

The admin dashboard stores projects, skills, and certificates in the shared Sanity dataset. Local JSON files are only used by the one-time import command; they are not the live database.

---

## 📦 Installation & Setup

### Step 1: Install Dependencies

Install the project dependencies:

```bash
npm install
```

### Step 2: Configure Local Environment

Add these values to `.env.local` in the repository root. Keep existing entries and do not commit this file:

```text
VITE_SANITY_PROJECT_ID=your-sanity-project-id
VITE_SANITY_DATASET=production
SANITY_API_TOKEN=your-server-only-editor-token
ADMIN_EMAIL=your-admin-email
ADMIN_PASSWORD=your-strong-admin-password
SESSION_SECRET=your-random-secret-at-least-32-characters
```

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`SANITY_API_TOKEN`, `ADMIN_PASSWORD`, and `SESSION_SECRET` must not use a `VITE_` prefix. Never put the Sanity write token in browser code or share it in chat.

### Step 3: Import Existing Local Content

After configuring `.env.local`, import the current projects, skills, certificates, and local images:

```bash
npm run sanity:migrate
```

The importer creates only documents whose IDs are not already in Sanity. It can be run again safely; existing documents are skipped.

### Step 4: Start Local Development

```bash
npm run dev
```

This starts the local API and Vite. The API reads and writes to Sanity using the server-only token in `.env.local`; local edits therefore appear in the deployed site too.

---

## 🎯 How It Works

### Architecture

```
Frontend (Vite + React)
    ↓
API Client (lib/api-client.ts)
    ↓
Same-origin API (Vercel functions in production; Express locally)
    ↓
Sanity dataset (production)
```

### Endpoints Available

**Projects:**
- `GET /api/projects` - Fetch all projects
- `POST /api/projects` - Create project
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

**Skills:**
- `GET /api/skills` - Fetch all skills
- `POST /api/skills` - Create skill
- `PATCH /api/skills/:id` - Update skill
- `DELETE /api/skills/:id` - Delete skill

**Certificates:**
- `GET /api/certificates` - Fetch all certificates
- `POST /api/certificates` - Create certificate
- `PATCH /api/certificates/:id` - Update certificate
- `DELETE /api/certificates/:id` - Delete certificate

---

Reads are public. Create, update, and delete requests require the server-verified admin session cookie.

## 🎮 Using the Dashboard

1. **Login** with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in the environment
2. **Click Admin Dashboard**
3. **Select a tab**: Projects, Skills, or Certificates
4. **CRUD Operations:**
   - ➕ **Add** - Click "Add Project/Skill/Certificate"
   - ✏️ **Edit** - Click the pencil icon on any item
   - 🗑️ **Delete** - Click the trash icon (with confirmation)

5. **Success!** - You'll see a confirmation alert
   - ✅ Created successfully!
   - ✅ Updated successfully!
   - ✅ Deleted successfully!

---

## ⚙️ Configuration

For Vercel, add the same environment variables under **Project Settings → Environment Variables**. Set `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` as public configuration, and set `SANITY_API_TOKEN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` as server-only values for Production (and Preview if used). Redeploy after setting or changing environment variables.

Leave `VITE_API_BASE_URL` unset so the portfolio uses the same-origin `/api` functions. The API token is only used by server-side code. The admin login uses an HttpOnly, signed session cookie; browser local storage is not used to authorize writes.

---

## 🆘 Troubleshooting

### API reports missing Sanity configuration
- [ ] Confirm `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` are set.
- [ ] Confirm `SANITY_API_TOKEN` is set in the server environment and has Editor permissions.
- [ ] Restart `npm run dev` after changing `.env.local`.

### ❌ "Error saving project"
- [ ] Check server console for error messages
- [ ] Ensure all required fields are filled
- [ ] Check browser DevTools → Network tab

### Admin login does not work
- [ ] Confirm `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` are set locally and in Vercel.
- [ ] Use a new strong password; the previous frontend-only login was not secure.
- [ ] Redeploy after changing Vercel environment variables.

### Existing content is missing
- [ ] Run `npm run sanity:migrate` after setting the local Sanity environment variables.
- [ ] Confirm the Vercel project uses the same Sanity project ID and `production` dataset.

---

## 📋 Required Fields

### Projects
- `title` (string)
- `description` (string)
- `technologies` (comma-separated string or array)
- `githubUrl` (string)
- `liveUrl` (string)
- `featured` (boolean)
- `image` (PNG, JPEG, GIF, WebP, or AVIF; maximum 3 MB)

### Skills
- `name` (string)
- `category` (string: "Frontend", "Backend", "Tools", etc.)
- `proficiency` (number: 0-100)

### Certificates
- `title` (string)
- `issuer` (string)
- `date` (string)
- `certificateUrl` (string)
- `image` (PNG, JPEG, GIF, WebP, or AVIF; maximum 3 MB)

---

## 🚀 Production Deployment

The `api/` functions are deployed alongside the Vite site on Vercel. Add the environment variables above in Vercel, make sure the Sanity API token remains server-only, and redeploy. Admin changes made locally or on the deployed site then write to the same Sanity dataset.

---

## ✨ Features

✅ **Shared Data** - Sanity stores content for local and deployed sites
✅ **Protected Writes** - Server-verified login and HttpOnly session cookie
✅ **Local Development** - Vite proxies requests to the local API
✅ **Error Handling** - Detailed error messages
✅ **Success Alerts** - User feedback on every action

---

## 📞 Need Help?

If something isn't working:

1. Check the **server console** for error messages
2. Check the **browser console** (F12 → Console tab)
3. Check the **Network tab** to see API requests

---

Done! Your admin dashboard is ready to use. 🎉

Login → Add/Edit/Delete sections → That's it! 🚀
