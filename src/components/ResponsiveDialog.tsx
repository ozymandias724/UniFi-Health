import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Drawer } from "vaul";
import { useRef, type ReactNode, type ReactElement } from "react";
import { useCompactDialog } from "../hooks/useCompactDialog";
import "../styles/responsive-dialog.css";

interface ResponsiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  trigger: ReactElement;
  children: ReactNode;
  // Opt in to opening the mobile keyboard; desktop retains its existing input focus.
  autoFocus?: boolean;
}

export default function ResponsiveDialog({ open, onOpenChange, title, trigger, children, autoFocus = false }: ResponsiveDialogProps) {
  const compact = useCompactDialog();
  const contentRef = useRef<HTMLDivElement>(null);
  const headingClass = "responsive-dialog-heading";
  const closeButton = <button type="button" className="btn" data-variant="ghost" data-size="icon" aria-label="Close dialog"><X size={20} aria-hidden="true" /></button>;

  if (compact) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange} handleOnly autoFocus={autoFocus}>
        <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="responsive-dialog-overlay" />
          <Drawer.Content ref={contentRef} onOpenAutoFocus={(event) => {
            if (!autoFocus) return;
            const input = contentRef.current?.querySelector("input");
            if (input) { event.preventDefault(); input.focus(); }
          }} className="responsive-dialog responsive-dialog-drawer" aria-describedby={undefined}>
            <Drawer.Handle className="responsive-dialog-handle" />
            <div className={headingClass}>
              <Drawer.Title>{title}</Drawer.Title>
              <Drawer.Close asChild>{closeButton}</Drawer.Close>
            </div>
            <div className="responsive-dialog-body">{children}</div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="responsive-dialog-overlay" />
        <Dialog.Content ref={contentRef} className="responsive-dialog responsive-dialog-centered" aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            const input = contentRef.current?.querySelector("input");
            if (input) { event.preventDefault(); input.focus(); }
          }}>
          <div className={headingClass}>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>{closeButton}</Dialog.Close>
          </div>
          <div className="responsive-dialog-body">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
