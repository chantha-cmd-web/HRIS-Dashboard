import React, { useState, useEffect } from 'react';

export const ClockWidget: React.FC = () => {
  const [time, setTime] = useState<string>('00:00:00');
  const [date, setDate] = useState<string>('Loading date...');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTime(
        String(d.getHours()).padStart(2, '0') + ':' +
        String(d.getMinutes()).padStart(2, '0') + ':' +
        String(d.getSeconds()).padStart(2, '0')
      );
      setDate(
        d.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-end justify-center pr-2 select-none">
      <span className="text-lg font-extrabold tracking-wider font-mono text-white leading-none transition-all duration-300">
        {time}
      </span>
      <span className="text-[11px] text-white/70 font-semibold tracking-wide mt-0.5 whitespace-nowrap">
        {date}
      </span>
    </div>
  );
};
