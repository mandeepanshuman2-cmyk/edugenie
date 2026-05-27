'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { TranscriptItem } from '@/lib/transcript';

interface TranscriptViewerProps {
  items: TranscriptItem[];
  currentTime?: number;
  onSeek?: (time: number) => void;
  isLoading?: boolean;
}

export function TranscriptViewer({
  items,
  currentTime = 0,
  onSeek,
  isLoading = false,
}: TranscriptViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!items || items.length === 0) return;

    // Find the current transcript item based on currentTime
    const currentIndex = items.findIndex((item, index) => {
      const nextItem = items[index + 1];
      return (
        currentTime >= item.start &&
        (!nextItem || currentTime < nextItem.start)
      );
    });

    if (currentIndex >= 0) {
      setActiveIndex(currentIndex);
      
      // Auto-scroll to active item
      setTimeout(() => {
        if (activeItemRef.current && scrollContainerRef.current) {
          activeItemRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
      }, 0);
    }
  }, [currentTime, items]);

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs
        .toString()
        .padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTimestampClick = (startTime: number) => {
    if (onSeek) {
      onSeek(startTime);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-blue-400"></div>
          <span className="ml-3 text-slate-300">Loading transcript...</span>
        </div>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-slate-400">
        No transcript available for this video.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="mb-4 text-lg font-semibold text-white">
        Real-time Transcript
      </h3>
      <div className="max-h-96 space-y-2 overflow-y-auto" ref={scrollContainerRef}>
        {items.map((item, index) => (
          <div
            key={index}
            ref={index === activeIndex ? activeItemRef : null}
            className={`transition-all duration-200 ${
              index === activeIndex
                ? 'rounded-lg bg-blue-500/20 px-3 py-2 border-l-4 border-blue-400'
                : 'px-3 py-2 hover:bg-white/5 rounded'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                onClick={() => handleTimestampClick(item.start)}
                className="flex-shrink-0 pt-1 font-mono text-sm font-semibold text-blue-300 hover:text-blue-200 transition-colors cursor-pointer min-w-[50px]"
                title="Click to seek to this timestamp"
              >
                {formatTime(item.start)}
              </button>
              <p
                className={`flex-1 text-sm leading-relaxed transition-colors ${
                  index === activeIndex ? 'text-white font-medium' : 'text-slate-300'
                }`}
              >
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-400">
        <p>Click on any timestamp to jump to that part of the video</p>
      </div>
    </div>
  );
}
