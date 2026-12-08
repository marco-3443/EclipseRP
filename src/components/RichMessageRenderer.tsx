import React from 'react';

interface RichMessageRendererProps {
  content: string;
}

/**
 * Renders RPG prose distinguishing *actions/narration* from "spoken dialogue" and «Arabic dialogue».
 */
export const RichMessageRenderer: React.FC<RichMessageRendererProps> = ({ content }) => {
  const tokenRegex = /(\*[^*\n]+\*|"[^"\n]+"|«[^»\n]+»)/g;
  const parts = content.split(tokenRegex);

  return (
    <div className="msg-body" dir="auto">
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <span key={idx} className="rp-action">
              {part}
            </span>
          );
        }
        if (
          (part.startsWith('"') && part.endsWith('"') && part.length > 2) ||
          (part.startsWith('«') && part.endsWith('»') && part.length > 2)
        ) {
          return (
            <span key={idx} className="rp-dialogue">
              {part}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </div>
  );
};
