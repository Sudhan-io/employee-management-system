Here is a simple, step-by-step checklist to run this project on your computer after closing Antigravity.

### 📋 Prerequisites (One-time Setup)
Make sure you have these installed on your Windows machine:
1. **Node.js**: Download and install from [nodejs.org](https://nodejs.org/). (This provides the `node` and `npm` commands).
2. **MongoDB Community Server**: Download and install from [mongodb.com](https://www.mongodb.com/try/download/community). (Make sure it is running in the background).

---

### 🚀 How to Run the Project (Every Time)

Since the dependencies are already installed, you only need to start the servers:

#### Step 1: Open the Project Folder
Open your terminal (Command Prompt, PowerShell, or Git Bash) and navigate to the project directory:
```bash
cd "C:\Users\SUDHAN D\.gemini\antigravity\scratch\college-assessment-project"
```

#### Step 2: Start the Backend Server
1. In your terminal, go to the `backend` folder:
   ```bash
   cd backend
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
   *You should see a message saying `Server is running on port 5000` and `MongoDB Connected`.*

#### Step 3: Start the Frontend Server
1. Open a **new, separate terminal window** (do not close the backend terminal).
2. Navigate to the project folder and go to the `frontend` folder:
   ```bash
   cd "C:\Users\SUDHAN D\.gemini\antigravity\scratch\college-assessment-project\frontend"
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
   *You should see a message saying `Local: http://localhost:5173/`.*

#### Step 4: Open Your Browser
Open your web browser and go to:
👉 **`http://localhost:5173`**

You are now ready to add, edit, search, and delete departments and employees!