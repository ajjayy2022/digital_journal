# Digital Class Journal - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v16.0.0 or higher)
- **npm** (v8.0.0 or higher)
- **Git** (for version control)
- **SQLite** (optional, for database management)

## Quick Start

### 1. Clone the Repository
```bash
git clone [repository-url]
cd digital_journal
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy the `.env.example` file to `.env` and update the values:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_DIALECT=sqlite
DB_STORAGE=./src/database/digital_journal.db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# File Upload Configuration
UPLOAD_DIR=./public/uploads
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=jpg,jpeg,png,gif,pdf,doc,docx
```

### 4. Initialize Database
```bash
# Run database migrations
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### 5. Start the Development Server
```bash
# Start in development mode
npm run dev

# Or start in production mode
npm start
```

The application will be available at `http://localhost:3000`

## Project Structure

```
digital_journal/
├── src/
│   ├── backend/
│   │   ├── server.js          # Main server file
│   │   ├── config/            # Database and app configuration
│   │   ├── routes/            # API route handlers
│   │   ├── models/            # Database models
│   │   ├── middleware/        # Custom middleware
│   │   └── controllers/       # Business logic controllers
│   ├── frontend/
│   │   ├── css/               # Stylesheets
│   │   ├── js/                # JavaScript modules
│   │   ├── pages/             # Individual page components
│   │   └── components/        # Reusable UI components
│   └── database/
│       ├── migrations/        # Database schema migrations
│       └── seeds/             # Initial data seeds
├── public/
│   ├── index.html             # Main HTML file
│   ├── images/                # Static images
│   └── uploads/               # User uploaded files
├── tests/
│   ├── unit/                  # Unit tests
│   └── integration/           # Integration tests
├── package.json               # Dependencies and scripts
├── .env                       # Environment variables
└── README.md                  # Project documentation
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start the production server |
| `npm run dev` | Start development server with auto-reload |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed database with initial data |
| `npm run db:reset` | Reset and re-seed database |

## Development Workflow

### 1. Starting Development
```bash
npm run dev
```
This starts the server with nodemon for auto-reload on file changes.

### 2. Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testNamePattern="Auth"
```

### 3. Database Management
```bash
# Create new migration
npx sequelize-cli migration:generate --name create-users

# Run pending migrations
npm run db:migrate

# Rollback last migration
npx sequelize-cli db:migrate:undo

# Reset database
npm run db:reset
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create new project

### Assignments
- `GET /api/assignments` - Get all assignments
- `POST /api/assignments` - Create new assignment

### Logs
- `GET /api/logs` - Get all logs
- `POST /api/logs` - Create new log

### Uploads
- `POST /api/upload` - Upload single file
- `POST /api/upload/multiple` - Upload multiple files

### Reports
- `GET /api/reports` - Get all reports
- `POST /api/reports/generate` - Generate new report
- `GET /api/reports/:id/download` - Download report

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port number | 3000 |
| `NODE_ENV` | Environment mode | development |
| `JWT_SECRET` | Secret key for JWT tokens | required |
| `DB_DIALECT` | Database type | sqlite |
| `DB_STORAGE` | Database file path | ./src/database/digital_journal.db |
| `MAX_FILE_SIZE` | Maximum upload file size | 5242880 |
| `ALLOWED_FILE_TYPES` | Allowed file extensions | jpg,jpeg,png,gif,pdf,doc,docx |

### Database Configuration

For SQLite (default):
```env
DB_DIALECT=sqlite
DB_STORAGE=./src/database/digital_journal.db
```

For PostgreSQL:
```env
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=digital_journal
DB_USER=your_username
DB_PASSWORD=your_password
```

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm run dev
```

#### 2. Database Connection Issues
- Ensure SQLite file path is writable
- Check database permissions
- Verify database configuration in `.env`

#### 3. Missing Dependencies
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### 4. Upload Issues
- Check upload directory permissions
- Verify file size limits
- Ensure allowed file types are configured

### Debug Mode
Enable debug logging by setting:
```env
NODE_ENV=development
```

## Production Deployment

### 1. Build and Optimize
```bash
npm run build
```

### 2. Environment Variables
Set production environment variables:
```env
NODE_ENV=production
PORT=80
JWT_SECRET=your-production-secret-key
```

### 3. Process Management
Use PM2 for production:
```bash
npm install -g pm2
pm2 start src/backend/server.js --name digital-journal
pm2 save
pm2 startup
```

### 4. Reverse Proxy (Nginx)
Example Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads {
        alias /path/to/digital_journal/public/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Add tests for new functionality
5. Run tests: `npm test`
6. Commit your changes: `git commit -am 'Add feature'`
7. Push to the branch: `git push origin feature-name`
8. Submit a pull request

## Support

For issues and questions:
- Check the [Issues](https://github.com/your-repo/issues) page
- Review the [Documentation](docs/)
- Contact the development team

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.