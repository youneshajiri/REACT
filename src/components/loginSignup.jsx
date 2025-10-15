import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../Services/api";

import emailIcon from "../assets/email.png";
import passwordIcon from "../assets/password.png";
import personIcon from "../assets/person.png";
import { login, signup } from "../Services/api";

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    margin: "auto",
    marginTop: "75px",
    background: "#fff",
    paddingBottom: "30px",
    width: "600px",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "9px",
    width: "100%",
  },
  text: {
    color: "#3c009d",
    fontSize: "48px",
    fontWeight: "700",
  },
  underline: {
    width: "61px",
    height: "6px",
    background: "#3c009d",
    borderRadius: "9px",
  },
  inputs: {
    marginTop: "55px",
    display: "flex",
    flexDirection: "column",
    gap: "25px",
  },
  input: {
    display: "flex",
    alignItems: "center",
    margin: "auto",
    width: "480px",
    height: "80px",
    background: "#eaeaeb",
    borderRadius: "6px",
  },
  inputImg: {
    margin: "0px 30px",
  },
  inputField: {
    height: "50px",
    width: "400px",
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#797979",
    fontSize: "19px",
  },
  forgotPassword: {
    paddingLeft: "62px",
    marginTop: "27px",
    color: "rgb(0, 153, 255)",
    fontSize: "18px",
  },
  forgotPasswordSpan: {
    cursor: "pointer",
  },
  submitContainer: {
    display: "flex",
    gap: "30px",
    margin: "60px auto",
  },
  submit: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "200px",
    height: "59px",
    color: "#fff",
    borderRadius: "50px",
    fontSize: "19px",
    fontWeight: "700",
    cursor: "pointer",
    background: "#3c009d",
  },
  red: {
    background: "#ededf3",
    color: "#6c6c7a",
  },
};

const LoginSignup = () => {
  const [action, setAction] = useState("Log in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
   const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const from = location.state?.from?.pathname || (user?.role === "admin" ? "/admin" : "/home");

 
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

  
    if (token && user && (location.pathname === "/" || location.pathname === "/login")) {
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/home");
      }
    }
  }, [navigate, location.pathname]);

  const handleLogin = async () => {
  try {
    const data = await login({ email, password });

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    const redirectTo = location.state?.from?.pathname || (data.user.role === "admin" ? "/admin" : "/home");
    navigate(redirectTo);
  } catch (error) {
    alert(error.response?.data?.message || "Login failed");
  }
};

 const handleSignup = async () => {
  if (!name || !email || !password || !passwordConfirm) {
    alert("Please fill all fields.");
    return;
  }
  if (password !== passwordConfirm) {
    alert("Passwords do not match.");
    return;
  }

  try {
    const data = await signup({
      name,
      email,
      password,
      password_confirmation: passwordConfirm,
    });

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    const redirectTo = location.state?.from?.pathname || (data.user.role === "admin" ? "/admin" : "/home");
    navigate(redirectTo);
  } catch (error) {
    alert(error.response?.data?.message || "Signup failed");
  }
};

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.text}>{action}</div>
        <div style={styles.underline}></div>
      </div>
      <div style={styles.inputs}>
        {action === "Sign Up" && (
          <div style={styles.input}>
            <img src={personIcon} alt="person icon" style={styles.inputImg} />
            <input
              type="text"
              placeholder="Name"
              style={styles.inputField}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div style={styles.input}>
          <img src={emailIcon} alt="email icon" style={styles.inputImg} />
          <input
            type="email"
            placeholder="Email"
            style={styles.inputField}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div style={styles.input}>
          <img src={passwordIcon} alt="password icon" style={styles.inputImg} />
          <input
            type="password"
            placeholder="Password"
            style={styles.inputField}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {action === "Sign Up" && (
          <div style={styles.input}>
            <img src={passwordIcon} alt="password icon" style={styles.inputImg} />
            <input
              type="password"
              placeholder="Confirm Password"
              style={styles.inputField}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </div>
        )}
      </div>

      {action === "Log in" && (
        <div style={styles.forgotPassword}>
          forgot password?{" "}
          <span
            style={styles.forgotPasswordSpan}
            onClick={() => alert("Reset password clicked!")}
          >
            click here
          </span>
        </div>
      )}

      <div style={styles.submitContainer}>
        <div
          style={styles.submit}
          onClick={action === "Log in" ? handleLogin : handleSignup}
        >
          {action}
        </div>
        <div
          style={{ ...styles.submit, ...styles.red }}
          onClick={() => setAction(action === "Log in" ? "Sign Up" : "Log in")}
        >
          Switch to {action === "Log in" ? "Sign Up" : "Log in"}
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;
