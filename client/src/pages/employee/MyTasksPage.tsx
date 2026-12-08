import { useState } from "react";
import { InfoIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { useMyTasksQuery } from "../../api/queries/offboarding/useMyTasksQuery";
import { useColleaguesQuery } from "../../api/queries/users/useColleaguesQuery";
import CaseTaskGroup from "../../components/offboarding/CaseTaskGroup";
import HandleTaskModal from "../../components/offboarding/HandleTaskModal";
import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import { formatDate } from "../../lib/format";
import { reasonLabel } from "../../lib/offboarding";
import type { MyTask } from "../../types/offboarding";

// Én gruppe pr. sag, i den rækkefølge sagerne kommer fra serveren
function groupByCase(tasks: MyTask[]): MyTask[][] {
  const groups = new Map<number, MyTask[]>();
  for (const task of tasks) {
    const group = groups.get(task.caseId);
    if (group) {
      group.push(task);
    } else {
      groups.set(task.caseId, [task]);
    }
  }
  return Array.from(groups.values());
}

export default function MyTasksPage() {
  const tasksQuery = useMyTasksQuery();
  const colleaguesQuery = useColleaguesQuery();
  const [handlingTask, setHandlingTask] = useState<MyTask | null>(null);
  const { t } = useTranslation();

  const people = (colleaguesQuery.data ?? []).filter(
    (person) => person.id !== handlingTask?.employeeId,
  );

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-display font-bold">{t("nav.myTasks")}</h1>
        <p className="mt-2 text-body text-neutral-700">
          {t("myTasks.intro")}
        </p>
      </div>

      {tasksQuery.isPending ? (
        <p aria-live="polite">{t("myTasks.loading")}</p>
      ) : tasksQuery.isError ? (
        <Alert>{t("myTasks.loadError")}</Alert>
      ) : tasksQuery.data.length === 0 ? (
        <EmptyState text={t("myTasks.empty")} />
      ) : (
        <>
          {groupByCase(tasksQuery.data).map((tasks) => {
            const first = tasks[0];
            return (
              <CaseTaskGroup
                key={first.caseId}
                title={first.employeeName}
                subTitle={`${first.departmentName} · ${reasonLabel(first.reason)} · ${t("offboarding.lastWorkingDay")} ${formatDate(first.startDate)}`}
                tasks={tasks}
                onHandle={setHandlingTask}
                readOnly={false}
              />
            );
          })}
          <p className="flex items-start gap-2 rounded-md bg-neutral-100 px-4 py-3 text-body text-neutral-700">
            <InfoIcon
              aria-hidden="true"
              size={16}
              className="mt-0.5 shrink-0"
            />
            {t("myTasks.onlyYours")}
          </p>
        </>
      )}

      {handlingTask && (
        <HandleTaskModal
          key={handlingTask.id}
          task={handlingTask}
          employeeName={handlingTask.employeeName}
          people={people}
          peopleLoading={colleaguesQuery.isPending}
          canAssign={false}
          onClose={() => setHandlingTask(null)}
        />
      )}
    </section>
  );
}
