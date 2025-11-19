# Firestore Database Schema

## Collections

### posts
Stores all event posts shared by users.

```
{
  id: string (auto-generated),
  eventName: string,
  location: string,
  details: string,
  userId: string,
  userDisplayName: string,
  timestamp: timestamp,
  comments: array[
    {
      userId: string,
      userDisplayName: string,
      text: string,
      timestamp: timestamp
    }
  ]
}
```

**Indexes:**
- `timestamp` (descending) - for sorting posts by newest first
- `location` + `timestamp` (descending) - for filtering by location

### locationRequests
Stores user requests for events in locations where no posts exist yet.

```
{
  id: string (auto-generated),
  requestedLocation: string,
  userNote: string,
  timestamp: timestamp,
  status: string (pending, fulfilled)
}
```

**Indexes:**
- `timestamp` (descending) - for sorting requests by newest first
- `status` + `timestamp` - for filtering by status

## Security Rules

- **posts**: Public read, authenticated create, user-only update/delete
- **locationRequests**: Public read/create, no update/delete
- All other collections: Deny by default

## Data Validation

### Posts
- eventName: 3-100 characters
- location: 2-100 characters
- details: 10-1000 characters
- userId: required, non-empty
- timestamp: server-generated

### Comments
- text: 1-500 characters
- userId: required, non-empty
- timestamp: server-generated

### Location Requests
- requestedLocation: required, non-empty
- timestamp: server-generated
- status: 'pending' or 'fulfilled'
