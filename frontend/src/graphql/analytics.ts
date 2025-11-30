import { gql } from '@apollo/client';

// Analytics Queries
export const GET_PUPPY_VIEW_COUNT = gql`
  query GetPuppyViewCount($puppyId: ID!) {
    puppyViewCount(puppyId: $puppyId)
  }
`;

export const GET_PUPPY_CONVERSION_METRICS = gql`
  query GetPuppyConversionMetrics($puppyId: ID!) {
    puppyConversionMetrics(puppyId: $puppyId) {
      views
      inquiries
      videoPlays
      wishlistAdds
      conversionRate
      videoEngagementRate
    }
  }
`;

export const GET_POPULAR_PUPPIES = gql`
  query GetPopularPuppies($days: Int) {
    popularPuppies(days: $days) {
      puppyId
      views
    }
  }
`;

export const GET_OVERALL_ANALYTICS = gql`
  query GetOverallAnalytics($days: Int) {
    overallAnalytics(days: $days) {
      period
      since
      events {
        VIEW
        INQUIRY
        VIDEO_PLAY
        WISHLIST_ADD
        SHARE
      }
      conversionRate
    }
  }
`;

// Booking Mutations & Queries
export const CREATE_BOOKING = gql`
  mutation CreateBooking($input: BookingInput!) {
    createBooking(input: $input) {
      id
      puppyId
      customerName
      customerEmail
      customerPhone
      bookingAmount
      status
      paymentId
      paymentStatus
      expiresAt
      notes
      createdAt
    }
  }
`;

export const CONFIRM_BOOKING = gql`
  mutation ConfirmBooking($id: ID!, $paymentId: String!) {
    confirmBooking(id: $id, paymentId: $paymentId) {
      id
      status
      paymentStatus
      confirmedAt
    }
  }
`;

export const CANCEL_BOOKING = gql`
  mutation CancelBooking($id: ID!, $reason: String!) {
    cancelBooking(id: $id, reason: $reason) {
      id
      status
      cancelledAt
      cancellationReason
    }
  }
`;

export const GET_MY_BOOKINGS = gql`
  query GetMyBookings {
    myBookings {
      id
      puppyId
      customerName
      bookingAmount
      status
      paymentStatus
      expiresAt
      createdAt
    }
  }
`;

export const GET_PUPPY_BOOKINGS = gql`
  query GetPuppyBookings($puppyId: ID!) {
    puppyBookings(puppyId: $puppyId) {
      id
      customerName
      customerEmail
      customerPhone
      bookingAmount
      status
      paymentStatus
      expiresAt
      createdAt
    }
  }
`;
