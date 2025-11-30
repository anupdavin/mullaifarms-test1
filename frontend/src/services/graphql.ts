import { ApolloClient, InMemoryCache, createHttpLink, from, ApolloLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import toast from 'react-hot-toast';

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
        // Use API subdomain when on production domain
        return 'https://api.mullaifarms.com/graphql';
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
// Always log in browser for debugging
if (typeof window !== 'undefined') {
  console.log('📡 GraphQL API URL:', apiUrl);
  console.log('🌐 Current hostname:', window.location.hostname);
  console.log('🌐 Full URL:', window.location.href);
  console.log('🔍 Domain check:', {
    hostname: window.location.hostname.toLowerCase(),
    isMullaifarms: window.location.hostname.toLowerCase() === 'mullaifarms.com' || window.location.hostname.toLowerCase() === 'www.mullaifarms.com',
    env: import.meta.env.MODE,
    viteApiUrl: import.meta.env.VITE_API_URL
  });
}

const httpLink = createHttpLink({
  uri: apiUrl,
  // Add credentials for CORS
  credentials: 'include',
  // Add fetch options
  fetchOptions: {
    mode: 'cors',
  },
});

// Request/Response logging link
const loggingLink = new ApolloLink((operation, forward) => {
  if (typeof window !== 'undefined') {
    console.log('🚀 GraphQL Request:', {
      operationName: operation.operationName,
      variables: operation.variables,
      uri: apiUrl,
      headers: operation.getContext().headers
    });
  }
  return forward(operation).map((response: any) => {
    if (typeof window !== 'undefined') {
      console.log('✅ GraphQL Response:', {
        operationName: operation.operationName,
        hasData: !!response.data,
        hasErrors: !!response.errors,
        dataKeys: response.data ? Object.keys(response.data) : [],
        puppiesCount: response.data?.puppies?.length || 0
      });
      if (response.errors) {
        console.error('❌ GraphQL Errors:', response.errors);
      }
      if (response.data?.puppies) {
        console.log('🐶 Puppies received:', response.data.puppies.length, 'puppies');
      }
    }
    return response;
  });
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
      'X-API-Version': 'v1', // API Versioning
    },
  };
});

// Error handling link for concurrency errors
const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  if (networkError) {
    const statusCode = (networkError as any).statusCode;
    if (statusCode === 503) {
      toast.error('Maximum concurrent users reached. Please try again in a few moments.', {
        duration: 5000,
        icon: '⚠️',
      });
    } else if (networkError.message.includes('concurrent users') || networkError.message.includes('temporarily unavailable')) {
      toast.error('Service temporarily unavailable. Maximum concurrent users reached.', {
        duration: 5000,
        icon: '⚠️',
      });
    }
  }
  
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path }) => {
      console.error(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      );
    });
  }
  
  // Log network errors
  if (networkError) {
    console.error('[Network error]:', networkError);
    console.error('Request URL:', operation.getContext().uri || apiUrl);
  }
});

export const apolloClient = new ApolloClient({
  link: from([errorLink, loggingLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'network-only',
      errorPolicy: 'all',
    },
    query: {
      fetchPolicy: 'network-only',
      errorPolicy: 'all',
    },
  },
});

