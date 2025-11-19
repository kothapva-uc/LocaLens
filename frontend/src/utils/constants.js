export const APP_NAME = 'FOMO Feed';
export const APP_TAGLINE = 'Live Vibe Share';

export const FORM_VALIDATION = {
  EVENT_NAME_MIN: 3,
  EVENT_NAME_MAX: 100,
  LOCATION_MIN: 2,
  LOCATION_MAX: 100,
  DETAILS_MIN: 10,
  DETAILS_MAX: 1000,
  COMMENT_MIN: 1,
  COMMENT_MAX: 500,
};

export const ERROR_MESSAGES = {
  FILL_ALL_FIELDS: 'Please fill in all required fields.',
  INVALID_EVENT_NAME: 'Event name must be between 3 and 100 characters.',
  INVALID_LOCATION: 'Location must be between 2 and 100 characters.',
  INVALID_DETAILS: 'Details must be between 10 and 1000 characters.',
  INVALID_COMMENT: 'Comment must be between 1 and 500 characters.',
  POST_FAILED: 'Failed to submit post. Please try again.',
  COMMENT_FAILED: 'Failed to submit comment. Please try again.',
  AUTH_FAILED: 'Authentication failed. Please refresh and try again.',
};

export const SUCCESS_MESSAGES = {
  POST_CREATED: 'Post shared successfully!',
  COMMENT_ADDED: 'Comment added successfully!',
  LOCATION_REQUESTED: 'Location request submitted. Thanks for helping!',
};
