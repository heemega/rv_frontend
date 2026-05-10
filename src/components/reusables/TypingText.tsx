import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export const TypingText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
    const [displayedText, setDisplayedText] = useState("");
  
    useEffect(() => {
      if (!text) return;
  
      setDisplayedText("");
      let i = 0;
  
      // Calculate typing speed based on text length
      const baseSpeed = 80; // ms per character for short text
      const minSpeed = 20; // minimum ms per character
      const lengthFactor = Math.min(text.length / 30, 3); // Scale factor based on length
  
      // Faster typing for longer text (but not too fast)
      const typingSpeed = Math.max(minSpeed, baseSpeed / lengthFactor);
  
      const typingInterval = setInterval(() => {
        if (i < text.length) {
          setDisplayedText(text.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, typingSpeed);
  
      return () => clearInterval(typingInterval);
    }, [text]);
  
    return (
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay * 0.05 }}
      >
        {displayedText}
      </motion.span>
    );
  };