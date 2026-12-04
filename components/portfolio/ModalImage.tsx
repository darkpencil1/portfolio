"use client";

import { motion, Variants } from "framer-motion";
import { StaticImageData } from "next/image";
import Image from "next/image";
import styles from "./ModalImage.module.css";

import React, { useState } from "react";

type ModalImageProps = {
  currentImage: StaticImageData;
  index: number;
  direction: number;
  onDragNavigate: (direction: -1 | 1) => void;
};

const imageVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : direction < 0 ? "-100%" : 0,
    opacity: direction === 0 ? 0 : 1,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.35, ease: "easeInOut" },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    transition: { duration: 0.35, ease: "easeInOut" },
  }),
};

export default function ModalImage({
  currentImage,
  index,
  direction,
  onDragNavigate,
}: ModalImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <motion.div
      className={styles.imageFrame}
      custom={direction}
      variants={imageVariants}
      initial="enter"
      animate="center"
      exit="exit"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (info.offset.x > 100) {
          onDragNavigate(-1);
        } else if (info.offset.x < -100) {
          onDragNavigate(1);
        }
      }}
      data-cy="modal-image"
    >
      <span
        className={`${styles.imagePlaceholder} ${isLoaded ? styles.imagePlaceholderHidden : ""}`}
        style={{
          backgroundImage: currentImage.blurDataURL
            ? `url("${currentImage.blurDataURL}")`
            : undefined,
        }}
        aria-hidden="true"
      />
      <Image
        className={`${styles.modalImage} ${isLoaded ? styles.modalImageLoaded : ""}`}
        src={currentImage}
        width={currentImage.width}
        height={currentImage.height}
        alt={`Image ${index + 1}`}
        loading="eager"
        fetchPriority="high"
        onLoad={() => setIsLoaded(true)}
        data-cy={`modal-image-${index + 1}`}
      />
    </motion.div>
  );
}
