import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./ForgotPassword.module.css";
import logo from "../../assets/house-icon-red.png";
import bgImg from "../../assets/citystrip.png";
import { BASE_URL } from "../../App";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [sendOk, setSendOk] = useState(false);   // <- enable "I have a code" only after success
  const navigate = useNavigate();

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function onSubmit(e) {
    e.preventDefault();
    setTouched(true);
    setSendOk(false);
    if (!validEmail) {
      setMsg({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    try {
      setSubmitting(true);
      setMsg({ type: "", text: "" });

      const res = await fetch(`${BASE_URL}/backend/forgot_password/request.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.ok) {
        setMsg({ type: "success", text: data.message || "OTP has been sent to your email." });
        setSendOk(true);
      } else {
        setMsg({ type: "error", text: data?.error || "Something went wrong." });
        setSendOk(false);
      }
    } catch {
      setMsg({ type: "error", text: "Something went wrong. Please try again." });
      setSendOk(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <img src={logo} alt="HomeMate logo" className={styles.headerLogo} />
          <span className={styles.headerBrand}>HomeMate</span>
        </div>
      </header>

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
            <label htmlFor="email" className={styles.label}>Email*</label>
            <input
              id="email"
              type="email"
              placeholder="example@example.com"
              className={[
                styles.input,
                touched && !validEmail ? styles.inputError : "",
              ].join(" ")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && !validEmail}
            />

            <button className={styles.primaryBtn} disabled={submitting}>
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

          {/* Proceed button only after a successful send */}
          <div style={{ maxWidth: 480, margin: "16px auto 0" }}>
            <button
              className={styles.primaryBtn}
              style={{ background: "#1f2937" }}
              disabled={!sendOk}
              onClick={() => { window.location.hash = `#/reset-password?email=${encodeURIComponent(email)}`; }}

            >
              I have a code
            </button>
          </div>
        </div>

        <div
          className={styles.cityStrip}
          style={{ backgroundImage: `url(${bgImg})` }}
          aria-hidden
        />
      </section>

      <div className={styles.footerLinks}>
        <Link to="/login" className={styles.linkDark}>Back to Login</Link>
      </div>
    </div>
  );
}
