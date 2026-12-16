"use client"

import {
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react"
import { XIcon } from "lucide-react"

import { AppButton } from "@/app/components/shared/app-button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/app/components/ui/drawer"
import { cn } from "@/lib/utils"

const MOBILE_QUERY = "(max-width: 767px)"

function subscribeToMobileQuery(onStoreChange: () => void) {
  const media = window.matchMedia(MOBILE_QUERY)
  media.addEventListener("change", onStoreChange)
  return () => media.removeEventListener("change", onStoreChange)
}

function getMobileSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches
}

function getMobileServerSnapshot() {
  return false
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeToMobileQuery,
    getMobileSnapshot,
    getMobileServerSnapshot
  )
}

export type AppDialogPresentation = "auto" | "dialog" | "sheet"

export type AppDialogProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  trigger?: ReactElement
  presentation?: AppDialogPresentation
  showCloseButton?: boolean
  className?: string
}

export function AppDialog({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  trigger,
  presentation = "auto",
  showCloseButton = true,
  className,
}: AppDialogProps) {
  const isMobile = useIsMobile()
  const useSheet =
    presentation === "sheet" || (presentation === "auto" && isMobile)

  if (useSheet) {
    return (
      <Drawer
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
        showSwipeHandle
        swipeDirection="down"
      >
        {trigger ? <DrawerTrigger render={trigger} /> : null}
        <DrawerContent
          className={cn(
            "rounded-t-surface border-border bg-card text-foreground shadow-raised",
            className
          )}
        >
          <DrawerHeader className="items-start gap-stack px-card pt-2 text-left">
            <div className="flex w-full items-start justify-between gap-inline">
              <div className="min-w-0 flex-1">
                <DrawerTitle className="text-heading font-semibold text-foreground">
                  {title}
                </DrawerTitle>
                {description ? (
                  <DrawerDescription className="mt-1 text-label text-muted-foreground">
                    {description}
                  </DrawerDescription>
                ) : null}
              </div>
              {showCloseButton ? (
                <DrawerClose
                  render={
                    <AppButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Đóng"
                    />
                  }
                >
                  <XIcon className="size-5" />
                </DrawerClose>
              ) : null}
            </div>
          </DrawerHeader>

          {children ? (
            <div className="min-h-0 flex-1 overflow-y-auto px-card py-4 text-label">
              {children}
            </div>
          ) : null}

          {footer ? (
            <DrawerFooter className="gap-stack px-card pb-[max(var(--card-padding),env(safe-area-inset-bottom))] pt-2">
              {footer}
            </DrawerFooter>
          ) : (
            <div className="pb-[max(0.75rem,env(safe-area-inset-bottom))]" />
          )}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        showCloseButton={false}
        className={cn(
          "max-w-md gap-0 rounded-surface border border-border bg-card p-0 text-foreground shadow-raised ring-0 sm:max-w-md",
          className
        )}
      >
        <DialogHeader className="gap-stack px-card pt-card pr-14">
          <DialogTitle className="text-heading font-semibold text-foreground">
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription className="text-label text-muted-foreground">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        {showCloseButton ? (
          <DialogClose
            render={
              <AppButton
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-3 right-3"
                aria-label="Đóng"
              />
            }
          >
            <XIcon className="size-5" />
          </DialogClose>
        ) : null}

        {children ? (
          <div className="px-card py-4 text-label">{children}</div>
        ) : null}

        {footer ? (
          <DialogFooter className="mx-0 mb-0 rounded-b-surface border-border bg-muted/40 px-card py-4">
            {footer}
          </DialogFooter>
        ) : (
          <div className="pb-card" />
        )}
      </DialogContent>
    </Dialog>
  )
}
