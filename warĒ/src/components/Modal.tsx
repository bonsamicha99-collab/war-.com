import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { UserAccount } from "../types";

interface ModalProps {
  children: React.ReactNode;
  onClose: () => void;
  side?: boolean;
}

export function Modal({ children, onClose, side }: ModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={side ? { opacity: 0, x: 20 } : { opacity: 0, scale: 0.95 }}
        animate={side ? { opacity: 1, x: 0 } : { opacity: 1, scale: 1 }}
        exit={side ? { opacity: 0, x: 20 } : { opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="size-7 rounded-full hover:bg-zinc-100 flex items-center justify-center transition-colors"
    >
      <X className="size-4 text-zinc-400" />
    </button>
  );
}

export function RoleBadge({ user }: { user: UserAccount }) {
  if (user.isDev) {
    const isPink = user.id === "bonsa";
    return (
      <span
        className={`ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider ${
          isPink
            ? "bg-pink-100 text-pink-600"
            : "bg-violet-100 text-violet-700"
        }`}
      >
        Dev
      </span>
    );
  }
  if (user.isAdmin) {
    const isBlack = user.id === "demarae";
    return (
      <span
        className={`ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider ${
          isBlack
            ? "bg-zinc-900 text-white"
            : "bg-blue-100 text-blue-700"
        }`}
      >
        Admin
      </span>
    );
  }
  return null;
}
