import React, { useState } from "react";

function Login({ setShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) {
        const text = await res.text();
        alert(text);
        return;
      }

      // ✅ Parse JSON response (assuming backend returns { token: "...", user: {...} })
      const data = await res.json();

      // Save JWT token
      localStorage.setItem("token", data.token);

      // Save user object from backend
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login Successful ✅");

      // Reload app to apply login
      window.location.reload();

    } catch (error) {
      console.error("Login Error:", error);
      alert("Server Error ❌");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>Login</h2>

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br /><br />

      <button onClick={handleLogin}>
        Login
      </button>

      <p
        style={{ cursor: "pointer", color: "blue" }}
        onClick={() => setShowRegister(true)}
      >
        New user? Register here
      </p>
    </div>
  );
}

export default Login;
