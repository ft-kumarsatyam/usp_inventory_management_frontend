import React from 'react';

interface ProgressBarProps {
  progress?: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress = 0 }) => {
  const colorClass = progress <= 25 ? 'bg-alert' : progress <= 75 ? 'bg-warning' : 'bg-success';
  const barClass = `${colorClass} h-2.5 rounded-full`;

  return (
    <div className="w-full bg-mist rounded-full h-2.5">
      <div className={barClass} style={{ width: `${progress}%` }}></div>
    </div>
  );
};

export default ProgressBar;
