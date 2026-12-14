import { Fragment } from "react";

// The author controls paragraphs in rich text. Only split plain display copy.
export function Copy({ children, className = "" }: { children: string; className?: string }) {
  const sentences = children.split(/(?<=[.!?])\s+(?=[\p{Lu}¿¡(])/u);
  return (
    <div className={`copy ${className}`.trim()}>
      {sentences.map((sentence, i) => (
        <Fragment key={i}>{i > 0 && " "}<p>{sentence}</p></Fragment>
      ))}
    </div>
  );
}
