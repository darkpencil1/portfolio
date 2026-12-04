"use client";
"use client";
import logo from "@/public/icons/logo.png";
import { AnimatePresence, motion, Variants } from "framer-motion";
import Img from "@/components/base/Img";
import Image from "next/image";
import hamburger from "@/public/icons/hamburger.png";
import close from "@/public/icons/x-button.png";
import finFlag from "@/public/icons/fin.png";
import ukFlag from "@/public/icons/uk.png";
import Link from "next/link";
import styles from "./Header.module.css";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../../context/LanguageProvider";
import { translations } from "../../../resources/i18n";

const navVariant: Variants = {
  animate: {
    translateX: [-50, 0],
    opacity: [0, 1],
  },
  exit: {
    translateX: [0, -50],
    opacity: [1, 0],
  },
};

type NavItem = {
  href: string;
  key: "artwork" | "about" | "contact" | "shop";
};
const navItems: Array<NavItem> = [
  {
    href: "/",
    key: "artwork",
  },
  {
    href: "/about",
    key: "about",
  },
  {
    href: "/contact",
    key: "contact",
  },
  {
    href: "/shop",
    key: "shop",
  },
];

const useMobile = (): boolean => {
  const [isMobileScreen, setIsMobileScreen] = useState<boolean>(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobileScreen(window.innerWidth <= 1060);
    };

    // Set initial state
    checkScreenSize();

    // Add event listener on mount
    window.addEventListener("resize", checkScreenSize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return isMobileScreen;
};

const Header: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLDivElement>(null);
  const isMobile = useMobile();
  const { lang, toggleLang } = useLanguage();

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !mobileMenuRef.current?.contains(target) &&
        !menuToggleRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [menuOpen]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (menuOpen || currentScrollY <= 80) {
        setIsHeaderVisible(true);
        lastScrollY = currentScrollY;
      } else if (currentScrollY > lastScrollY + 5) {
        setIsHeaderVisible(false);
        lastScrollY = currentScrollY;
      } else if (currentScrollY < lastScrollY - 5) {
        setIsHeaderVisible(true);
        lastScrollY = currentScrollY;
      }
    };

    if (menuOpen) {
      setIsHeaderVisible(true);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <motion.header
      className={styles.header}
      animate={{
        height: menuOpen ? "auto" : "90px",
        y: isHeaderVisible ? 0 : "-120%",
      }}
      transition={{ duration: 0.4, ease: "easeInOut" }} // Smooth height transition
    >
      <div className={styles.header__iconContainer}>
        <div className={styles.header__title}>
          <motion.div
            className={styles.nav__logo}
            onClick={() => router.push("/")}
            data-cy="nav__logo"
          >
            <Img
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.1 }}
              src={logo.src}
              alt="Fancy logo"
              width="50px"
            />
          </motion.div>
          <h3 className={styles.title}>{translations[lang].title}</h3>
        </div>

        {/* Language toggle removed from left block; rendered as nav item below */}

        {isMobile && (
          <motion.div
            className={styles.nav__toggle}
            ref={menuToggleRef}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.1 }}
          >
            <Image
              src={menuOpen ? close : hamburger}
              onClick={toggleMenu}
              alt="toggle"
              className={styles.nav__toggleImg}
              data-cy="nav__toggleImg"
              loading="eager"
            />
          </motion.div>
        )}
      </div>
      <AnimatePresence>
        <motion.nav
          animate="animate"
          exit="exit"
          variants={navVariant}
          key="header-nav"
          className={styles.nav}
          ref={mobileMenuRef}
        >
          {!isMobile ? (
            <>
              {navItems.map((item: NavItem, i: number) => {
                const label = translations[lang].nav[item.key];
                return (
                  <motion.div
                    animate="animate"
                    exit="exit"
                    variants={navVariant}
                    transition={{ delay: i * 0.1, duration: 0.2 }}
                    className={styles.desktopLink}
                    key={i}
                    data-cy="desktopLink"
                  >
                    <Link href={item.href} scroll={true}>
                      {label}
                    </Link>
                  </motion.div>
                );
              })}

              {/* language toggle as last desktop nav item */}
              <motion.div
                animate="animate"
                exit="exit"
                variants={navVariant}
                transition={{ delay: navItems.length * 0.1, duration: 0.2 }}
                className={styles.desktopLang}
                data-cy="desktopLangToggle"
              >
                <button
                  onClick={toggleLang}
                  data-cy="lang-toggle"
                  aria-label={lang === "en" ? "Switch to Finnish" : "Switch to English"}
                  className={styles.header__langButton}
                >
                  <Image
                    src={lang === "en" ? ukFlag : finFlag}
                    alt={lang === "en" ? "UK flag" : "Finland flag"}
                    width={32}
                    height={22}
                    className={styles.flagImg}
                  />
                </button>
              </motion.div>
            </>
          ) : (
            <>
              <AnimatePresence>
                {menuOpen &&
                  [...navItems] // Reverse order for exit animation
                    .slice()
                    .map((item: NavItem, i: number) => (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{
                          scale: 0,
                          opacity: 0,
                          transition: {
                            delay: (navItems.length - i - 1) * 0.1, // Reverse order
                          },
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 20,
                          delay: i * 0.1, // Normal order for entering
                        }}
                        whileHover={{
                          scale: 1.02,
                          rotate: 1,
                          transition: { duration: 0.1 },
                        }}
                        whileTap={{
                          scale: 0.98,
                          rotate: 0,
                          transition: { duration: 0.2 },
                        }}
                        key={item.key}
                        className={styles.mobileLink}
                        data-cy="mobileLink"
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen((prev) => !prev)}
                          scroll={true}
                        >
                          {translations[lang].nav[item.key]}
                        </Link>
                      </motion.div>
                    ))}

                {/* language toggle in mobile menu as last item */}
                {menuOpen && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ delay: (navItems.length + 1) * 0.1 }}
                    className={styles.mobileLink}
                    data-cy="mobileLangToggle"
                  >
                    <button
                      onClick={() => {
                        toggleLang();
                        setMenuOpen(false);
                      }}
                      data-cy="lang-toggle"
                      aria-label={lang === "en" ? "Switch to Finnish" : "Switch to English"}
                      className={styles.header__langButton}
                    >
                      <Image
                        src={lang === "en" ? ukFlag : finFlag}
                        alt={lang === "en" ? "UK flag" : "Finland flag"}
                        width={32}
                        height={22}
                        className={styles.flagImg}
                      />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.nav>
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
