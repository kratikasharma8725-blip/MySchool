
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Admin");
  const [loginId, setLoginId] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setLoginId("");
    setMobile("");
    setPassword("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (role === "Admin") {
      if (loginId.trim() === "MGVM001") {
        navigate("/home");
      } else {
        alert("Invalid Admin Login ID!");
      }
    }

    if (role === "Teacher") {
      alert("Teacher Authentication will be connected with Backend.");
    }

    if (role === "Parent") {
      alert("Parent Authentication will be connected with Backend.");
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>

        <div className={styles.logo}>🏫</div>

        <h1>MGVM</h1>

        <p className={styles.schoolName}>
          माँ गायत्री विद्या मंदिर
        </p>

        <h2>Welcome Back!</h2>

        <p className={styles.subtitle}>
          School Management Portal
        </p>

        <form onSubmit={handleSubmit}>

          <label>Select Role</label>

          <select
            value={role}
            onChange={handleRoleChange}
          >
            <option value="Admin">Admin</option>
            <option value="Teacher">Teacher</option>
            <option value="Parent">Parent</option>
          </select>

          {role === "Admin" && (
            <>
              <label>Admin Login ID</label>

              <input
                type="text"
                placeholder="Enter Admin ID"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                required
              />
            </>
          )}

          {(role === "Teacher" || role === "Parent") && (
            <>
              <label>Mobile Number</label>

              <input
                type="tel"
                placeholder="Enter registered mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit">
            Login
          </button>

        </form>

        <p className={styles.footerText}>
          माँ गायत्री विद्या मंदिर | School ERP System
        </p>

      </div>
    </div>
  );
}

export default Login;
