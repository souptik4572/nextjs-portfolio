"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // No explicit behavior: follows the page's scroll-behavior, which honours reduced motion.
  const scrollToTop = () => window.scrollTo({ top: 0 });

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="scroll-top"
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          onClick={scrollToTop}
          aria-label="Back to top"
          className="macos-shadow fixed bottom-6 right-6 z-30 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-background/85 text-muted backdrop-blur-xl transition-colors hover:border-accent/50 hover:text-accent sm:px-4"
        >
          <ArrowUp size={16} aria-hidden />
          <span className="text-sm font-medium hidden sm:inline">Back to top</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
