import type { ProjectPreview as Kind } from "@/types/portfolio";

/** Heights in pixels of the bars in the voice message. */
const VOICE = [10, 18, 28, 16, 34, 22, 40, 26, 14, 30, 38, 20, 28, 12, 22, 16];
const VIDEO_SEGMENTS = 10;
const QUESTIONS = ["Where do I start?", "What does it cost?", "How do I cancel?"];
/** Indent and length of each line of code, in percent. */
const CODE = [
  [0, 46],
  [8, 62],
  [8, 38],
  [16, 54],
  [0, 18],
];

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

const PREVIEWS: Record<Kind, React.ReactNode> = {
  code: (
    <span className="flex flex-col gap-3">
      {CODE.map(([indent, width], i) => (
        <span
          key={i}
          className={`text-line ${i === 0 ? "!bg-accent" : ""}`}
          style={{ marginLeft: `${indent}%`, width: `${width}%`, ...delay(i * 70) }}
        />
      ))}
    </span>
  ),
  voice: (
    <span className="flex flex-col gap-2.5">
      <span className="flex h-12 items-center gap-1 self-end rounded-[14px] rounded-br bg-fill px-4">
        {VOICE.map((height, i) => (
          <span key={i} className="voice-bar" style={{ height, ...delay(i * 60) }} />
        ))}
      </span>
      <span className="flex w-[58%] flex-col gap-[7px] rounded-[14px] rounded-bl bg-panel px-3.5 py-2.5">
        <span className="text-line" />
        <span className="text-line w-[64%]" />
      </span>
    </span>
  ),
  video: (
    <span className="flex flex-col items-center gap-4">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="25" className="fill-fill" />
        <path d="M21 17l15 9-15 9z" fill="#fff" />
      </svg>
      <span className="flex w-full gap-1">
        {Array.from({ length: VIDEO_SEGMENTS }, (_, i) => (
          <span key={i} className="video-segment flex-1" style={delay(i * 110)} />
        ))}
      </span>
    </span>
  ),
  questions: (
    <span className="flex flex-col items-end gap-[7px]">
      {QUESTIONS.map((question, i) => (
        <span key={question} className="question-bubble" style={delay(i * 130)}>
          {question}
        </span>
      ))}
    </span>
  ),
};

/** Drawing at the top of a project card; it moves while the card is hovered. */
export default function ProjectPreview({ kind }: { kind: Kind }) {
  return (
    <div aria-hidden className="preview">
      {PREVIEWS[kind]}
    </div>
  );
}
