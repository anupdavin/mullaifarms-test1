import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaChevronRight } from 'react-icons/fa';

interface BreadcrumbItem {
  label: string;
  path: string;
}

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const paths = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', path: '/' }];

    let currentPath = '';
    paths.forEach((path, index) => {
      currentPath += `/${path}`;
      
      // Format the label
      let label = path
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      // Special cases
      if (path === 'admin') {
        label = 'Admin Dashboard';
      } else if (path === 'puppy' && paths[index + 1]) {
        // Skip the 'puppy' segment, will handle in next iteration
        return;
      } else if (paths[index - 1] === 'puppy') {
        label = 'Puppy Details';
      }

      breadcrumbs.push({ label, path: currentPath });
    });

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  // Don't show breadcrumbs on home page
  if (location.pathname === '/' || location.pathname === '/login') {
    return null;
  }

  return (
    <nav className="bg-warm-50 border-b-2 border-warm-200 py-3">
      <div className="container mx-auto px-4">
        <ol className="flex items-center gap-2 text-sm flex-wrap">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            
            return (
              <React.Fragment key={crumb.path}>
                {index > 0 && (
                  <FaChevronRight className="w-3 h-3 text-warm-400" />
                )}
                <motion.li
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-2"
                >
                  {isLast ? (
                    <span className="text-warm-800 font-semibold flex items-center gap-2">
                      {index === 0 && <FaHome className="w-4 h-4" />}
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      to={crumb.path}
                      className="text-warm-600 hover:text-warm-800 transition-colors flex items-center gap-2 hover:underline"
                    >
                      {index === 0 && <FaHome className="w-4 h-4" />}
                      {crumb.label}
                    </Link>
                  )}
                </motion.li>
              </React.Fragment>
            );
          })}
        </ol>
      </div>
    </nav>
  );
};

