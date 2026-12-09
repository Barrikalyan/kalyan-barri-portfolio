# 🚀 Simple CRUD Admin Dashboard - Setup Guide

Your admin dashboard now works with a **simple local backend** - no Sanity tokens or credentials needed!

## ✅ What's New?

✔️ Simple Node.js backend with Express  
✔️ Local JSON file storage  
✔️ Easy CRUD operations (Create, Read, Update, Delete)  
✔️ **After login → Perform CRUD operations directly**  
✔️ Success/Error alerts on every action  

---

## 📦 Installation & Setup

### Step 1: Install Dependencies

Run this command to install the new backend dependencies:

```bash
npm install
```

This will install:
- `express` - Backend framework
- `cors` - Enable cross-origin requests
- `concurrently` and `wait-on` - Start the API and frontend together, waiting for the API to be ready

### Step 2: Start the Development Servers

Run:

```bash
npm run dev
```

This starts the API on port `3001`, waits until it is ready, and then starts the Vite dev server at `http://localhost:5173`. Keep this command running while using the dashboard. To run only the API, use `npm run server`.

---

## 🎯 How It Works

### Architecture

```
Frontend (Vite + React)
    ↓
API Client (lib/api-client.ts)
    ↓
Express Backend (server.js) on port 3001
    ↓
JSON Files (data/*.json)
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

## 🎮 Using the Dashboard

1. **Login** as admin (use your auth system)
2. **Click Admin Dashboard**
3. **Select a tab**: Projects, Skills, or Certificates
4. **Local development CRUD operations:**
   - ➕ **Add** - Click "Add Project/Skill/Certificate"
   - ✏️ **Edit** - Click the pencil icon on any item
   - 🗑️ **Delete** - Click the trash icon (with confirmation)

5. **Success!** - You'll see a confirmation alert
   - ✅ Created successfully!
   - ✅ Updated successfully!
   - ✅ Deleted successfully!

The deployed production dashboard is read-only and displays the hard-coded data from `lib/site-data.ts`. Update that file and redeploy to publish changes.

---

## 📁 Data Storage

All data is stored in JSON files:

```
portfolio/
└── data/
    ├── projects.json      (All projects)
    ├── skills.json        (All skills)
    └── certificates.json  (All certificates)
```

These files are **automatically created** when you first run the server.

---

## ⚙️ Configuration

To change the backend port, edit `server.js` and update the `/api` proxy target in `vite.config.ts`.

```javascript
const PORT = 3001; // Change this to any available port
```

Production builds use the hard-coded fallback data and do not call the local JSON API. To enable production CRUD later, connect a hosted API backed by persistent storage.

---

## 🆘 Troubleshooting

### ❌ "Cannot POST /api/projects"
- [ ] Check backend is running: `npm run server`
- [ ] Verify port 3001 is not in use
- [ ] Check API URL in `lib/api-client.ts`

### ❌ "Error saving project"
- [ ] Check server console for error messages
- [ ] Ensure all required fields are filled
- [ ] Check browser DevTools → Network tab

### ❌ Backend won't start
- [ ] Kill any process using port 3001
- [ ] Delete `node_modules` and run `npm install` again
- [ ] Check you're in the correct directory

### ❌ Data not persisting
- [ ] Check `data/` directory exists
- [ ] Verify `data/*.json` files are created
- [ ] Check file permissions

---

## 📋 Required Fields

### Projects
- `title` (string)
- `description` (string)
- `technologies` (comma-separated string or array)
- `githubUrl` (string)
- `liveUrl` (string)
- `featured` (boolean)

### Skills
- `name` (string)
- `category` (string: "Frontend", "Backend", "Tools", etc.)
- `proficiency` (number: 0-100)

### Certificates
- `title` (string)
- `issuer` (string)
- `date` (string)
- `certificateUrl` (string)

---

## 🚀 Production Deployment (Optional)

The current production dashboard is read-only. For production CRUD, deploy an API with persistent storage (such as a database or hosted CMS); local JSON files are not shared with Vercel deployments.

---

## ✨ Features

✅ **Zero Configuration** - Works out of the box  
✅ **Local Development** - No external dependencies  
✅ **Data Persistence** - Saved in JSON files  
✅ **CORS Enabled** - Frontend can call backend  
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
