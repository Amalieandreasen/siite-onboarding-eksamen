import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import type { ContentBlock } from "../../types/module";

type ReadingBlock = Exclude<ContentBlock, { type: "video" }>;

function blockTitle(block: ReadingBlock, index: number) {
  const title = block.type === "text" ? block.heading : block.title;
  return title ?? i18n.t("module.section", { number: index + 1 });
}

function BlockContent({ block }: { block: ReadingBlock }) {
  if (block.type === "text") {
    return (
      <>
        {block.heading && (
          <h2 className="text-h3 font-bold">{block.heading}</h2>
        )}
        <p className="whitespace-pre-line text-body-lg">{block.body}</p>
      </>
    );
  }
  return (
    <>
      <h2 className="text-h3 font-bold">{block.title}</h2>
      <ol className="flex flex-col gap-2">
        {block.steps.map((step, stepIndex) => (
          <li
            key={stepIndex}
            className="flex gap-3 rounded-md bg-neutral-100 p-2">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-neutral-0 text-small font-semibold">
              {stepIndex + 1}
            </span>
            <div>
              <p className="text-body font-semibold">{step.title}</p>
              <p className="text-body-lg">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function WalkthroughStep({
  blocks,
  page,
  onPageChange,
  lang,
}: {
  blocks: ReadingBlock[];
  page: number;
  onPageChange: (page: number) => void;
  lang: string;
}) {
  const { t } = useTranslation();
  const block = blocks[page];
  if (!block) return null;

  return (
    <div className="flex items-start gap-6">
      <article className="flex min-w-0 flex-1 flex-col gap-3 rounded-lg border border-neutral-300 bg-neutral-0 p-6">
        {blocks.length > 1 && (
          <p className="text-small font-semibold uppercase tracking-wide text-neutral-700">
            {t("module.sectionOf", { number: page + 1, total: blocks.length })}
          </p>
        )}
        <div lang={lang} className="flex flex-col gap-3">
          <BlockContent block={block} />
        </div>
      </article>

      {blocks.length > 1 && (
        <nav
          aria-label={t("module.sections")}
          className="sticky top-6 w-60 shrink-0 rounded-lg border border-neutral-300 bg-neutral-0 p-4">
          <h2 className="mb-2 text-body font-semibold">
            {t("module.sections")}
          </h2>
          <ol className="flex flex-col gap-1">
            {blocks.map((b, index) => (
              <li key={index}>
                <button
                  type="button"
                  aria-current={index === page ? "step" : undefined}
                  onClick={() => onPageChange(index)}
                  lang={lang}
                  className={`w-full rounded-md px-2 py-1 text-left text-body hover:bg-neutral-100 ${
                    index === page
                      ? "bg-primary-50 font-semibold text-neutral-900"
                      : "text-neutral-700"
                  }`}>
                  {blockTitle(b, index)}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
