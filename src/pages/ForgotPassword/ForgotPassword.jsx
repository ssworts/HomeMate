import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./ForgotPassword.module.css";

// assets
import logo from "../../assets/house-icon-red.png";
import bgImg from "../../assets/citystrip.png"; // ⟵ your exported strip

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const isValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length === 0;

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);

    if (!email || !isValid) {
      setMsg({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    try {
      setSubmitting(true);
      setMsg({ type: "", text: "" });

      // TODO: call your real API here
      await new Promise((r) => setTimeout(r, 700));

      setMsg({
        type: "success",
        text:
          "If an account exists for that email, a recovery code has been sent.",
      });
    } catch {
      setMsg({ type: "error", text: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* Top header with logo + brand */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <img src={logo} alt="HomeMate logo" className={styles.headerLogo} />
          <span className={styles.headerBrand}>HomeMate</span>
        </div>
      </header>

      {/* Red hero band */}
      <section className={styles.hero}>
        <div className={styles.center}>
          <h1 className={styles.title}>
            Forgot Your <br />
            <span className={styles.titleEmph}>Password?</span>
          </h1>
          <p className={styles.subtitle}>
            Enter your email and we’ll send you a recovery code
          </p>

          <form onSubmit={onSubmit} noValidate className={styles.form}>
            <label htmlFor="email" className={styles.label}>
              Email*
            </label>
            <input
              id="email"
              type="email"
              placeholder="example@example.com"
              className={[
                styles.input,
                touched && (!email || !isValid) ? styles.inputError : "",
              ].join(" ")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && (!email || !isValid)}
            />

            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Continue"}
            </button>
          </form>

          {msg.text && (
            <div
              className={
                msg.type === "success" ? styles.alertSuccess : styles.alertError
              }
              role="status"
            >
              {msg.text}
            </div>
          )}
        </div>

        {/* Bottom city image strip */}
        <div
          className={styles.cityStrip}
          style={{ backgroundImage: `url(${bgImg})` }}
          aria-hidden
        />
      </section>

      {/* Optional footer links  */}
      <div className={styles.footerLinks}>
        <Link to="/login" className={styles.linkDark}>
          Back to Login
        </Link>
        <span className={styles.dot}>•</span>
        <Link to="/register" className={styles.linkDark}>
          Create Account
        </Link>
      </div>
    </div>
  );
}
