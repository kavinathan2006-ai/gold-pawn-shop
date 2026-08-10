import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Animates a number counting up to `value` whenever it changes, using a
 * spring for a natural deceleration rather than a linear tick. Formats
 * with commas; pass a `prefix` (e.g. "₹") for currency values.
 */
function AnimatedCounter({ value, prefix = "" }) {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 90, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (v) => setDisplay(Math.round(v)));
    return unsubscribe;
  }, [spring]);

  return (
    <motion.span>
      {prefix}
      {display.toLocaleString("en-IN")}
    </motion.span>
  );
}

export default AnimatedCounter;