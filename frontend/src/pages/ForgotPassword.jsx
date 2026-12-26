
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // STEP 1: SEND OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post(
        "/api/auth/forgot-password",
        { email }
      );

      setMessage(response.data.message);
      setStep(2);

    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        "Unable to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post(
        "/api/auth/verify-otp",
        { email, otp }
      );

      setResetToken(response.data.reset_token);
      setMessage("OTP verified successfully!");
      setStep(3);

    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        "Invalid OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post(
        "/api/auth/reset-password",
        {
          email,
          reset_token: resetToken,
          new_password: newPassword
        }
      );

      setMessage(response.data.message);

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);

    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        "Password reset failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "80px auto",
        padding: "30px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
      }}
    >
      <h2>Forgot Password</h2>

      {step === 1 && (
        <form onSubmit={handleSendOTP}>
          <p>Enter your registered email address.</p>

          <input
            type="email"
            placeholder="Registered Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px",
              boxSizing: "border-box"
            }}
          />

          <br /><br />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerifyOTP}>
          <p>Enter the 6-digit OTP sent to your email.</p>

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            maxLength={6}
            required
            style={{
              width: "100%",
              padding: "12px",
              boxSizing: "border-box"
            }}
          />

          <br /><br />

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleResetPassword}>
          <p>Enter your new password.</p>

          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
            style={{
              width: "100%",
              padding: "12px",
              boxSizing: "border-box"
            }}
          />

          <br /><br />

          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
            style={{
              width: "100%",
              padding: "12px",
              boxSizing: "border-box"
            }}
          />

          <br /><br />

          <button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>
      )}

      {message && (
        <p style={{ color: "red", marginTop: "15px" }}>
          {message}
        </p>
      )}

      <p style={{ marginTop: "20px" }}>
        <Link to="/login">Back to Login</Link>
      </p>
    </div>
  );
}
