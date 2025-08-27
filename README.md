# Ripple Referral API

A modern, type-safe Express.js API built with TypeScript and PostgreSQL for managing referral systems.

## 🚀 Features

- **TypeScript**: Full type safety and modern ES2020+ features
- **PostgreSQL**: Robust relational database with proper indexing
- **Express.js**: Fast, unopinionated web framework
- **Docker**: Easy development setup with PostgreSQL and pgAdmin
- **CRUD Operations**: Complete Create, Read, Update, Delete functionality
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Proper error handling and HTTP status codes
- **Pagination**: Built-in pagination and filtering
- **Security**: Helmet, CORS, and rate limiting

## 🛠️ Tech Stack

- **Backend**: Node.js + Express.js + TypeScript
- **Database**: PostgreSQL 15
- **ORM**: Native PostgreSQL queries with connection pooling
- **Containerization**: Docker + Docker Compose
- **Database Admin**: pgAdmin 4

## 📋 Prerequisites

- Node.js 18+
- Docker and Docker Compose
- npm or yarn

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
git clone <your-repo>
cd rippler-api
npm install
```

### 2. Start PostgreSQL Database

```bash
docker-compose up -d
```

This will start:

- PostgreSQL on port 5432
- pgAdmin on port 8081 (admin@rippler.com / password123)

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rippler
DB_USER=admin
DB_PASSWORD=password123
```

### 4. Run the Application

**Development mode:**

```bash
npm run dev
```

**Production build:**

```bash
npm run build
npm start
```

The API will be available at `http://localhost:2000`
e
## 📊 API Endpoints

### Referrals

| Method | Endpoint               | Description                       |
| ------ | ---------------------- | --------------------------------- |
| GET    | `/api/referrals`       | Get all referrals with pagination |
| GET    | `/api/referrals/stats` | Get referral statistics           |
| GET    | `/api/referrals/:id`   | Get referral by ID                |
| POST   | `/api/referrals`       | Create new referral               |
| PUT    | `/api/referrals/:id`   | Update referral                   |
| DELETE | `/api/referrals/:id`   | Delete referral                   |

### Query Parameters

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `status`: Filter by status (pending, active, inactive, completed)
- `search`: Search in name, email, company, referral code
- `sortBy`: Sort field (default: created_at)
- `sortOrder`: ASC or DESC (default: DESC)

## 🗄️ Database Schema

### ripple_referrals Table

| Column        | Type         | Constraints       | Description                |
| ------------- | ------------ | ----------------- | -------------------------- |
| id            | SERIAL       | PRIMARY KEY       | Auto-incrementing ID       |
| referral_code | VARCHAR(50)  | UNIQUE, NOT NULL  | Unique referral identifier |
| email         | VARCHAR(255) | NOT NULL          | Contact email              |
| first_name    | VARCHAR(100) | NOT NULL          | First name                 |
| last_name     | VARCHAR(100) | NOT NULL          | Last name                  |
| phone         | VARCHAR(20)  | NULL              | Phone number               |
| company       | VARCHAR(255) | NULL              | Company name               |
| position      | VARCHAR(255) | NULL              | Job position               |
| status        | VARCHAR(50)  | DEFAULT 'pending' | Current status             |
| notes         | TEXT         | NULL              | Additional notes           |
| created_at    | TIMESTAMP    | DEFAULT NOW()     | Creation timestamp         |
| updated_at    | TIMESTAMP    | DEFAULT NOW()     | Last update timestamp      |

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm test             # Run tests
```

### Project Structure

```
src/
├── config/          # Database configuration
├── models/          # Data models and business logic
├── routes/          # API route handlers
├── types/           # TypeScript interfaces
└── server.ts        # Main application entry point
```

### TypeScript Configuration

The project uses strict TypeScript configuration with:

- ES2020 target
- Strict mode enabled
- Source maps for debugging
- Declaration files generation

## 🐳 Docker

### Services

- **postgres**: PostgreSQL 15 database
- **pgadmin**: Web-based database administration

### Access Credentials

- **PostgreSQL**: admin/password123
- **pgAdmin**: admin@rippler.com/password123

### Ports

- PostgreSQL: 5432
- pgAdmin: 8081

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Request data validation
- **SQL Injection Protection**: Parameterized queries

## 📝 Example API Usage

### Create a Referral

```bash
curl -X POST http://localhost:3000/api/referrals \
  -H "Content-Type: application/json" \
  -d '{
    "referral_code": "REF003",
    "email": "alice@example.com",
    "first_name": "Alice",
    "last_name": "Johnson",
    "company": "Tech Solutions",
    "position": "Developer"
  }'
```

### Get Referrals with Filters

```bash
curl "http://localhost:3000/api/referrals?page=1&limit=5&status=active&search=tech"
```

### Get Statistics

```bash
curl http://localhost:3000/api/referrals/stats
```

## 🧪 Testing

```bash
npm test
```

## 📚 API Documentation

Once the server is running, you can access:

- **Health Check**: `GET /health`
- **API Base**: `GET /api/referrals`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details
