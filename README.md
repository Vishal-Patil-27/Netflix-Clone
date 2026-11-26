# 🎬 Netflix Clone

A full-stack Netflix-inspired web application developed as an independent project using HTML, CSS, JavaScript, Node.js, Express.js and MongoDB.

## 📌 About The Project

Netflix Clone is a movie streaming platform-inspired web application designed to provide a Netflix-like user experience.

The project includes a frontend built with HTML, CSS and JavaScript, along with a backend developed using Node.js, Express.js and MongoDB.

## ✨ Features

- Netflix-inspired user interface
- Movie browsing and catalogue
- Movie search and genre filtering
- User registration and login
- JWT-based authentication
- Secure password hashing
- User session management
- Demo subscription functionality
- REST API integration
- MongoDB database integration

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Authentication & Security**
- JSON Web Token (JWT)
- bcryptjs
- HTTP-only Cookies
- Helmet
- Express Rate Limit

**Tools**
- Git
- GitHub
- VS Code
- Git LFS

## 📂 Project Structure

```text
Netflix-Clone/
│
├── Client/
│
├── Server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── package-lock.json
│
├── .gitattributes
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vishal-Patil-27/Netflix-Clone.git
```

### 2. Navigate to the Project

```bash
cd Netflix-Clone
```

### 3. Download Git LFS Files

```bash
git lfs install
git lfs pull
```

### 4. Install Backend Dependencies

```bash
cd Server
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the Server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 6. Start the Backend

```bash
npm run dev
```

Configure the frontend to use the appropriate backend API URL before running the application.

## 👨‍💻 Developer

**Vishal Patil**

GitHub: https://github.com/Vishal-Patil-27

Project Repository: https://github.com/Vishal-Patil-27/Netflix-Clone

## ⚠️ Disclaimer

This project is independently developed for educational and portfolio purposes. It is inspired by Netflix and is not affiliated with or endorsed by Netflix.

Subscription functionality is for demonstration purposes only and does not process real payments.