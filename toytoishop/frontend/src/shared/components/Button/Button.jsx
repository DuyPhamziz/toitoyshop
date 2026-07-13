import './common.css';

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, ...props }) => {
  return (
    <button 
      className={`btn btn-${variant} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} 
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;