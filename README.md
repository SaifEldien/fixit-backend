# 📦 Fixit Backend API

The Fixit Backend API is a Node.js server responsible for handling authentication, bookings, service management, user profiles, reviews, and notifications for the Fixit service marketplace platform.

This API powers the Fixit Flutter mobile application, enabling real-time service booking between clients and technicians.

## 🚀 Features
### Authentication
- User registration
- Secure login
- JWT authentication
- Email verification
- Password reset
### User Management
- Client accounts
- Technician accounts
- Profile management
### Service System
- Create service listings
- Browse available services
- Technician specialization
### Booking System
- Request service
- Manage booking lifecycle
- Track job status
### Reviews & Ratings
- Submit technician reviews
- Rating system
### Notifications
- Booking updates
- Job requests
- Service completion alerts
### Geo Services
- Technician location services
- Nearby technician search

## 🏗 Architecture
The backend follows a Modular MVC Architecture.
```
src/
│
├── app.js              # Application entry point
│
├── config/             # Configuration files
│   └── db.js
│
├── controllers/        # Business logic
│   ├── authController.js
│   ├── bookingController.js
│   ├── reviewController.js
│   ├── serviceController.js
│   └── userController.js
│
├── middleware/         # Middleware functions
│   └── auth.js
│
├── models/             # Database models
│   ├── User.js
│   ├── Booking.js
│   ├── Review.js
│   └── Inventory.js
│
├── routes/             # API routes
│   ├── authRoutes.js
│   ├── bookingRoutes.js
│   ├── reviewRoutes.js
│   ├── serviceRoutes.js
│   └── userRoutes.js
│
├── services/           # External services
│   └── geoService.js
│
└── utils/              # Utility functions
    ├── constants.js
    ├── notification.js
    └── sendEmail.js
```

## 🛠 Technology Stack
| Technology | Purpose |
| :--- | :--- |
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB | Database |
| Mongoose | ODM for MongoDB |
| JWT | Authentication |
| Nodemailer | Email service |
| Geo Services | Location-based features |

## ⚙️ Installation
1️⃣ **Clone the repository**
```bash
git clone https://github.com/yourusername/fixit-backend.git
```
2️⃣ **Navigate to the project**
```bash
cd fixit-backend
```
3️⃣ **Install dependencies**
```bash
npm install
```
4️⃣ **Setup environment variables**
Create `.env`
```
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```
5️⃣ **Run the server**
```bash
npm start
```
or
```bash
node src/app.js
```

## 📡 API Endpoints
### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/reset-password`
### Users
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`
### Services
- `GET /api/services`
- `POST /api/services`
- `GET /api/services/:id`
### Bookings
- `POST /api/bookings`
- `GET /api/bookings`
- `GET /api/bookings/:id`
- `PUT /api/bookings/:id`
### Reviews
- `POST /api/reviews`
- `GET /api/reviews`
- `GET /api/reviews/:id`

## 🔐 Authentication
The API uses JWT (JSON Web Tokens). Protected routes require a header:
`Authorization: Bearer <token>`
Middleware: `src/middleware/auth.js`

## 📍 Geo Service
The system supports location-based features using: `src/services/geoService.js`
Used for:
- Technician proximity search
- Location filtering

## 📧 Email Service
Email notifications are handled through: `src/utils/sendEmail.js`
Used for:
- Account verification
- Password reset
- Notifications

## 🔔 Notification System
Notification utilities are located in: `src/utils/notification.js`
Used for:
- Booking updates
- Technician alerts
- System messages

## 📌 Future Improvements
- Push notification integration
- WebSocket real-time updates
- Admin dashboard
- Analytics & reporting
- API rate limiting
- Logging & monitoring

## 🧪 Testing
Recommended testing tools:
- Jest
- Supertest

Example:
```bash
npm test
```

## 👨‍💻 Author
Developed by Saif

