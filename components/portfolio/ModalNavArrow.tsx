import { motion } from "framer-motion";
import Image from "next/image";
import arrow from "@/public/icons/modal-arrow.svg";
import styles from "./ModalNavArrow.module.css";

type NavigationArrowProps = {
  direction: "left" | "right"; // To specify the direction of the arrow
  onClick: () => void; // The onClick handler to trigger the navigation
};

export default function ModalNavArrow({
  direction,
  onClick,
}: NavigationArrowProps) {
  return (
    <motion.button
      type="button"
      className={styles.arrowContainer}
      onClick={onClick}
      aria-label={direction === "left" ? "Previous image" : "Next image"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ duration: 0.1 }}
      data-cy={direction === "left" ? "modal-prev" : "modal-next"}
    >
      <Image
        src={arrow}
        alt=""
        className={
          direction === "left"
            ? `${styles.leftArrow} ${styles.arrow}`
            : `${styles.rightArrow} ${styles.arrow}`
        }
      />
    </motion.button>
  );
}
