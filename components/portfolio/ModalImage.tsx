"use client";

import { motion } from "framer-motion";
import { StaticImageData } from "next/image";
import Image from "next/image";
import styles from "./ModalImage.module.css";

import React, { useState } from "react";

type ModalImageProps = {
  currentImage: StaticImageData;
  index: number;
};
export default function ModalImage({ currentImage, index }: ModalImageProps) {
  return (
    <LoadedModalImage
      key={currentImage.src}
      currentImage={currentImage}
      index={index}
    />
  );
}

function LoadedModalImage({ currentImage, index }: ModalImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <motion.div
      className={styles.imageFrame}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      key={`Image ${index + 1}`}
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
