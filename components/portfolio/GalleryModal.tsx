import React, { useEffect, useRef, useState } from "react";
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
  const [navigationDirection, setNavigationDirection] = useState(0);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const pointerHasMoved = useRef(false);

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

  const handleDragNavigation = (direction: -1 | 1) => {
    if (direction < 0) {
      handlePrevious();
    } else {
      handleNext();
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    pointerHasMoved.current = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    if (
      start &&
      Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10
    ) {
      pointerHasMoved.current = true;
    }
  };

  const handleModalClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (pointerHasMoved.current) {
      pointerHasMoved.current = false;
      return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    if (target.closest('[data-cy="modal-controls"]')) {
      return;
    }

    const image = target.closest<HTMLImageElement>(
      'img[data-cy^="modal-image-"]',
    );
    if (image) {
      const bounds = image.getBoundingClientRect();
      const imageWidth = image.naturalWidth || image.width;
      const imageHeight = image.naturalHeight || image.height;

      if (imageWidth > 0 && imageHeight > 0) {
        const scale = Math.min(
          bounds.width / imageWidth,
          bounds.height / imageHeight,
        );
        const renderedWidth = imageWidth * scale;
        const renderedHeight = imageHeight * scale;
        const imageLeft = bounds.left + (bounds.width - renderedWidth) / 2;
        const imageTop = bounds.top + (bounds.height - renderedHeight) / 2;

        if (
          event.clientX >= imageLeft &&
          event.clientX <= imageLeft + renderedWidth &&
          event.clientY >= imageTop &&
          event.clientY <= imageTop + renderedHeight
        ) {
          return;
        }
      }
    }

    onClose();
  };

  return (
    <div
      className={styles.modalBackdrop}
      data-cy="modal"
      onClick={handleModalClick}
      onPointerDownCapture={handlePointerDown}
      onPointerMoveCapture={handlePointerMove}
      onPointerUpCapture={() => {
        pointerStart.current = null;
      }}
      onPointerCancelCapture={() => {
        pointerStart.current = null;
        pointerHasMoved.current = false;
      }}
    >
      <div className={styles.modalContent}>
        {/* Image */}
        <AnimatePresence initial={false} custom={navigationDirection}>
          <ModalImage
            key={currentImage.src}
            currentImage={currentImage}
            index={currentIndex}
            direction={navigationDirection}
            onDragNavigate={handleDragNavigation}
          />
        </AnimatePresence>
      </div>

      <div
        className={styles.modalControlsRow}
        data-cy="modal-controls"
      >
        {images.length > 1 && (
          <>
            <p className={styles.modalNavigationHint}>Swipe to navigate</p>
            <div className={styles.modalArrowContainer}>
              <ModalNavArrow direction="left" onClick={handlePrevious} />
              <ModalNavArrow direction="right" onClick={handleNext} />
            </div>
          </>
        )}
        <div className={styles.modalCloseControl}>
          <ModalCloseButton onClose={onClose} />
        </div>
      </div>
    </div>
  );
};

export default GalleryModal;
