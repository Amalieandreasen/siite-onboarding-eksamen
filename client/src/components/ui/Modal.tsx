import { useEffect, useId, useRef, type ReactNode } from "react";

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({
  title,
  description,
  onClose,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-140 rounded-md bg-neutral-0 p-6 text-neutral-900 shadow-modal backdrop:bg-neutral-900/40">
      <h2 id={titleId} className="text-h2 font-bold">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-body text-neutral-700">{description}</p>
      )}
      <div className="mt-6">{children}</div>
    </dialog>
  );
}
