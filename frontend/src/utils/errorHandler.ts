// Error handler utility for user-friendly error messages

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    // Check for concurrency limit error
    if (error.message.includes('503') || error.message.includes('concurrent users') || error.message.includes('temporarily unavailable')) {
      return 'Maximum concurrent users reached. Please try again in a few moments.';
    }
    
    // Check for network errors
    if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
      return 'Unable to connect to the server. Please check your internet connection.';
    }
    
    // Return the error message
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return 'An unexpected error occurred. Please try again.';
};

export const isConcurrencyError = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.includes('503') || 
           error.message.includes('concurrent users') || 
           error.message.includes('temporarily unavailable');
  }
  return false;
};
