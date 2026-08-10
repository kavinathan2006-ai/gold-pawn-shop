import { AnimatePresence, motion } from "framer-motion";

/**
 * General-purpose animated modal (fade + scale-in overlay). This is
 * separate from ReceiptModal, which has print/PDF-specific behavior —
 * use this one for ordinary dialogs, confirmations, and forms-in-a-modal
 * as pages get redesigned.
 */
function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto bg-white rounded-card shadow-soft-lg`}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h3 className="text-lg font-semibold text-navy">{title}</h3>
                <button
                  onClick={onClose}
                  className="text-slate-400 hover:text-navy transition-colors"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Modal;
