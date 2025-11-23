import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

// Use production API URL if on mullaifarms.com domain, otherwise use localhost
const getApiUrl = () => {
  // Check environment variable first
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Then check if we're in browser and on production domain
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname.toLowerCase();
    // Check if we're on the production domain (including www subdomain)
    if (hostname === 'mullaifarms.com' || 
        hostname === 'www.mullaifarms.com') {
      console.log('🌐 Production domain detected:', hostname);
      // Use relative path - Vite proxy will forward to backend
      return '/graphql';
    } else if (hostname === 'api.mullaifarms.com' || hostname.endsWith('.mullaifarms.com')) {
      console.log('🌐 API subdomain detected:', hostname);
      return 'https://api.mullaifarms.com/graphql';
    }
    console.log('🏠 Local development detected:', hostname);
  }
  
  // Default to localhost for development
  return 'http://localhost:8080/graphql';
};

const apiUrl = getApiUrl();
console.log('📡 GraphQL API URL:', apiUrl);

const httpLink = createHttpLink({
  uri: apiUrl,
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

export const apolloClient = new ApolloClient({
  link: from([authLink, httpLink]),
  cache: new InMemoryCache(),
});

