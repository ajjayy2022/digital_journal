# Digital Class Journal

A comprehensive web application designed to facilitate collaborative learning among students. This platform enables students to document project activities, share media, and receive teacher feedback in a structured, user-friendly environment.

## 🌟 Features

### User Authentication & Management
- **Role-based login system** (Admin, Teacher, Student, Guardian/Parent)
- **Secure authentication** with password hashing
- **Profile management** with photo upload capability
- **Session management** and secure logout

### Project Management
- **Create and join project groups**
- **Collaborative workspace** for team projects
- **Project progress tracking** with visual indicators
- **Member management** with different role permissions

### Assignment System
- **Teachers can post assignments** with due dates and descriptions
- **Students can submit work** online with file uploads
- **Due date reminders** and tracking
- **Grading system** with teacher feedback

### Log Management
- **Daily/Weekly log uploads** with text and media support
- **Project timeline** visualization
- **Media attachment** support (images, documents, PDFs)
- **Organized log history** with timestamps

### Progress Tracking
- **Visual progress indicators** for projects
- **Timeline view** of project activities
- **Completion metrics** and statistics
- **Activity history** with timestamps

### Reporting
- **PDF report generation** for projects
- **Text-based report** alternatives
- **Comprehensive project summaries**
- **Downloadable reports** for offline use

### Group Collaboration
- **Group management** tools
- **Member roles** and permissions
- **Collaborative workspaces**
- **Team progress tracking**

## 🛠️ Technology Stack

### Frontend
- **HTML5** with semantic markup
- **CSS3** with advanced styling and Flexbox/Grid layouts
- **JavaScript** for interactive functionality
- **Font Awesome** icons for enhanced UI
- **Google Fonts** (Poppins) for typography

### Backend
- **Node.js** with Express.js framework for server-side logic
- **RESTful API** architecture for clean separation of concerns
- **JWT tokens** for secure session management
- **Multer** for file upload handling
- **Bcrypt** for password hashing and security
- **Express-validator** for input validation and sanitization
- **CORS** enabled for cross-origin requests
- **Environment variables** for configuration management

### Database
- **SQLite** for development and small-scale deployment
- **Sequelize ORM** for database modeling and migrations
- **Database schema** with proper relationships for:
  - Users (students, teachers, admins, guardians)
  - Projects and project memberships
  - Assignments and submissions
  - Logs with media attachments
  - Progress tracking and reports
- **Database seeders** for initial data setup

### Security
- **HTTPS** enforcement in production
- **Helmet.js** for security headers
- **Rate limiting** to prevent abuse
- **Input validation** on both client and server sides
- **SQL injection prevention** through parameterized queries
- **XSS protection** with content security policy
- **File upload restrictions** with type and size validation
- **Role-based access control** (RBAC) for all endpoints

