import React, { useEffect, useRef } from "react";
import styles from "./GalleryModal.module.css";
import { StaticImageData } from "next/image";
import { AnimatePresence } from "framer-motion";
import ModalImage from "./ModalImage";
import ModalNavArrow from "./ModalNavArrow";
import { ModalCloseButton } from "./ModalCloseButton";

type ModalProps = {
  images: StaticImageData[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
};

const GalleryModal: React.FC<ModalProps> = ({
  images,
  currentIndex,
  onClose,
  onNavigate,
}) => {
  const currentImage = images[currentIndex];
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [navigationDirection, setNavigationDirection] = React.useState(0);

  const handlePrevious = () => {
    setNavigationDirection(-1);
    const newIndex = (currentIndex - 1 + images.length) % images.length;
    onNavigate(newIndex);
  };

  const handleNext = () => {
    setNavigationDirection(1);
    const newIndex = (currentIndex + 1) % images.length;
    onNavigate(newIndex);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (images.length < 2) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setNavigationDirection(-1);
        onNavigate((currentIndex - 1 + images.length) % images.length);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setNavigationDirection(1);
        onNavigate((currentIndex + 1) % images.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, images.length, onClose, onNavigate]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      touchStart.current = null;
      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;

    if (!start || event.touches.length !== 0) {
      return;
    }

    const end = event.changedTouches.item(0);
    if (!end) {
      return;
    }

    const deltaX = end.clientX - start.x;
    const deltaY = end.clientY - start.y;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX > 0) {
      handlePrevious();
    } else {
      handleNext();
    }
  };

  return (
    <div className={styles.modalBackdrop} data-cy="modal">
      <div
        className={styles.modalContent}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Image */}
        <AnimatePresence initial={false} custom={navigationDirection}>
          <ModalImage
            key={currentImage.src}
            currentImage={currentImage}
            index={currentIndex}
            direction={navigationDirection}
          />
        </AnimatePresence>
      </div>

      <div className={styles.modalControlsRow}>
        {/* Navigation Arrows */}
        <div className={styles.modalArrow__container}>
          {images.length > 1 && (
            <>
              <ModalNavArrow direction={"left"} onClick={handlePrevious} />
              <ModalNavArrow direction={"right"} onClick={handleNext} />
            </>
          )}
        </div>
        <ModalCloseButton onClose={onClose} />
      </div>
    </div>
  );
};

export default GalleryModal;
