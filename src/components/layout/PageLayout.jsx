/**
 * PageLayout Component
 * Layout wrapper for pages
 */

export const PageLayout = ({ children, maxWidth = '7xl' }) => {
  return (
    <div className={`max-w-${maxWidth} mx-auto px-6 py-8 lg:px-8`}>
      {children}
    </div>
  );
};
