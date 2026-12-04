"use client";
import { useEffect, useState } from "react";
import artwork from "@/resources/portfolio/artwork";
import Artwork, { ArtCategory } from "@/types/ArtworkInterface";
import styles from "./Gallery.module.css";
import GalleryModal from "./GalleryModal";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageProvider";
import { translations } from "@/resources/i18n";

type ExtendedCategory = ArtCategory | "all";
const topics: ExtendedCategory[] = ["all", "painting", "digital", "drawing"];

const GalleryImage: React.FC<{
  artwork: Artwork;
  isPriority: boolean;
}> = ({ artwork, isPriority }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <>
      <span
        className={`${styles.imagePlaceholder} ${isLoaded ? styles.imagePlaceholderHidden : ""}`}
        style={{
          backgroundImage: artwork.img.blurDataURL
            ? `url("${artwork.img.blurDataURL}")`
            : undefined,
        }}
        aria-hidden="true"
      />
      <Image
        src={artwork.img}
        alt={`Image ${artwork.id}`}
        className={`${styles.image} ${isLoaded ? styles.imageLoaded : ""}`}
        loading={isPriority ? "eager" : "lazy"}
        fetchPriority={isPriority ? "high" : "auto"}
        onLoad={() => setIsLoaded(true)}
      />
    </>
  );
};

const Gallery: React.FC = () => {
  const [filter, setFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHydrated, setIsHydrated] = useState(false);
  const { lang } = useLanguage();

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  //Prevent site scrolling when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.documentElement.classList.add("no-scroll");
      document.body.classList.add("no-scroll");
    } else {
      document.documentElement.classList.remove("no-scroll");
      document.body.classList.remove("no-scroll");
    }

    // Cleanup on unmount
    return () => {
      document.documentElement.classList.remove("no-scroll");
      document.body.classList.remove("no-scroll");
    };
  }, [isModalOpen]);

  const filteredImages =
    filter === "all"
      ? artwork
      : artwork.filter((img) => img.category === filter);

  const handleImageClick = (index: number) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
  };

  const handleFilterClick = (topic: ExtendedCategory) => {
    setFilter(topic);
    window.scrollTo(0, 0);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  return (
    <div
      className={styles.gallery}
      data-cy="gallery"
      data-hydrated={isHydrated}
    >
      {/* Image Grid */}
      <motion.div
        className={styles.imageGrid}
        layout
        initial={false}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-cy="gallery-grid"
      >
        <AnimatePresence>
          {filteredImages.map((artwork: Artwork, index: number) => (
            <motion.div
              key={artwork.id}
              className={styles.imageCard}
              layout
              initial={false}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.05 }}
              data-artwork-id={artwork.id}
              data-category={artwork.category}
              onClick={() => handleImageClick(index)}
            >
              <GalleryImage artwork={artwork} isPriority={index === 0} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Filter Section */}
      <div className={styles.filterContainer}>
        {topics.map((topic) => {
          const topicKey = topic as keyof typeof translations["en"]["artwork"]["topics"];
          return (
            <li className={styles.filterBtn} key={topic}>
              <p onClick={() => handleFilterClick(topic)}>
                {translations[lang].artwork.topics[topicKey]}
              </p>
            </li>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <GalleryModal
          images={filteredImages.map((img) => img.img)}
          currentIndex={currentIndex}
          onClose={handleCloseModal}
          onNavigate={setCurrentIndex}
        />
      )}
    </div>
  );
};

export default Gallery;
