import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCloseCaseMutation } from "../../api/mutations/offboarding/useCloseCaseMutation";
import { APIError } from "../../lib/api";
import type { OffboardingCaseDetail } from "../../types/offboarding";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 409) {
    return "complete.alreadyClosed" as const;
  }
  if (error instanceof APIError && error.status === 404) {
    return "offboarding.caseNotFound" as const;
  }
  return "complete.error" as const;
}

interface CompleteCaseCardProps {
  offboardingCase: OffboardingCaseDetail;
}

export default function CompleteCaseCard({
  offboardingCase,
}: CompleteCaseCardProps) {
  const closeMutation = useCloseCaseMutation();
  const { t } = useTranslation();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const isLeaving = offboardingCase.reason === "leaving";

  const notDone = offboardingCase.totalCount - offboardingCase.doneCount;

  const copy = isLeaving
    ? {
        button: t("complete.leavingButton"),
        title: t("complete.leavingTitle", {
          name: offboardingCase.employeeName,
        }),
        text: t("complete.leavingText"),
        confirmText: t("complete.leavingConfirm"),
      }
    : {
        button: t("complete.roleButton"),
        title: t("complete.roleTitle", { name: offboardingCase.employeeName }),
        text: t("complete.roleText"),
        confirmText: t("complete.roleConfirm"),
      };

  const notDoneText =
    notDone > 0
      ? " " +
        t("complete.notDone", {
          count: notDone,
          total: offboardingCase.totalCount,
        })
      : "";

  return (
    <section
      aria-labelledby="complete-offboarding"
      className="flex items-center justify-between gap-6 rounded-md border border-neutral-900 bg-neutral-0 px-6 py-5">
      <div>
        <h2 id="complete-offboarding" className="text-h3 font-bold">
          {t("complete.title")}
        </h2>
        <p className="mt-1 text-body text-neutral-700">{copy.text}</p>
      </div>
      <Button
        variant="danger"
        className="shrink-0"
        onClick={() => setConfirmOpen(true)}>
        {copy.button}
      </Button>

      {confirmOpen && (
        <Modal
          title={copy.title}
          description={copy.confirmText + notDoneText}
          onClose={() => setConfirmOpen(false)}>
          {closeMutation.isError && (
            <div className="mb-6">
              <Alert>{t(getErrorKey(closeMutation.error))}</Alert>
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              disabled={closeMutation.isPending}
              onClick={() => {
                closeMutation.mutate(offboardingCase.id, {
                  onSuccess: () => setConfirmOpen(false),
                });
              }}>
              {closeMutation.isPending ? t("common.saving") : copy.button}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
