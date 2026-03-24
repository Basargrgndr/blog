import React from 'react';

const Alert = ({ type = 'info', message }) => {
  const alertClasses = {
    info: 'alert-info',
    success: 'alert-success',
    warning: 'alert-warning',
    error: 'alert-error'
  };
  
  const className = `alert ${alertClasses[type] || alertClasses.info}`;
  
  return (
    <div className={className} role="alert">
      {message}
    </div>
  );
};

export default Alert;