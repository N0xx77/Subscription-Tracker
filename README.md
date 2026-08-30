Yes — I'd make it **medium-length**: enough explanation to understand the architecture and how the reminder system works, without turning it into documentation.

# Subscription Tracker

A backend API for managing and tracking recurring subscriptions. The application allows users to create subscriptions, monitor their renewal dates, and receive automated email reminders before a subscription renews.

The project is built with **Node.js, Express.js, MongoDB**, and uses **Upstash Workflow** to handle scheduled reminder tasks.

## ✨ Features

* 🔐 **Authentication** — User registration and login using JWT and bcrypt.
* 💳 **Subscription Management** — Create and manage recurring subscriptions with details such as price, currency, category, frequency, and payment method.
* 📅 **Renewal Tracking** — Automatically calculates renewal dates based on subscription frequency.
* 🔔 **Automated Reminders** — Sends reminders 7, 5, 2, and 1 day before a subscription renewal.
* 📧 **Email Notifications** — Uses Nodemailer to send subscription reminder emails.
* ⏳ **Workflow Scheduling** — Uses Upstash Workflow to schedule tasks for future renewal dates.
* 🛡️ **API Security** — Arcjet is used to protect the application and its API endpoints.
* 🗄️ **MongoDB** — Stores users and subscription data using Mongoose.

## 🛠️ Tech Stack

| Technology       | Purpose             |
| ---------------- | ------------------- |
| Node.js          | Runtime             |
| Express.js       | Backend framework   |
| MongoDB          | Database            |
| Mongoose         | MongoDB ODM         |
| JWT              | Authentication      |
| bcryptjs         | Password hashing    |
| Nodemailer       | Email notifications |
| Upstash Workflow | Scheduled reminders |
| Arcjet           | API security        |
| Day.js           | Date calculations   |

## 📁 Project Structure

```text
Subscription-Tracker/
│
├── config/              # External service configurations
├── controllers/         # Application logic
├── Database/            # MongoDB connection
├── middlewares/         # Authentication, security & error handling
├── models/              # Mongoose models
├── routes/              # API routes
├── utils/               # Utility functions
│
├── app.js               # Application entry point
└── package.json
```

## 🔔 How Reminders Work

When a user creates a subscription, the application starts an **Upstash Workflow** for that subscription.

```text
User creates subscription
          ↓
Save subscription in MongoDB
          ↓
Trigger Upstash Workflow
          ↓
Wait until reminder date
          ↓
Send email reminder
          ↓
Repeat for next reminder
```

The workflow sends reminders:

* **7 days before renewal**
* **5 days before renewal**
* **2 days before renewal**
* **1 day before renewal**

This allows the server to schedule future tasks without keeping a process running continuously just to wait for a renewal date.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/N0xx77/Subscription-Tracker.git
cd Subscription-Tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.development.local` file:

```env
PORT=5500
NODE_ENV=development

DB_URI=your_mongodb_uri

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

ARCJET_KEY=your_arcjet_key
ARCJET_ENV=development

QSTASH_URL=your_qstash_url
QSTASH_TOKEN=your_qstash_token

SERVER_URL=http://localhost:5500

EMAIL_PASSWORD=your_email_password
```

### 4. Start the development server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5500
```

## 🔑 Main API Routes

| Method | Endpoint                                   | Description              |
| ------ | ------------------------------------------ | ------------------------ |
| POST   | `/api/v1/auth/sign-up`                     | Register a new user      |
| POST   | `/api/v1/auth/sign-in`                     | Login                    |
| POST   | `/api/v1/subscriptions`                    | Create subscription      |
| GET    | `/api/v1/subscriptions/user/:id`           | Get user's subscriptions |
| PUT    | `/api/v1/subscriptions/:id/cancel`         | Cancel subscription      |
| POST   | `/api/v1/workflows/subscription/remainder` | Handle reminder workflow |

## 📌 Subscription Example

```json
{
  "name": "YouTube Premium",
  "price": 199,
  "currency": "INR",
  "frequency": "monthly",
  "category": "entertainment",
  "startDate": "2026-08-01T00:00:00.000Z",
  "paymentMethod": "Credit Card"
}
```

The renewal date can be calculated automatically based on the subscription frequency.
