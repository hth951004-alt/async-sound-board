import { motion } from "framer-motion";
import { useCardRisen } from "./CardStackContext";

const easeOut = [0.16, 1, 0.3, 1];

export function Reveal({
  children,
  delay = 0,
  y = 36,
  duration = 0.8,
  className,
  once = true,
  amount = 0.3,
  /** When true, gate on parent card rise instead of whileInView. */
  onCardRise = false,
}) {
  const cardRisen = useCardRisen();
  const variants = {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration, delay, ease: easeOut },
    },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      {...(onCardRise
        ? { animate: cardRisen ? "visible" : "hidden" }
        : { whileInView: "visible", viewport: { once, amount } })}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className,
  stagger = 0.12,
  delayChildren = 0,
  once = true,
  amount = 0.3,
}) {
  const variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}

export const staggerItem = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: easeOut },
  },
};

export const MotionDiv = motion.div;
