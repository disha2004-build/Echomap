# 🌍 EchoMap – Every Place Has a Story

EchoMap is a location-based storytelling platform where users can explore places through stories, share personal experiences, and discover meaningful memories from around the world.

Users can create stories linked to geographical locations, interact with other users, follow creators, and save interesting places for later.

## ✨ Features

- **User Authentication** – Secure user registration and login.
- **Create Stories** – Share experiences with titles, descriptions, images, categories, and locations.
- **Interactive Map** – Explore stories through a location-based map.
- **Location Picker** – Search and select geographical locations.
- **Explore Stories** – Discover stories shared by the community.
- **Search & Filters** – Search stories by title, location, description, category, or username.
- **Likes & Comments** – Interact with stories shared by other users.
- **User Profiles** – View and edit personal profiles.
- **Follow System** – Follow other users and explore their stories.
- **Notifications** – Receive notifications for social interactions.
- **Saved Places** – Bookmark stories and revisit them later.
- **Image Uploads** – Upload story and profile images using Cloudinary.

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Styling | CSS |
| Maps | Leaflet, React Leaflet |
| HTTP Client | Axios |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Image Storage | Cloudinary |
| Icons | Lucide React |

## 📁 Project Structure

```text
EchoMap/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/disha2004-build/Echomap.git
cd Echomap
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder.

Add your own configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Replace the placeholder values with your own credentials. Never upload your `.env` file to GitHub.

### 5. Run the backend

From the `server` directory:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 6. Run the frontend

From the `client` directory:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Security

- Passwords are hashed before storage.
- Protected API routes require authentication.
- Environment variables are used for sensitive credentials.
- `.env` and `node_modules` are excluded through `.gitignore`.

## 🚀 Future Enhancements

- Story collections and personalized recommendations.
- Travel routes connecting saved places.
- Advanced location-based discovery.
- Improved map exploration features.

## 👩‍💻 Developer

**Disha Poojary**

MCA Student | Full-Stack Development

GitHub: [disha2004-build](https://github.com/disha2004-build)

---

*EchoMap – Every place has a story waiting to be discovered.* 🌍
