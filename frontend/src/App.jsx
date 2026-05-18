import { useEffect, useState } from "react";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import api from "./services/api.js";

function App() {
  const [token, setToken] = useState(localStorage.getItem("authToken"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("authUser")) || null);

  useEffect(() => {
    if (token) {
      localStorage.setItem("authToken", token);
      api.setToken(token);
    } else {
      localStorage.removeItem("authToken");
      api.setToken(null);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("authUser", JSON.stringify(user));
    } else {
      localStorage.removeItem("authUser");
    }
  }, [user]);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (token && !user) {
        try {
          const response = await api.get("/auth/me");
          setUser(response.data);
        } catch (err) {
          console.error(err);
          setToken(null);
        }
      }
    };
    fetchCurrentUser();
  }, [token, user]);

  const handleLogin = (tokenValue, userValue) => {
    setToken(tokenValue);
    setUser(userValue);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  if (!token || !user) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard token={token} user={user} onLogout={handleLogout} />;
}

export default App;
