"use client";
import { useActionState, useEffect, useState } from "react";
import { submitForm } from "@/lib/actions";
import ContactFormState, {
  ContactData,
  ErrorDetail,
} from "@/types/ContactFormInterface";
import Button from "@/components/base/Button";
import styles from "./ContactForm.module.css";
import { AnimatePresence, motion } from "framer-motion";
import Captcha from "./Captcha";
import { useLanguage } from "@/context/LanguageProvider";
import { translations } from "@/resources/i18n";

const ContactForm = () => {
  const [formData, setFormData] = useState<ContactData>({
    name: "",
    email: "",
    message: "",
  });
  const [isCaptchaValid, setIsCaptchaValid] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [state, action, isPending] = useActionState(submitForm, {
    success: false,
    error: false,
    popupToggle: 0,
  } as ContactFormState);
  const { lang } = useLanguage();
  const contact = translations[lang].contact;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  useEffect(() => {
    if (!state.success) {
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    setFormData({
      name: "",
      email: "",
      message: "",
    });
    setIsCaptchaValid(false);
    setShowSuccess(true);

    const timer = window.setTimeout(() => {
      setShowSuccess(false);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [state.success, state.popupToggle]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {showSuccess ? (
        <motion.div
          key="success"
          className={styles.successMessage}
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          role="status"
          aria-live="polite"
          data-cy="contact-success"
        >
          <h3>{contact.successMessage.title}</h3>
          <p>{contact.successMessage.body}</p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          action={action}
          className={styles.form}
          initial={{ translateX: -50, opacity: 0 }}
          animate={{ translateX: 0, opacity: 1 }}
          exit={{ translateX: 50, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <p>
            <label htmlFor="name" className={styles.label}>
              {contact.labels.name}
            </label>
            <input
              className={styles.formElement}
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </p>
          <p>
            <label htmlFor="email" className={styles.label}>
              {contact.labels.email}
            </label>
            <input
              className={styles.formElement}
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </p>
          <p>
            <label htmlFor="message" className={styles.label}>
              {contact.labels.message}
            </label>
            <textarea
              className={`${styles.formElement} ${styles.textArea}`}
              placeholder={contact.placeholders.message}
              name="message"
              id="message"
              value={formData.message}
              onChange={handleChange}
              required
            ></textarea>
          </p>
          <Captcha setIsCaptchaValid={setIsCaptchaValid} />

          <Button
            type="submit"
            btnType={!isCaptchaValid ? "disabled" : "primary"}
            disabled={!isCaptchaValid || isPending}
          >
            {isPending ? (
              <>{contact.submit.sending}</>
            ) : (
              <>{contact.submit.idle}</>
            )}
          </Button>
          {state.error && !state.success && !state.errorDetails && (
            <p>{contact.errors.generic}</p>
          )}
          {state.errorDetails && (
            <>
              <h3 style={{ marginBottom: 0 }}>{contact.errors.checkInputs}</h3>
              <ul style={{ marginTop: 0, padding: 0 }}>
                {state.errorDetails.map((e: ErrorDetail) => {
                  return (
                    <li style={{ listStyleType: "none" }} key={e.field}>
                      {e.field}: {e.message}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </motion.form>
      )}
    </AnimatePresence>
  );
};

export default ContactForm;
