# 🌐 Guide: Uploading KineTic to GitHub

This guide walks you through publishing **KineTic** to your personal GitHub profile so anyone in the world can clone and run it.

---

## 🔒 Security Pre-Check

Before pushing to GitHub, confirm that:
1. `.gitignore` is present in the root directory (it automatically excludes `node_modules`, `dist`, and `.env`).
2. Your `.env` file contains no private API keys that you wouldn't want public.
3. The server `.env.example` file is included with template placeholders.

---

## 🚀 Method 1: Upload via Command Line (Git)

### Step 1: Create a New Repository on GitHub
1. Go to [https://github.com/new](https://github.com/new).
2. Name your repository: **`kinetic`** (or `kinetic-financial-terminal`).
3. Set visibility to **Public** (or **Private**).
4. **Leave "Initialize this repository with a README" UNCHECKED** (we already have comprehensive README and getting started files).
5. Click **Create repository**.

---

### Step 2: Initialize Git and Push

Open PowerShell or your terminal in the project directory:
```powershell
cd C:\Users\aryan\.gemini\antigravity\scratch\kinetic
```

Run the following commands:

```bash
# 1. Initialize local Git repository
git init

# 2. Add all source files (node_modules is excluded automatically)
git add .

# 3. Create initial commit
git commit -m "feat: initial commit for KineTic financial terminal"

# 4. Set default branch to main
git branch -M main

# 5. Link to your GitHub repository (replace YOUR_USERNAME with your GitHub handle)
git remote add origin https://github.com/YOUR_USERNAME/kinetic.git

# 6. Push code to GitHub
git push -u origin main
```

> **GitHub Login Prompt:**
> When prompted for credentials, enter your GitHub username. For the password, use a **GitHub Personal Access Token (Classic)** with the `repo` scope, or sign in via browser if Git Credential Manager opens.

---

## 🖥️ Method 2: Upload via VS Code (No Commands Needed)

If you use VS Code:
1. Open the folder `C:\Users\aryan\.gemini\antigravity\scratch\kinetic` in VS Code.
2. Click on the **Source Control** icon on the left sidebar (or press `Ctrl + Shift + G`).
3. Click **"Publish to GitHub"**.
4. Select **"Publish to GitHub public repository"**.
5. VS Code will automatically upload all code and create the repo for you!

---

## 📦 Method 3: Upload via GitHub Desktop

1. Download and open [GitHub Desktop](https://desktop.github.com/).
2. Click **File** > **Add Local Repository**.
3. Choose `C:\Users\aryan\.gemini\antigravity\scratch\kinetic`.
4. Click **Create a repository** if prompted.
5. Click **Publish repository** to push it to your GitHub account.

---

## 👥 How Others Can Clone and Run Your Project

Once your repo is public, share your GitHub link (e.g. `https://github.com/YOUR_USERNAME/kinetic`).

Others can run it on their machine with just 3 commands:

```bash
# 1. Clone repository
git clone https://github.com/YOUR_USERNAME/kinetic.git
cd kinetic

# 2. Install dependencies
npm install

# 3. Start backend & frontend
npm run dev:server
# and in a second terminal:
npm run dev:client
```
They can refer directly to `GETTING_STARTED.md` for full instructions.
