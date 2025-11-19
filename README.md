# FOMO Feed - Live Vibe Share

A real-time event sharing app where users post local events, filter by location, and engage with their community through comments.

## Features

- **User Registration & Authentication** - Firebase Auth with anonymous and email/password options
- **Post Events** - Share events with name, location, date/time (auto-timestamped), and details
- **Real-Time Feed** - Live updates as posts are created
- **Location Filtering** - Filter posts by location with dropdown of all posted locations
- **Comments** - Engage with posts through real-time comments
- **Location Requests** - Request events for locations with no posts yet
- **Nearby Suggestions** - Get suggestions for similar locations when no exact match found

## Project Structure

```
fomo-feed/
├── frontend/          # React + Vite frontend
├── backend/           # Express.js backend (optional)
└── database/          # Firestore configuration
```

## Getting Started

### Prerequisites

- Node.js 16+
- Firebase project with Firestore enabled
- npm or yarn

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Add your Firebase credentials to `.env`

5. Start development server:
```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Backend Setup (Optional)

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Add Firebase Admin credentials to `.env`

5. Start server:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Database Setup

1. Go to Firebase Console
2. Create a Firestore database
3. Copy the security rules from `database/firestore.rules` to your Firestore rules
4. Create the required indexes as specified in `database/schema.md`

## API Endpoints (Backend)

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/location/:location` - Get posts by location
- `POST /api/posts` - Create new post

### Comments
- `POST /api/comments/:postId` - Add comment to post

### Locations
- `GET /api/locations` - Get all unique locations
- `GET /api/locations/requests` - Get location requests
- `POST /api/locations/request` - Request a location

## Tech Stack

### Frontend
- React 18
- Vite
- Firebase SDK
- Tailwind CSS
- Axios

### Backend
- Express.js
- Firebase Admin SDK
- Express Validator
- CORS

### Database
- Firestore

## Environment Variables

### Frontend (.env)
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Backend (.env)
```
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=
CORS_ORIGIN=http://localhost:5173
```

## Development

### Frontend
- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend
- `npm run dev` - Start dev server with nodemon
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Deployment

### Frontend
1. Build: `npm run build`
2. Deploy `dist/` folder to Vercel, Netlify, or Firebase Hosting

### Backend
1. Deploy to Heroku, Railway, or any Node.js hosting
2. Set environment variables in hosting platform
3. Run `npm start`

## Future Enhancements

- Image/video uploads
- User profiles
- Event categories
- Geolocation-based filtering
- Push notifications
- User ratings/reviews
- Event RSVP functionality
- Admin dashboard for location requests

## License

MIT
