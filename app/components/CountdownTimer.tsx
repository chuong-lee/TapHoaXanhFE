'use client';

import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: Date;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate, className = '' }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = targetDate.getTime() - new Date().getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0
        });
      }
    };

    // Tính toán thời gian ban đầu
    calculateTimeLeft();

    // Cập nhật mỗi giây
    const timer = setInterval(calculateTimeLeft, 1000);

    // Cleanup interval khi component unmount
    return () => clearInterval(timer);
  }, [targetDate]);

  const formatNumber = (num: number): string => {
    return num < 10 ? `0${num}` : `${num}`;
  };

  return (
    <div className={`countdown-timer ${className}`}>
      <div className="timer-item">
        <span className="number">{formatNumber(timeLeft.days)}</span>
        <span className="label">Ngày</span>
      </div>
      <div className="timer-item">
        <span className="number">{formatNumber(timeLeft.hours)}</span>
        <span className="label">Giờ</span>
      </div>
      <div className="timer-item">
        <span className="number">{formatNumber(timeLeft.minutes)}</span>
        <span className="label">Phút</span>
      </div>
      <div className="timer-item">
        <span className="number">{formatNumber(timeLeft.seconds)}</span>
        <span className="label">Giây</span>
      </div>
    </div>
  );
};

export default CountdownTimer;
