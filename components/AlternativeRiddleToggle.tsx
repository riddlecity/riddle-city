'use client';

import { useState } from 'react';
import AutoFitText from './AutoFitText';

interface AlternativeRiddleToggleProps {
  riddleText: string;
  altMessage: string;
  altRiddle: string;
}

export default function AlternativeRiddleToggle({ 
  riddleText, 
  altMessage, 
  altRiddle 
}: AlternativeRiddleToggleProps) {
  const [showingAlt, setShowingAlt] = useState(false);

  return (
    <div className="relative">
      {/* Main Riddle Text */}
      <AutoFitText
        text={riddleText}
        className={`mb-4 transition-all duration-300 ${
          showingAlt ? 'opacity-0 invisible absolute top-0 left-0 right-0' : 'opacity-100 visible'
        }`}
        style={{ textShadow: '0 2px 12px rgba(0,0,0,0.8), 0 4px 24px rgba(0,0,0,0.4)' }}
      />

      {/* Alternative Riddle Text */}
      <AutoFitText
        text={altRiddle}
        className={`mb-4 transition-all duration-300 ${
          showingAlt ? 'opacity-100 visible' : 'opacity-0 invisible absolute top-0 left-0 right-0'
        }`}
        style={{ textShadow: '0 2px 12px rgba(0,0,0,0.8), 0 4px 24px rgba(0,0,0,0.4)' }}
      />

      {/* Toggle link */}
      <button
        onClick={() => setShowingAlt(!showingAlt)}
        className="text-amber-300/90 hover:text-amber-200 text-sm underline underline-offset-4 decoration-amber-300/40 px-3"
      >
        {showingAlt ? '← Back to original riddle' : altMessage}
      </button>
    </div>
  );
}
