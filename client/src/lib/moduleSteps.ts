import i18n from "../i18n";

interface StepFlags {
  hasVideo: boolean;
  hasWalkthrough: boolean;
  hasQuiz: boolean;
}

export function moduleSteps(module: StepFlags): string {
  return [
    module.hasVideo && i18n.t("moduleSteps.video"),
    module.hasWalkthrough && i18n.t("moduleSteps.walkthrough"),
    module.hasQuiz && i18n.t("moduleSteps.quiz"),
  ]
    .filter(Boolean)
    .join(" · ");
}
