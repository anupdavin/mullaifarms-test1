import { gql } from '@apollo/client';

export const GET_HEALTH = gql`
  query GetHealth {
    health {
      status
      message
    }
  }
`;

export const GET_PUPPIES = gql`
  query GetPuppies {
    puppies {
      id
      name
      breed
      age
      price
      description
      imageUrl
      videoUrl
      backgroundImageUrl
      available
      videoAvailable
    }
  }
`;

export const GET_PUPPY = gql`
  query GetPuppy($id: ID!) {
    puppy(id: $id) {
      id
      name
      breed
      age
      price
      description
      imageUrl
      videoUrl
      backgroundImageUrl
      available
      videoAvailable
    }
  }
`;

export const GET_REVIEWS = gql`
  query GetReviews {
    reviews {
      id
      puppyId
      customerName
      customerEmail
      rating
      comment
      imageUrl
      verified
      createdAt
    }
  }
`;

export const GET_REVIEWS_BY_PUPPY = gql`
  query GetReviewsByPuppy($puppyId: ID!) {
    reviewsByPuppy(puppyId: $puppyId) {
      id
      puppyId
      customerName
      customerEmail
      rating
      comment
      imageUrl
      verified
      createdAt
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id
      email
      name
      role
    }
  }
`;

export const GET_INQUIRIES = gql`
  query GetInquiries {
    inquiries {
      id
      puppyId
      name
      email
      phone
      message
      status
      createdAt
      whatsappUrl
    }
  }
`;

export const GET_INQUIRY = gql`
  query GetInquiry($id: ID!) {
    inquiry(id: $id) {
      id
      puppyId
      name
      email
      phone
      message
      status
      createdAt
      whatsappUrl
    }
  }
`;

export const GET_CHATBOT_STATUS = gql`
  query GetChatbotStatus {
    chatbotStatus {
      enabled
    }
  }
`;
