# Deploy backend to Vercel (separate repo)

Push **only this backend folder** to a new Git repo and deploy it as a separate Vercel project.

---

## 1. Push only the backend folder to a new repo

Create a new **empty** repo on GitHub (or your Git host), then from your machine:

**From inside the `backend` folder** (this folder):

```bash
cd backend
git init
git add .
git commit -m "Initial commit: backend for Vercel"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_BACKEND_REPO.git
git branch -M main
git push -u origin main
```

Use your real repo URL and branch name if different (e.g. `master`).

The new repo will have at its root: `server.js`, `db.js`, `package.json`, `vercel.json`, etc. (and this file). Do **not** commit `node_modules` or `.env` (`.gitignore` is already set for that).

---

## 2. Create a new Vercel project for the backend

1. Go to [vercel.com](https://vercel.com) and sign in.
2. Click **Add New…** → **Project**.
3. **Import** the backend Git repository you just pushed.
4. **Root Directory**: leave **empty** (repo root is the backend).
5. **Framework Preset**: “Other” or “Node.js”.
6. **Build and Output**: leave defaults.

Do **not** deploy yet—add environment variables next.

---

## 3. Add environment variables in Vercel

In **Configure Project** (or **Project → Settings → Environment Variables**), add:

| Name           | Value                  | Notes |
|----------------|------------------------|--------|
| `DB_HOST`      | Your MySQL host        | From your DB provider (e.g. PlanetScale, Railway) |
| `DB_PORT`      | `3306`                 | Or your DB port |
| `DB_USER`      | Your DB user           | |
| `DB_PASSWORD`  | Your DB password       | |
| `DB_NAME`      | Your database name     | |
| `JWT_SECRET`   | Long random string     | Use a strong secret in production |

Select **Production** (and **Preview** if you want). Then click **Deploy**.

---

## 4. Get the backend URL and connect the frontend

After deployment:

1. Copy the backend URL, e.g. `https://your-backend-name.vercel.app`
2. In your **frontend** Vercel project: **Settings → Environment Variables** → add `VITE_API_URL` = that URL (no trailing slash) → **Redeploy** the frontend.

CORS is already set for `https://netflix-clone-frontend-seven-gules.vercel.app` and `*.vercel.app`.

---

## Checklist

- [ ] New empty repo created on GitHub.
- [ ] From `backend` folder: `git init`, add, commit, add remote, push.
- [ ] Vercel project created from that repo; Root Directory left empty.
- [ ] `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` set in Vercel.
- [ ] Backend deployed; frontend has `VITE_API_URL` set and is redeployed.
