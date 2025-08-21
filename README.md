# Genuine Property Platform

A full-stack web application for comparing authentic real estate listings from verified sources.

## Features

- **User Authentication**: Secure registration and login system with JWT
- **Property Management**: Add, edit, and delete property listings
- **Search & Filter**: Advanced search functionality with multiple filters
- **Responsive Design**: Mobile-first responsive design
- **Real-time Updates**: Dynamic property loading and updates
- **Verified Listings**: All properties are verified for authenticity

## Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design with CSS Grid and Flexbox
- Modern UI with smooth animations
- Modular JavaScript architecture

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT authentication
- RESTful API design
- Security middleware (Helmet, CORS, Rate limiting)

## Project Structure

```
genuine-property-platform/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── models/
│   │   ├── User.js
│   │   ├── Property.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── properties.js
│   │   ├── users.js
│   │   └── reviews.js
│   └── middleware/
│       └── auth.js
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js
│       ├── api.js
│       ├── auth.js
│       └── properties.js
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd genuine-property-platform/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your configuration:
   ```
   MONGODB_URI=mongodb://localhost:27017/genuine-property
   JWT_SECRET=your-super-secret-jwt-key
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   ```

5. Start MongoDB (if running locally)

6. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. The frontend is ready to use - no build process required
2. Simply open `frontend/index.html` in your browser
3. For development, you can use a local server:
   ```bash
   # Using Python
   python -m http.server 3000
   
   # Using Node.js
   npx serve frontend
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Properties
- `GET /api/properties` - Get all properties (with filters)
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create new property (auth required)
- `PUT /api/properties/:id` - Update property (auth required)
- `DELETE /api/properties/:id` - Delete property (auth required)

### Reviews
- `GET /api/reviews/property/:propertyId` - Get reviews for property
- `POST /api/reviews` - Create review (auth required)
- `PUT /api/reviews/:id` - Update review (auth required)
- `DELETE /api/reviews/:id` - Delete review (auth required)

## Usage

1. **Register/Login**: Create an account or login to access full features
2. **Browse Properties**: View all available properties on the home page
3. **Search & Filter**: Use the search bar and filters to find specific properties
4. **Add Property**: Logged-in users can add new property listings
5. **View Details**: Click on any property to see detailed information
6. **Contact Sellers**: Contact property owners (feature to be implemented)

## Development

### Adding New Features

1. **Backend**: Add new routes in the appropriate route file
2. **Frontend**: Update the corresponding JavaScript module
3. **Styling**: Add styles to the CSS file

### Database Schema

#### User Model
- name: String (required)
- email: String (required, unique)
- password: String (hashed)
- phone: String
- createdAt: Date
- updatedAt: Date

#### Property Model
- title: String (required)
- description: String
- price: Number (required)
- location: String (required)
- bedrooms: Number
- bathrooms: Number
- area: Number (sq ft)
- type: String (house, apartment, condo, townhouse)
- images: [String]
- features: [String]
- yearBuilt: Number
- verified: Boolean (default: false)
- sellerId: ObjectId (ref: User)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Future Enhancements

- [ ] Image upload functionality
- [ ] Real-time chat between buyers and sellers
- [ ] Property comparison tool
- [ ] Map integration for location visualization
- [ ] Advanced search with map boundaries
- [ ] Property favorites/bookmarks
- [ ] Email notifications
- [ ] Property analytics dashboard

## License

This project is licensed under the MIT License.
