# PollPulse — Live Polling & Voting App

Real-time poll creation and voting app. Built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io for live vote updates.

## Features
- User signup/login with JWT authentication
- Create polls with 2+ options
- Vote once per poll (per user)
- Live results update instantly for everyone viewing the poll (Socket.io)
- Poll creator can close a poll
- Responsive UI (Tailwind CSS)

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, Recharts, Socket.io-client, React Router
- **Backend:** Node.js, Express, Socket.io
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt

## Project Structure
```
pollpulse/
├── backend/
│   ├── config/db.js
│   ├── models/          (User.js, Poll.js)
│   ├── controllers/     (authController.js, pollController.js)
│   ├── routes/           (authRoutes.js, pollRoutes.js)
│   ├── middleware/auth.js
│   ├── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── context/AuthContext.jsx
    │   ├── components/   (Navbar, PollCard, ResultsChart)
    │   ├── pages/         (Dashboard, CreatePoll, PollView, Login, Register)
    │   └── App.jsx, main.jsx
    └── .env.example
```

---

## 1. Local Setup

### Prerequisites
- Node.js (v18+)
- A MongoDB database — either:
  - Free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (recommended), or
  - Local MongoDB installed on your machine

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGO_URI, JWT_SECRET, CLIENT_URL
npm run dev
```
Backend runs on `http://localhost:5000`

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env: set VITE_API_URL=http://localhost:5000
npm run dev
```
Frontend runs on `http://localhost:5173`

Open `http://localhost:5173` in your browser — sign up, create a poll, and open it in two browser tabs to see real-time vote updates.

---

## 2. Deployment

### Option A — Free hosting (easiest, good for portfolio)

**Database:** MongoDB Atlas
1. Create a free cluster at mongodb.com/cloud/atlas
2. Add a database user, whitelist IP `0.0.0.0/0` (allow from anywhere)
3. Copy the connection string into `MONGO_URI`

**Backend:** Render (or Railway)
1. Push your code to GitHub
2. On render.com → New Web Service → connect your repo → select `backend` folder as root
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`)

**Frontend:** Vercel (or Netlify)
1. On vercel.com → New Project → import repo → set root directory to `frontend`
2. Add environment variable `VITE_API_URL` = your Render backend URL
3. Deploy

After deploying, update the backend's `CLIENT_URL` env variable to your Vercel frontend URL (for CORS), and redeploy the backend.

---

### Option B — Deploy on your own VPS (DigitalOcean / AWS EC2 / Hostinger)

This is the "real server" experience — good for learning Nginx, PM2, and SSL.

**1. Set up the server**
```bash
# SSH into your VPS
ssh root@your_server_ip

# Install Node.js, Nginx, and Git
sudo apt update
sudo apt install -y nodejs npm nginx git
sudo npm install -g pm2
```

**2. Clone and set up backend**
```bash
git clone <your-repo-url> pollpulse
cd pollpulse/backend
npm install
cp .env.example .env
nano .env   # fill in MONGO_URI, JWT_SECRET, CLIENT_URL (your domain)

# Start with PM2 so it stays running
pm2 start server.js --name pollpulse-backend
pm2 save
pm2 startup
```

**3. Build and serve frontend**
```bash
cd ../frontend
npm install
nano .env   # set VITE_API_URL to your domain, e.g. https://yourdomain.com
npm run build
# This creates a frontend/dist folder with static files
```

**4. Configure Nginx**
Create `/etc/nginx/sites-available/pollpulse`:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Serve React build
    root /root/pollpulse/frontend/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    # Proxy API requests to Node backend
    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Proxy Socket.io (websocket) requests
    location /socket.io/ {
        proxy_pass http://localhost:5000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

Enable it:
```bash
sudo ln -s /etc/nginx/sites-available/pollpulse /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**5. Add free SSL (HTTPS)**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

**6. Point your domain**
In your domain registrar, add an A record pointing to your VPS IP address.

Done — your app is live at `https://yourdomain.com` with real-time voting working over HTTPS.

---

## Notes
- If votes don't update live in production, double-check the Nginx `/socket.io/` block — websocket proxying needs the `Upgrade` headers shown above.
- To reset a poll, delete it from MongoDB Atlas / your database directly (no delete route is included by default — easy to add if needed).
