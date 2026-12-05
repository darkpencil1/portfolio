"use client";

import { motion, Variants } from "framer-motion";
import { StaticImageData } from "next/image";
import Image from "next/image";
import styles from "./ModalImage.module.css";

import React, { useRef, useState } from "react";

type Point = { x: number; y: number };
type ImageOffset = { x: number; y: number };
type Tap = { point: Point; time: number };

type Gesture = {
  start: Point;
  startScale: number;
  startOffset: ImageOffset;
  startDistance: number;
  startCenter: Point;
  isPinching: boolean;
  pinched: boolean;
  moved: boolean;
};

const MAX_ZOOM = 4;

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
    transition: { duration: 0.34, ease: "easeOut" },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    transition: { duration: 0.34, ease: "easeOut" },
  }),
};

export default function ModalImage({
  currentImage,
  index,
  direction,
  onDragNavigate,
}: ModalImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState<ImageOffset>({ x: 0, y: 0 });
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [swipeOffsetY, setSwipeOffsetY] = useState(0);
  const [isPointerActive, setIsPointerActive] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const scaleRef = useRef(1);
  const offsetRef = useRef<ImageOffset>({ x: 0, y: 0 });
  const lastTap = useRef<Tap | null>(null);

  const getVerticalOffsetLimit = (targetScale: number) => {
    const frame = frameRef.current;
    const image = frame?.querySelector("img");
    if (!frame || !image?.naturalWidth || !image.naturalHeight) {
      return 0;
    }

    const fitScale = Math.min(
      frame.clientWidth / image.naturalWidth,
      frame.clientHeight / image.naturalHeight,
    );
    const renderedHeight = image.naturalHeight * fitScale * targetScale;
    return targetScale > 1
      ? Math.max(0, (renderedHeight - frame.clientHeight) / 2)
      : Math.max(0, (frame.clientHeight - renderedHeight) / 2);
  };

  const updateTransform = (nextScale: number, nextOffset: ImageOffset) => {
    const boundedScale = Math.min(MAX_ZOOM, Math.max(1, nextScale));
    if (boundedScale === 1) {
      nextOffset = { x: 0, y: 0 };
    } else {
      const frame = frameRef.current;
      if (frame) {
        const maxX = (frame.clientWidth * (boundedScale - 1)) / 2;
        const maxY = getVerticalOffsetLimit(boundedScale);
        nextOffset = {
          x: Math.max(-maxX, Math.min(maxX, nextOffset.x)),
          y: Math.max(-maxY, Math.min(maxY, nextOffset.y)),
        };
      }
    }

    scaleRef.current = boundedScale;
    offsetRef.current = nextOffset;
    setScale(boundedScale);
    setOffset(nextOffset);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    setIsPointerActive(true);
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);

    if (pointers.current.size === 1) {
      gesture.current = {
        start: point,
        startScale: scaleRef.current,
        startOffset: offsetRef.current,
        startDistance: 0,
        startCenter: point,
        isPinching: false,
        pinched: false,
        moved: false,
      };
    } else if (pointers.current.size === 2) {
      setSwipeOffsetX(0);
      setSwipeOffsetY(0);
      lastTap.current = null;
      const [first, second] = Array.from(pointers.current.values());
      const center = {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
      };
      const activeGesture = gesture.current;
      gesture.current = {
        start: center,
        startScale: scaleRef.current,
        startOffset: offsetRef.current,
        startDistance: Math.hypot(first.x - second.x, first.y - second.y),
        startCenter: center,
        isPinching: true,
        pinched: true,
        moved: activeGesture?.moved ?? false,
      };
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) {
      return;
    }

    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    const activeGesture = gesture.current;
    if (!activeGesture) {
      return;
    }

    if (
      pointers.current.size >= 2 &&
      activeGesture.isPinching &&
      activeGesture.startDistance > 0
    ) {
      const [first, second] = Array.from(pointers.current.values());
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const center = {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
      };
      updateTransform(
        activeGesture.startScale * (distance / activeGesture.startDistance),
        {
          x: activeGesture.startOffset.x + center.x - activeGesture.startCenter.x,
          y: activeGesture.startOffset.y + center.y - activeGesture.startCenter.y,
        },
      );
      activeGesture.moved = true;
      return;
    }

    const deltaX = event.clientX - activeGesture.start.x;
    const deltaY = event.clientY - activeGesture.start.y;
    if (scaleRef.current > 1) {
      updateTransform(activeGesture.startScale, {
        x: activeGesture.startOffset.x + deltaX,
        y: activeGesture.startOffset.y + deltaY,
      });
    } else if (!activeGesture.pinched) {
      setSwipeOffsetX(deltaX);
      const maxVerticalDrag = Math.min(12, getVerticalOffsetLimit(1));
      setSwipeOffsetY(
        Math.max(-maxVerticalDrag, Math.min(maxVerticalDrag, deltaY)),
      );
    }
    if (Math.hypot(deltaX, deltaY) > 10) {
      activeGesture.moved = true;
      lastTap.current = null;
    }
  };

  const finishPointer = (
    event: React.PointerEvent<HTMLDivElement>,
    cancelled = false,
  ) => {
    pointers.current.delete(event.pointerId);
    const activeGesture = gesture.current;

    if (pointers.current.size === 1) {
      const remainingPoint = Array.from(pointers.current.values())[0];
      setSwipeOffsetX(0);
      setSwipeOffsetY(0);
      gesture.current = {
        start: remainingPoint,
        startScale: scaleRef.current,
        startOffset: offsetRef.current,
        startDistance: 0,
        startCenter: remainingPoint,
        isPinching: false,
        pinched: activeGesture?.pinched ?? false,
        moved: true,
      };
      return;
    }

    if (pointers.current.size === 0 && activeGesture && !cancelled) {
      const deltaX = event.clientX - activeGesture.start.x;
      const deltaY = event.clientY - activeGesture.start.y;
      const isTap =
        event.pointerType === "touch" &&
        !activeGesture.moved &&
        !activeGesture.pinched &&
        Math.hypot(deltaX, deltaY) < 10;

      if (isTap && scaleRef.current > 1) {
        const now = Date.now();
        const previousTap = lastTap.current;
        if (
          previousTap &&
          now - previousTap.time < 300 &&
          Math.hypot(
            event.clientX - previousTap.point.x,
            event.clientY - previousTap.point.y,
          ) < 40
        ) {
          updateTransform(1, { x: 0, y: 0 });
          setSwipeOffsetX(0);
          setSwipeOffsetY(0);
          lastTap.current = null;
        } else {
          lastTap.current = {
            point: { x: event.clientX, y: event.clientY },
            time: now,
          };
        }
      } else {
        lastTap.current = null;
      }

      if (
        scaleRef.current === 1 &&
        !activeGesture.pinched &&
        Math.abs(deltaX) > 150 &&
        Math.abs(deltaX) > Math.abs(deltaY)
      ) {
        onDragNavigate(deltaX > 0 ? -1 : 1);
      } else {
        setSwipeOffsetX(0);
        setSwipeOffsetY(0);
      }
    }

    if (pointers.current.size === 0) {
      gesture.current = null;
      setIsPointerActive(false);
      if (cancelled) {
        setSwipeOffsetX(0);
        setSwipeOffsetY(0);
        lastTap.current = null;
      }
    }
  };

  return (
    <motion.div
      ref={frameRef}
      className={styles.imageFrame}
      custom={direction}
      variants={imageVariants}
      initial="enter"
      animate="center"
      exit="exit"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event)}
      onPointerCancel={(event) => finishPointer(event, true)}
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
        className={`${styles.modalImage} ${isLoaded ? styles.modalImageLoaded : ""} ${isPointerActive ? styles.modalImageDragging : ""}`}
        style={{
          transform: `translate3d(${offset.x + swipeOffsetX}px, ${offset.y + swipeOffsetY}px, 0) scale(${scale})`,
        }}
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
