import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSaveTemplateItemMutation } from "../../api/mutations/offboarding/useSaveTemplateItemMutation";
import { APIError } from "../../lib/api";
import { categoryLabel, offboardingCategories } from "../../lib/offboarding";
import type {
  OffboardingCategory,
  OffboardingTemplateItem,
  OffboardingTranslations,
} from "../../types/offboarding";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import TextField from "../ui/TextField";

function getErrorKey(error: Error) {
  if (error instanceof APIError && error.status === 404) {
    return "taskTemplate.gone" as const;
  }
  if (error instanceof APIError && error.status === 400) {
    return "taskTemplate.invalid" as const;
  }
  return "handleTask.error" as const;
}

function parseOptions(text: string): string[] {
  return text
    .split("\n")
    .map((option) => option.trim())
    .filter((option) => option !== "");
}

interface TaskTemplateModalProps {
  item: OffboardingTemplateItem | null;
  onClose: () => void;
}

export default function TaskTemplateModal({
  item,
  onClose,
}: TaskTemplateModalProps) {
  const saveMutation = useSaveTemplateItemMutation(item?.id ?? null);
  const optionsId = useId();
  const { t } = useTranslation();

  const [text, setText] = useState(item?.text ?? "");
  const [category, setCategory] = useState<OffboardingCategory>(
    item?.category ?? offboardingCategories[0],
  );
  const [hasChoice, setHasChoice] = useState((item?.options.length ?? 0) > 0);
  const [optionsText, setOptionsText] = useState(
    item?.options.join("\n") ?? "",
  );
  const optionsDaId = useId();
  const [textDa, setTextDa] = useState(item?.translations.da?.text ?? "");
  const [optionsDaText, setOptionsDaText] = useState(
    item?.translations.da?.options.join("\n") ?? "",
  );

  function buildTranslation(): OffboardingTranslations {
    if (textDa.trim() === "") return {};

    return {
      da: {
        text: textDa,
        options: hasChoice ? parseOptions(optionsDaText) : [],
      },
    };
  }

  return (
    <Modal
      title={item ? t("taskTemplate.edit") : t("offboarding.addTask")}
      description={t("taskTemplate.description")}
      onClose={onClose}>
      {saveMutation.isError && (
        <div className="mb-6">
          <Alert>{t(getErrorKey(saveMutation.error))}</Alert>
        </div>
      )}
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          saveMutation.mutate(
            {
              text,
              category,
              options: hasChoice ? parseOptions(optionsText) : [],
              translations: buildTranslation(),
            },
            { onSuccess: onClose },
          );
        }}>
        <TextField
          label={t("offboarding.task")}
          placeholder={t("taskTemplate.placeholder")}
          autoComplete="off"
          required
          maxLength={100}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="flex flex-col gap-2">
          <TextField
            label={t("taskTemplate.textDa")}
            lang="da"
            autoComplete="off"
            maxLength={100}
            value={textDa}
            onChange={(event) => setTextDa(event.target.value)}
          />
          <p className="text-small text-neutral-700">
            {t("taskTemplate.daHint")}
          </p>
        </div>
        <Select
          label={t("offboarding.category")}
          value={category}
          onChange={(event) =>
            setCategory(event.target.value as OffboardingCategory)
          }>
          {offboardingCategories.map((c) => (
            <option key={c} value={c}>
              {categoryLabel(c)}
            </option>
          ))}
        </Select>
        <fieldset className="flex flex-col gap-2">
          <legend className="text-body font-semibold text-neutral-900">
            {t("offboarding.choice")}
          </legend>
          <label className="flex items-center gap-2 text-body-lg text-neutral-900">
            <input
              type="checkbox"
              checked={hasChoice}
              onChange={(event) => setHasChoice(event.target.checked)}
              className="size-4 accent-primary-600"
            />
            {t("taskTemplate.hasChoice")}
          </label>
        </fieldset>
        {hasChoice && (
          <>
            <div className="flex flex-col gap-2">
              <label
                htmlFor={optionsId}
                className="text-body font-semibold text-neutral-900">
                {t("taskTemplate.options")}
              </label>
              <textarea
                id={optionsId}
                rows={4}
                required
                value={optionsText}
                onChange={(event) => setOptionsText(event.target.value)}
                className="rounded-md border border-neutral-500 bg-neutral-0 px-4 py-3 text-body-lg text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label
                htmlFor={optionsDaId}
                className="text-body font-semibold text-neutral-900">
                {t("taskTemplate.optionsDa")}
              </label>
              <textarea
                id={optionsDaId}
                lang="da"
                rows={4}
                value={optionsDaText}
                onChange={(event) => setOptionsDaText(event.target.value)}
                className="rounded-md border border-neutral-500 bg-neutral-0 px-4 py-3 text-body-lg text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              />
            </div>
          </>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending
              ? t("common.saving")
              : item
                ? t("handleTask.save")
                : t("offboarding.addTask")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
