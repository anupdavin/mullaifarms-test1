import { apolloClient } from './graphql';
import { REGISTER, LOGIN, GOOGLE_LOGIN } from '../graphql/mutations';
import { GET_ME } from '../graphql/queries';

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  turnstileToken?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  turnstileToken?: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role?: string;
  };
}

export const authService = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apolloClient.mutate({
      mutation: REGISTER,
      variables: { input: data },
    });
    return response.data.register;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apolloClient.mutate({
      mutation: LOGIN,
      variables: { input: data },
    });
    return response.data.login;
  },

  googleLogin: async (idToken: string): Promise<AuthResponse> => {
    const response = await apolloClient.mutate({
      mutation: GOOGLE_LOGIN,
      variables: { input: { idToken } },
    });
    return response.data.googleLogin;
  },

  getMe: async () => {
    const response = await apolloClient.query({
      query: GET_ME,
      fetchPolicy: 'network-only',
    });
    return response.data.me;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    apolloClient.clearStore();
  },
};
