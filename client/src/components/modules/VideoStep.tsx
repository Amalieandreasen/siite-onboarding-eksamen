import { useState } from "react";
import { VideoCameraSlashIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import type { VideoBlock } from "../../types/module";

function formatMinutes(seconds?: number) {
  return seconds ? `${Math.max(1, Math.round(seconds / 60))} min` : null;
}

export default function VideoStep({
  videos,
  lang,
}: {
  videos: VideoBlock[];
  lang: string;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const video = videos[selected];

  return (
    <div className="flex gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {failed.has(selected) ? (
          <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-neutral-200 text-neutral-700">
            <VideoCameraSlashIcon aria-hidden="true" size={32} />
            <p className="text-body-lg">{t("module.videoUnavailable")}</p>
          </div>
        ) : (
          <video
            key={video.src}
            controls
            preload="metadata"
            controlsList="nodownload"
            onError={() => setFailed((prev) => new Set(prev).add(selected))}
            className="aspect-video w-full rounded-lg bg-neutral-900">
            <source src={video.src} />
          </video>
        )}
        <h2 lang={lang} className="text-h3 font-bold">
          {videos.length > 1 && `${selected + 1}.`}
          {video.title}
        </h2>
      </div>
      {videos.length > 1 && (
        <nav
          aria-label={t("module.videosInStep")}
          className="h-fit w-80 shrink-0 rounded-lg border border-neutral-300 bg-neutral-0 p-4">
          <h2 className="mb-3 text-body-lg font-semibold">
            {t("module.videosInStep")}
          </h2>
          <ul className="flex flex-col gap-1">
            {videos.map((v, index) => (
              <li key={v.src}>
                <button
                  type="button"
                  aria-current={index === selected ? "true" : undefined}
                  onClick={() => setSelected(index)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-body focus-visible:outline-2 focus-visible:outline-neutral-900 ${
                    index === selected
                      ? "bg-neutral-200 font-semibold"
                      : "hover:bg-neutral-100"
                  }`}>
                  <span lang={lang}>
                    {index + 1}. {v.title}
                  </span>
                  {formatMinutes(v.durationSeconds) && (
                    <span className="shrink-0 text-small text-neutral-700">
                      {formatMinutes(v.durationSeconds)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
