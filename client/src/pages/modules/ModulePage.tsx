import { useState } from "react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import { useMeQuery } from "../../api/queries/auth/useMeQuery";
import { useModuleQuery } from "../../api/queries/modules/useModuleQuery";
import ModuleStepper, {
  type Step,
} from "../../components/modules/ModuleStepper";
import Alert from "../../components/ui/Alert";
import Breadcrumb from "../../components/ui/BreadCrumb";
import Button from "../../components/ui/Button";
import { APIError } from "../../lib/api";
import { languageLabel } from "../../lib/language";
import type { Module, VideoBlock } from "../../types/module";
import VideoStep from "../../components/modules/VideoStep";
import WalkthroughStep from "../../components/modules/WalkthroughStep";
import QuizStep from "../../components/modules/QuizStep";
import { useMyPlanQuery } from "../../api/queries/plans/useMyPlanQuery";
import { useSaveProgressMutation } from "../../api/mutations/modules/useSaveProgressMutation";
import { EyeIcon, InfoIcon } from "@phosphor-icons/react";

// Trinene bygges ud fra indholdet: video, gennemgang og quiz, kun hvis de findes.
// Samme regel som countSteps på serveren
function buildSteps(module: Module) {
  // "block is VideoBlock" er en type guard: TypeScript ved bagefter,
  // at listen kun indeholder videoblokke
  const videos = module.contentBlocks.filter(
    (block): block is VideoBlock => block.type === "video",
  );
  const reading = module.contentBlocks.filter(
    (block) => block.type !== "video",
  );

  const steps: Step[] = [];
  if (videos.length > 0)
    steps.push({ id: "video", label: i18n.t("moduleSteps.video") });
  if (reading.length > 0)
    steps.push({
      id: "walkthrough",
      label: i18n.t("moduleSteps.walkthrough"),
    });
  if (module.questionCount > 0)
    steps.push({ id: "quiz", label: i18n.t("moduleSteps.quiz") });
  return { steps, videos, reading };
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-neutral-300 bg-neutral-0 px-4 py-3 text-body">
      <InfoIcon aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export default function ModulePage() {
  const { id } = useParams();
  const moduleId = Number(id);
  const validId = Number.isInteger(moduleId) && moduleId > 0;
  const moduleQuery = useModuleQuery(moduleId);
  const { data: me } = useMeQuery();
  const planQuery = useMyPlanQuery();
  const saveProgress = useSaveProgressMutation(moduleId);
  const [chosen, setChosen] = useState<number | null>(null);
  const [quizPassed, setQuizPassed] = useState(false);
  const [page, setPage] = useState(0);
  const [prevModuleId, setPrevModuleId] = useState(moduleId);
  const { t } = useTranslation();
  const MY_PLAN = { label: t("nav.myPlan"), to: "/" };

  // Nulstil, når der skiftes til et andet modul.
  // gøres under render i stedet for i en useEffect, som React anbefaler, når state
  // skal justeres ud fra en ændret værdi. Så vises det gamle moduls trin ikke et kort øjeblik
  if (moduleId !== prevModuleId) {
    setPrevModuleId(moduleId);
    setChosen(null);
    setQuizPassed(false);
    setPage(0);
  }

  if (!validId || moduleQuery.isError) {
    const status = !validId
      ? 404
      : moduleQuery.error instanceof APIError
        ? moduleQuery.error.status
        : null;
    return (
      <section className="flex flex-col gap-6">
        <Breadcrumb parents={[MY_PLAN]} />
        <Alert>
          {status === 404
            ? t("module.notFound")
            : status === 403
              ? t("module.noAccess")
              : t("module.loadError")}
        </Alert>
      </section>
    );
  }

  if (moduleQuery.isPending || planQuery.isPending) {
    return <p aria-live="polite">{t("module.loading")}</p>;
  }

  const module = moduleQuery.data;
  const { steps, videos, reading } = buildSteps(module);
  const planItem = planQuery.data?.items.find(
    (item) => item.moduleId === module.id,
  );
  // Admin, der åbner et modul uden for sin egen plan, ser en forhåndsvisning. Fremgang gemmes ikke
  const isPreview = me?.role === "admin" && !planItem;

  // Fortsæt fra det gemte trin. Math.min, hvis modulet har fået færre trin siden.
  // Et gennemført modul starter forfra
  const savedStep =
    planItem && planItem.status !== "completed"
      ? Math.min(planItem.currentStep, Math.max(steps.length - 1, 0))
      : 0;
  // ?? bruger savedStep, så længe brugeren ikke selv har valgt et trin (chosen er null)
  const current = chosen ?? savedStep;
  const step = steps[current];
  const previous = steps[current - 1];
  const next = steps[current + 1];
  const lastPage = Math.max(reading.length - 1, 0);
  const onWalkthrough = step?.id === "walkthrough";
  const hasPrevSection = onWalkthrough && page > 0;
  const hasNextSection = onWalkthrough && page < lastPage;

  function changePage(index: number) {
    setPage(index);
    window.scrollTo({ top: 0 });
  }

  // Frem: start på første side i trinnet. Tilbage: på sidste side.
  // Fremgang gemmes kun, når man går frem, og kun hvis modulet er i planen
  function goTo(index: number) {
    setChosen(index);
    setPage(index > current ? 0 : lastPage);
    if (planItem && index > current) saveProgress.mutate(index);
    window.scrollTo({ top: 0 });
  }

  return (
    <section className="flex flex-col gap-6">
      <Breadcrumb parents={[MY_PLAN]} name={module.title} />
      <header className="flex flex-col gap-2">
        <h1 lang={module.language} className="text-display font-bold">
          {module.title}
        </h1>
        <p className="text-body text-neutral-700">
          {t("myPlan.estimated", { minutes: module.estimatedMinutes })}
        </p>
      </header>
      {isPreview && (
        <div className="flex items-start gap-2 rounded-md border border-primary-600 bg-primary-50 px-4 py-3 text-body">
          <EyeIcon
            aria-hidden="true"
            size={16}
            className="mt-0.5 shrink-0 text-primary-600"
          />
          <p>
            <strong>{t("module.previewTitle")}</strong>{" "}
            {t("module.previewText")}
          </p>
        </div>
      )}
      {me && module.language !== me.language && (
        <Notice>
          {t("module.fallback", {
            wanted: languageLabel(me.language),
            shown: languageLabel(module.language),
          })}
        </Notice>
      )}
      {module.isPlaceholder && <Notice>{t("module.placeholder")}</Notice>}

      {steps.length === 0 ? (
        <Notice>{t("module.noContent")}</Notice>
      ) : (
        <>
          <ModuleStepper
            steps={steps}
            current={current}
            quizDone={quizPassed}
          />
          {/* lang: indholdet er på modulets sprog, som kan være et andet end brugerfladens */}
          {step.id === "video" && (
            <VideoStep videos={videos} lang={module.language} />
          )}
          {step.id === "walkthrough" && (
            <WalkthroughStep
              blocks={reading}
              page={page}
              onPageChange={changePage}
              lang={module.language}
            />
          )}
          {step.id === "quiz" && (
            <QuizStep
              moduleId={module.id}
              lang={module.language}
              previousLabel={
                previous && t("module.previous", { step: previous.label })
              }
              onPrevious={previous && (() => goTo(current - 1))}
              onFinished={setQuizPassed}
            />
          )}

          {step.id !== "quiz" && (
            <div className="flex justify-between">
              {hasPrevSection ? (
                <Button
                  variant="secondary"
                  onClick={() => changePage(page - 1)}>
                  {t("module.previousSection")}
                </Button>
              ) : previous ? (
                <Button variant="secondary" onClick={() => goTo(current - 1)}>
                  {t("module.previous", { step: previous.label })}
                </Button>
              ) : (
                <Link
                  to={MY_PLAN.to}
                  className="inline-flex items-center rounded-full border border-neutral-300 bg-neutral-0 px-6 py-3 text-body-lg font-semibold hover:border-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">
                  {t("module.backToPlan")}
                </Link>
              )}
              {hasNextSection ? (
                <Button onClick={() => changePage(page + 1)}>
                  {t("module.nextSection")}
                </Button>
              ) : (
                next && (
                  <Button onClick={() => goTo(current + 1)}>
                    {t("module.next", { step: next.label })}
                  </Button>
                )
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
