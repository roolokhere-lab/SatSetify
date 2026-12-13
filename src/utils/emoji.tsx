import React from 'react';

export function withEmoji(text: string | React.ReactNode) {
  if (typeof text !== 'string') return text;
  
  const emojiRegex = /(\p{Extended_Pictographic}[\uFE00-\uFE0F\u200D\p{Extended_Pictographic}]*|[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}]+)/gu;
  
  const parts = text.split(emojiRegex);
  if (parts.length === 1) return text;
  
  return (
    <>
      {parts.map((part, i) => {
        if (part && part.match(emojiRegex)) {
          return <span key={i} className="no-invert inline-block">{part}</span>;
        }
        return part;
      })}
    </>
  );
}
