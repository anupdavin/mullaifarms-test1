import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { FaBars, FaTimes, FaMoon, FaSun } from 'react-icons/fa';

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
                  className="h-full w-full object-contain opacity-90"
                  style={{ minHeight: '56px', minWidth: '56px' }}
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="text-3xl md:text-4xl opacity-90">🐕</span>
              )}
            </motion.div>
  );
};

export const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <motion.header 
      className="bg-white/95 dark:bg-warm-900/95 backdrop-blur-md border-b-2 border-warm-200 dark:border-warm-700 shadow-sm sticky top-0 z-50"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, type: 'spring', stiffness: 100, damping: 20 }}
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-3 md:py-4 flex justify-between items-center">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link to="/" className="text-2xl font-bold text-warm-800 dark:text-warm-100 hover:text-warm-600 dark:hover:text-warm-300 transition-colors flex items-center gap-3">
            <LogoImage />
            <span className="hidden sm:inline">MullaiFarm</span>
          </Link>
        </motion.div>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-8 items-center">
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}>
            <Link to="/" className="text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors relative group">
              Home
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-warm-800 dark:bg-warm-200 transition-all group-hover:w-full"></span>
            </Link>
          </motion.div>
          {/* Dark Mode Toggle */}
          <motion.button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-warm-700 dark:text-warm-200 hover:bg-warm-100 dark:hover:bg-warm-800 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <FaSun className="w-5 h-5" /> : <FaMoon className="w-5 h-5" />}
          </motion.button>
          {isAuthenticated ? (
            <>
              {user?.role === 'SUPERADMIN' && (
                <>
                  <Link to="/superadmin" className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-bold transition-colors flex items-center gap-1">
                    👑 SuperAdmin
                  </Link>
                  <Link to="/admin" className="text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors">
                    Admin Panel
                  </Link>
                </>
              )}
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors">
                  Admin Dashboard
                </Link>
              )}
              <span className="text-warm-600 dark:text-warm-300">Hello, {user?.name}</span>
              {user?.role === 'SUPERADMIN' && (
                <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full border border-purple-400 font-semibold flex items-center gap-1">
                  👑 SUPERADMIN
                </span>
              )}
              {user?.role === 'ADMIN' && (
                <span className="text-xs bg-warm-200 text-warm-800 px-3 py-1 rounded-full border border-warm-300 font-semibold">ADMIN</span>
              )}
              <motion.button
                onClick={logout}
                className="bg-warm-800 dark:bg-warm-700 text-white px-5 py-2.5 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 transition-all border-2 border-warm-800 dark:border-warm-700 font-medium shadow-md hover:shadow-lg"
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
              <Link to="/login" className="bg-warm-800 dark:bg-warm-700 text-white px-5 py-2.5 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 transition-all border-2 border-warm-800 dark:border-warm-700 font-medium inline-block shadow-md hover:shadow-lg">
                Login
              </Link>
            </motion.div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-3">
          <motion.button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-warm-700 dark:text-warm-200 hover:bg-warm-100 dark:hover:bg-warm-800 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <FaSun className="w-5 h-5" /> : <FaMoon className="w-5 h-5" />}
          </motion.button>
          <button
            className="text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden border-t-2 border-warm-200 dark:border-warm-700 bg-white dark:bg-warm-900"
          >
            <div className="container mx-auto px-4 py-4 space-y-3">
              <Link
                to="/"
                className="block py-2 text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              {isAuthenticated ? (
                <>
                  {user?.role === 'SUPERADMIN' && (
                    <>
                      <Link
                        to="/superadmin"
                        className="block py-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-bold transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        👑 SuperAdmin Panel
                      </Link>
                      <Link
                        to="/admin"
                        className="block py-2 text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    </>
                  )}
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="block py-2 text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <div className="py-2 text-warm-600 dark:text-warm-300">
                    Hello, {user?.name}
                    {user?.role === 'ADMIN' && (
                      <span className="ml-2 text-xs bg-warm-200 dark:bg-warm-700 text-warm-800 dark:text-warm-200 px-2 py-1 rounded-full border border-warm-300 dark:border-warm-600 font-semibold">ADMIN</span>
                    )}
                  </div>
                  <motion.button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full bg-warm-800 dark:bg-warm-700 text-white px-5 py-2 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 transition-all border-2 border-warm-800 dark:border-warm-700 font-medium text-left"
                    whileTap={{ scale: 0.98 }}
                  >
                    Logout
                  </motion.button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="block w-full bg-warm-800 dark:bg-warm-700 text-white px-5 py-2 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 transition-all border-2 border-warm-800 dark:border-warm-700 font-medium text-center"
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

