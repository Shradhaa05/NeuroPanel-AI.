import React from 'react';

const GlassCard = ({ children, className = '', hoverEffect = true, id }) => {
  return (
    <div 
      id={id}
      className={`glass-panel rounded-2xl p-6 ${hoverEffect ? 'glass-panel-hover' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export default GlassCard;
