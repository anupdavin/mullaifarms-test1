import { gql } from '@apollo/client';

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      token
      user {
        id
        email
        name
        role
      }
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      token
      user {
        id
        email
        name
        role
      }
    }
  }
`;

export const GOOGLE_LOGIN = gql`
  mutation GoogleLogin($input: GoogleLoginInput!) {
    googleLogin(input: $input) {
      token
      user {
        id
        email
        name
        role
      }
    }
  }
`;

export const CREATE_PUPPY = gql`
  mutation CreatePuppy($input: PuppyInput!) {
    createPuppy(input: $input) {
      id
      name
      breed
      age
      price
      description
      imageUrl
      videoUrl
      available
    }
  }
`;

export const UPDATE_PUPPY = gql`
  mutation UpdatePuppy($id: ID!, $input: PuppyInput!) {
    updatePuppy(id: $id, input: $input) {
      id
      name
      breed
      age
      price
      description
      imageUrl
      videoUrl
      available
    }
  }
`;

export const DELETE_PUPPY = gql`
  mutation DeletePuppy($id: ID!) {
    deletePuppy(id: $id)
  }
`;

export const CHAT = gql`
  mutation Chat($message: String!) {
    chat(message: $message) {
      response
    }
  }
`;

export const CREATE_INQUIRY = gql`
  mutation CreateInquiry($input: InquiryInput!) {
    createInquiry(input: $input) {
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

export const CREATE_REVIEW = gql`
  mutation CreateReview($input: ReviewInput!) {
    createReview(input: $input) {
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

export const TOGGLE_CHATBOT = gql`
  mutation ToggleChatbot($enabled: Boolean!) {
    toggleChatbot(enabled: $enabled) {
      enabled
    }
  }
`;

export const FORGOT_PASSWORD = gql`
  mutation ForgotPassword($input: ForgotPasswordInput!) {
    forgotPassword(input: $input) {
      message
      success
    }
  }
`;

export const RESET_PASSWORD = gql`
  mutation ResetPassword($input: ResetPasswordInput!) {
    resetPassword(input: $input) {
      message
      success
    }
  }
`;

