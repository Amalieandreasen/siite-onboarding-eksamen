import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import { formatDate } from "../../lib/format";
import type { ProgressStatus } from "../../types/plan";
import type {
  OffboardingTask,
  OffboardingTaskStatus,
} from "../../types/offboarding";
import ProgressBadge from "../ui/ProgressBadge";
import { choiceLabel, localizeTask } from "../../lib/offboarding";

const badgeStatus: Record<OffboardingTaskStatus, ProgressStatus> = {
  not_started: "not_started",
  in_progress: "in_progress",
  done: "completed",
};

function choiceText(task: OffboardingTask): string {
  if (task.options.length === 0) return "";
  if (task.choice === null) return i18n.t("offboarding.notSelected");
  return choiceLabel(task, task.choice);
}

interface CaseTaskGroupProps<T extends OffboardingTask> {
  title: string;
  subTitle?: string;
  tasks: T[];
  onHandle: (task: T) => void;
  readOnly: boolean;
}

export default function CaseTaskGroup<T extends OffboardingTask>({
  title,
  subTitle,
  tasks,
  onHandle,
  readOnly,
}: CaseTaskGroupProps<T>) {
  const doneCount = tasks.filter((task) => task.status === "done").length;
  const { t } = useTranslation();

  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-md border border-neutral-300 bg-neutral-0">
      <div className="flex items-end justify-between bg-neutral-200 px-6 py-4">
        <div>
          <h3 className="text-body-lg font-semibold">{title}</h3>
          {subTitle && (
            <p className="mt-1 text-small text-neutral-700">{subTitle}</p>
          )}
        </div>
        <p className="text-body font-semibold">
          {t("offboarding.xComplete", { done: doneCount, total: tasks.length })}
        </p>
      </div>
      <table className="w-full text-left table-fixed">
        <colgroup>
          <col className="w-[22%]" />
          <col className="w-[14%]" />
          <col className="w-[18%]" />
          <col className="w-[14%]" />
          <col className="w-[16%]" />
          <col className="w-[16%]" />
        </colgroup>
        <thead className="bg-primary-50 text-small font-semibold uppercase tracking-wide text-neutral-700">
          <tr>
            <th scope="col" className="px-6 py-4">
              {t("offboarding.task")}
            </th>
            <th scope="col" className="px-6 py-4">
              {t("offboarding.owner")}
            </th>
            <th scope="col" className="px-6 py-4">
              {t("common.status")}
            </th>
            <th scope="col" className="px-6 py-4">
              {t("offboarding.choice")}
            </th>
            <th scope="col" className="px-6 py-4">
              {t("offboarding.receiving")}
            </th>
            <th scope="col" className="px-6 py-4">
              {t("offboarding.completedBy")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 text-body">
          {tasks.map((task) => {
            const localized = localizeTask(task);
            return (
              <tr key={task.id}>
                <td
                  className="px-6 py-4 font-semibold"
                  lang={localized.language}>
                  {readOnly ? (
                    localized.text
                  ) : (
                    <button
                      type="button"
                      onClick={() => onHandle(task)}
                      className="text-left font-semibold text-neutral-900 underline-offset-2 hover:text-primary-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600">
                      {localized.text}
                    </button>
                  )}
                </td>
                <td className="px-6 py-4">{task.assignedToName ?? "—"}</td>
                <td className="px-6 py-4">
                  <ProgressBadge status={badgeStatus[task.status]} />
                </td>
                <td className="px-6 py-4">{choiceText(task)}</td>
                <td className="px-6 py-4">
                  {task.receivingColleagueName ?? "—"}
                </td>
                <td className="px-6 py-4">
                  {task.doneAt && task.doneByName
                    ? `${task.doneByName} · ${formatDate(task.doneAt)}`
                    : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
