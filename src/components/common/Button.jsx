/**
 * Button Component
 * Reusable button with variants
 */

export const Button = ({
  children,
  onClick,
  disabled = false,
  variant = 'primary', // 'primary', 'secondary', 'outline'
  size = 'md', // 'sm', 'md', 'lg'
  className = '',
  type = 'button',
  icon,
}) => {
  const baseClass = 'font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white hover:from-teal-700 hover:to-emerald-700 shadow-sm hover:shadow-md',
    secondary: 'bg-orange-500 text-white hover:bg-orange-600',
    outline: 'text-teal-600 hover:text-teal-700 border-2 border-teal-200 hover:bg-teal-50',
  };
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClass} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};
