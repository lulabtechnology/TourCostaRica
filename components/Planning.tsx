import { CONTACT_LINK, type Locale, type PlanningBlock, whatsappLink } from "@/lib/content";
import { Copy } from "@/components/Copy";

type PlanningProps = {
  locale: Locale;
  eyebrow: string;
  blocks: PlanningBlock[];
  subject?: string;
  cta: string;
  contact: string;
};

function splitQuestion(text: string) {
  const end = text.indexOf("? ");
  return end < 0 ? [text, ""] : [text.slice(0, end + 1), text.slice(end + 2)];
}

export function Planning({ locale, eyebrow, blocks, subject, cta, contact }: PlanningProps) {
  let total = 0;
  return (
    <section id="planner" className="planner-section page-shell">
      <div className="planner-panel">
        {blocks.map((block, index) => {
          const start = total + 1;
          total += block.questions.length;
          return (
            <div className="planning-block" key={block.title}>
              <div className="planning-lead">
                {index === 0 && <p className="eyebrow light">{eyebrow}</p>}
                <h2>{block.title}</h2>
                {block.body && <Copy>{block.body}</Copy>}
              </div>
              <ol className="planner-questions" start={start}>
                {block.questions.map(text => {
                  const [question, note] = splitQuestion(text);
                  return (
                    <li key={text}>
                      <span>{question}</span>
                      {note && <>{" "}<small>{note}</small></>}
                    </li>
                  );
                })}
              </ol>
              {index === blocks.length - 1 && (
                <div className="cta-actions">
                  <a className="btn btn-primary" href={whatsappLink(locale, subject)} target="_blank" rel="noreferrer">{cta}</a>
                  <a className="btn btn-ghost" href={CONTACT_LINK}>{contact}</a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
