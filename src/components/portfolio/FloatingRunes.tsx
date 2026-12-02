const runes = ["⚔", "🜃", "🜁", "🜄", "🜂", "⚜", "✦", "◈"];

const FloatingRunes = () => (
   <div aria-hidden="true" className="floating-runes pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {runes.map((rune, index) => (
         <span
            key={rune}
            style={{
               left: `${8 + index * 12}%`,
               animationDelay: `${-index * 7}s`,
               animationDuration: `${44 + (index % 3) * 8}s`,
            }}
         >
            {rune}
         </span>
      ))}
   </div>
);

export default FloatingRunes;
