import { toast } from "sonner";

/**
 * Consistent toast helpers, used in place of alert()/window.confirm() as
 * pages get redesigned. Kept as thin wrappers around sonner so the calling
 * code (e.g. "toastSuccess('Payment saved')") never needs to change even if
 * the underlying toast library ever does.
 */
export function toastSuccess(message) {
  toast.success(message);
}

export function toastError(message) {
  toast.error(message);
}

export function toastInfo(message) {
  toast(message);
}