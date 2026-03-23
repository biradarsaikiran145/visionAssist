
import React from 'react';

interface ActionCardProps {
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
  className?: string;
}

const ActionCard: React.FC<ActionCardProps> = ({ title, icon, onClick, className = "" }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-6 bg-slate-800/50 hover:bg-slate-700/80 transition-all rounded-3xl border border-slate-700/50 active:scale-95 ${className}`}
      aria-label={title}
    >
      <div className="text-blue-400 mb-4 scale-150">
        {icon}
      </div>
      <span className="text-sm font-bold tracking-wider uppercase text-slate-300">
        {title}
      </span>
    </button>
  );
};

export default ActionCard;
