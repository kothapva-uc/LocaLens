# FOMO Feed - Project Structure

## Overview
A real-time event sharing app where users post local events/vibes, filter by location, and comment on posts.

## Directory Structure

```
fomo-feed/
├── frontend/                    # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── PostCreator.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── PostFeed.jsx
│   │   │   ├── PostCard.jsx
│   │   │   ├── Auth.jsx
│   │   │   └── LocationSuggestions.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── LocationRequests.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   ├── firebaseService.js
│   │   │   ├── postService.js
│   │   │   ├── commentService.js
│   │   │   └── locationService.js
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── usePosts.js
│   │   │   └── useLocations.js
│   │   ├── utils/
│   │   │   ├── dateUtils.js
│   │   │   ├── locationUtils.js
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   └── index.jsx
│   ├── package.json
│   └── .env.example
│
├── backend/                     # Node.js/Express backend (optional for future)
│   ├── src/
│   │   ├── routes/
│   │   │   ├── posts.js
│   │   │   ├── comments.js
│   │   │   └── locations.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── database/                    # Firestore schema & rules
│   ├── firestore.rules
│   ├── firestore.indexes.json
│   └── schema.md
│
└── README.md
```

## Key Features
- User registration & authentication (Firebase Auth)
- Post events with name, location, date/time, details
- Real-time post feed with sorting by date
- Filter & search by location
- Location dropdown with all posted locations
- "No match" message with location request feature
- Comments on posts
- Nearby location suggestions
