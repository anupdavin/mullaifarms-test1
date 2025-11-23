import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { FaBars, FaTimes } from 'react-icons/fa';

const LogoImage: React.FC = () => {
  const [logoError, setLogoError] = useState(false);

  return (
            <motion.div 
              className="relative h-14 w-14 md:h-16 md:w-16 flex items-center justify-center"
              animate={{
                rotate: logoError ? [0, 10, -10, 0] : [0, 5, -5, 0],
              }}
              transition={{
                duration: logoError ? 2 : 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              {!logoError ? (
                <img
                  src="/logo.png"
                  alt="MullaiFarm Logo"
                  className="h-full w-full object-contain"
                  style={{ minHeight: '56px', minWidth: '56px' }}
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="text-3xl md:text-4xl">🐕</span>
              )}
            </motion.div>
  );
};

export const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <motion.header 
      className="bg-white border-b-2 border-warm-200 shadow-sm sticky top-0 z-50"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, type: 'spring' }}
    >
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link to="/" className="text-2xl font-bold text-warm-800 hover:text-warm-600 transition-colors flex items-center gap-3">
            <LogoImage />
            <span className="hidden sm:inline">MullaiFarm</span>
          </Link>
        </motion.div>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-6 items-center">
          <Link to="/" className="text-warm-700 hover:text-warm-800 font-medium transition-colors">
            Home
          </Link>
          {isAuthenticated ? (
            <>
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="text-warm-700 hover:text-warm-800 font-medium transition-colors">
                  Admin Dashboard
                </Link>
              )}
              <span className="text-warm-600">Hello, {user?.name}</span>
              {user?.role === 'ADMIN' && (
                <span className="text-xs bg-warm-200 text-warm-800 px-3 py-1 rounded-full border border-warm-300 font-semibold">ADMIN</span>
              )}
              <motion.button
                onClick={logout}
                className="bg-warm-800 text-white px-5 py-2 rounded-lg hover:bg-warm-700 transition-all border-2 border-warm-800 font-medium"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                Logout
              </motion.button>
            </>
          ) : (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link to="/login" className="bg-warm-800 text-white px-5 py-2 rounded-lg hover:bg-warm-700 transition-all border-2 border-warm-800 font-medium inline-block">
                Login
              </Link>
            </motion.div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-warm-700 hover:text-warm-800 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden border-t-2 border-warm-200 bg-white"
          >
            <div className="container mx-auto px-4 py-4 space-y-3">
              <Link
                to="/"
                className="block py-2 text-warm-700 hover:text-warm-800 font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              {isAuthenticated ? (
                <>
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="block py-2 text-warm-700 hover:text-warm-800 font-medium transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <div className="py-2 text-warm-600">
                    Hello, {user?.name}
                    {user?.role === 'ADMIN' && (
                      <span className="ml-2 text-xs bg-warm-200 text-warm-800 px-2 py-1 rounded-full border border-warm-300 font-semibold">ADMIN</span>
                    )}
                  </div>
                  <motion.button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full bg-warm-800 text-white px-5 py-2 rounded-lg hover:bg-warm-700 transition-all border-2 border-warm-800 font-medium text-left"
                    whileTap={{ scale: 0.98 }}
                  >
                    Logout
                  </motion.button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="block w-full bg-warm-800 text-white px-5 py-2 rounded-lg hover:bg-warm-700 transition-all border-2 border-warm-800 font-medium text-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

