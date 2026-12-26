interface AutoFitTextProps {
  text: string;
  className?: string; // layout classes for the wrapper (margin, transition, positioning, etc.)
  style?: React.CSSProperties; // extra styles applied to the text itself (e.g. textShadow)
}

// One size per riddle, scaled so the longest authored line fits the width.
// Below the 13.5px floor a line wraps (evenly) rather than becoming unreadable.
export default function AutoFitText({ text, className, style }: AutoFitTextProps) {
  const lines = text.split("\n");
  const longest = Math.max(1, ...lines.map((line) => line.trim().length));
  const fitSize = (100 / (longest * 0.46)).toFixed(2); // 0.46em = average bold character width

  return (
    <div className={className} style={{ containerType: "inline-size" }}>
      {lines.map((line, i) => (
        <div
          key={i}
          className="font-bold text-white drop-shadow-lg"
          style={{
            textWrap: "balance",
            fontSize: `clamp(0.84rem, min(${fitSize}cqw, 2.4dvh), 1.25rem)`, // dvh keeps short screens from scrolling
            lineHeight: 1.55,
            ...style,
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
}
