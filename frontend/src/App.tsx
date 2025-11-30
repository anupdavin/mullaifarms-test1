import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { apolloClient } from './services/graphql';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ChatWidget } from './components/chat/ChatWidget';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';
import { PuppyDetailPage } from './pages/public/PuppyDetailPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { InquiryList } from './components/admin/InquiryList';
import { AboutPage, FAQPage, PrivacyPage, TermsPage } from './pages/public/InfoPages';
import { ScrollToTop } from './components/common/ScrollToTop';
import { ThemeProvider } from './components/common/ThemeProvider';
import { ComparisonProvider, ComparisonBar } from './components/puppy/ComparisonFeature';
import { RecentlyViewedProvider, RecentlyViewedFloatingButton } from './components/puppy/RecentlyViewed';

const queryClient = new QueryClient();

function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ComparisonProvider>
            <RecentlyViewedProvider>
              <BrowserRouter>
              <ScrollToTop />
              <Header />
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/puppy/:id" element={<PuppyDetailPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin={true}>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/inquiries"
                  element={
                    <ProtectedRoute requireAdmin={true}>
                      <InquiryList />
                    </ProtectedRoute>
                  }
                />
              </Routes>
              <Footer />
              <ChatWidget />
              <ComparisonBar />
              <RecentlyViewedFloatingButton />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: '#333',
                    color: '#fff',
                    borderRadius: '10px',
                  },
                  success: {
                    iconTheme: {
                      primary: '#4ade80',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </BrowserRouter>
          </RecentlyViewedProvider>
        </ComparisonProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ApolloProvider>
  );
}

export default App;
