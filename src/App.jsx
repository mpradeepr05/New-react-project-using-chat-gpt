import { useEffect, useMemo, useState } from "react";
import "./styles.css";

const STORAGE_USER_KEY = "demo_user_profile";
const STORAGE_SESSION_KEY = "demo_user_session";

const routes = {
  login: "#/login",
  register: "#/register",
  dashboard: "#/dashboard",
};

const defaultUser = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
};

const defaultErrors = {
  form: "",
  fullName: "",
  email: "",
  phone: "",
  password: "",
};

const readStorage = (key) => {
  const raw = localStorage.getItem(key);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
};

const writeStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getRouteFromHash = () => {
  const hash = window.location.hash || routes.login;
  if (Object.values(routes).includes(hash)) {
    return hash;
  }
  return routes.login;
};

const validateEmail = (value) => /\S+@\S+\.\S+/.test(value);

export default function App() {
  const [route, setRoute] = useState(getRouteFromHash);
  const [registerData, setRegisterData] = useState(defaultUser);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState(defaultErrors);
  const [session, setSession] = useState(() => readStorage(STORAGE_SESSION_KEY));

  const storedUser = useMemo(() => readStorage(STORAGE_USER_KEY), [session]);

  useEffect(() => {
    const handleHashChange = () => setRoute(getRouteFromHash());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = routes.login;
    }
  }, []);

  const updateRegisterField = (field) => (event) => {
    setRegisterData((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const updateLoginField = (field) => (event) => {
    setLoginData((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleRegister = (event) => {
    event.preventDefault();
    const nextErrors = { ...defaultErrors };

    if (!registerData.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!validateEmail(registerData.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!registerData.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    }
    if (registerData.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (Object.values(nextErrors).some((value) => value)) {
      setErrors(nextErrors);
      return;
    }

    writeStorage(STORAGE_USER_KEY, {
      ...registerData,
      createdAt: new Date().toISOString(),
    });
    setRegisterData(defaultUser);
    setErrors(defaultErrors);
    window.location.hash = routes.login;
  };

  const handleLogin = (event) => {
    event.preventDefault();
    const nextErrors = { ...defaultErrors };

    if (!validateEmail(loginData.email)) {
      nextErrors.form = "Please enter a valid email and password.";
    }

    const savedUser = readStorage(STORAGE_USER_KEY);
    if (!savedUser) {
      nextErrors.form = "No user found. Please register first.";
    }

    if (
      savedUser &&
      (savedUser.email !== loginData.email || savedUser.password !== loginData.password)
    ) {
      nextErrors.form = "Email or password is incorrect.";
    }

    if (nextErrors.form) {
      setErrors(nextErrors);
      return;
    }

    const nextSession = {
      email: loginData.email,
      loggedInAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_SESSION_KEY, nextSession);
    setSession(nextSession);
    setLoginData({ email: "", password: "" });
    setErrors(defaultErrors);
    window.location.hash = routes.dashboard;
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    setSession(null);
    window.location.hash = routes.login;
  };

  const handleProfileUpdate = (event) => {
    event.preventDefault();
    if (!storedUser) {
      return;
    }
    writeStorage(STORAGE_USER_KEY, storedUser);
  };

  const updateProfileField = (field) => (event) => {
    if (!storedUser) {
      return;
    }
    const nextUser = { ...storedUser, [field]: event.target.value };
    writeStorage(STORAGE_USER_KEY, nextUser);
    setSession((prev) => ({ ...prev }));
  };

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <p className="app__title">User Access Portal</p>
          <p className="app__subtitle">Frontend-only auth using localStorage</p>
        </div>
        <nav className="app__nav">
          <a href={routes.login}>Login</a>
          <a href={routes.register}>Register</a>
          <a href={routes.dashboard}>Dashboard</a>
        </nav>
      </header>

      <main className="app__main">
        {route === routes.login && (
          <section className="card">
            <h2>Login</h2>
            <p className="muted">
              Use the email and password you saved during registration.
            </p>
            <form onSubmit={handleLogin} className="form">
              <label>
                Email
                <input
                  type="email"
                  value={loginData.email}
                  onChange={updateLoginField("email")}
                  placeholder="name@company.com"
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={loginData.password}
                  onChange={updateLoginField("password")}
                  placeholder="••••••"
                  required
                />
              </label>
              {errors.form && <p className="error">{errors.form}</p>}
              <button type="submit">Login</button>
            </form>
            <p className="helper">
              New user? <a href={routes.register}>Create an account</a>.
            </p>
          </section>
        )}

        {route === routes.register && (
          <section className="card">
            <h2>Create account</h2>
            <p className="muted">Your data is saved only in localStorage.</p>
            <form onSubmit={handleRegister} className="form">
              <label>
                Full name
                <input
                  type="text"
                  value={registerData.fullName}
                  onChange={updateRegisterField("fullName")}
                  placeholder="Pradeep Kumar"
                  required
                />
                {errors.fullName && <span className="error">{errors.fullName}</span>}
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={registerData.email}
                  onChange={updateRegisterField("email")}
                  placeholder="name@company.com"
                  required
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </label>
              <label>
                Phone
                <input
                  type="tel"
                  value={registerData.phone}
                  onChange={updateRegisterField("phone")}
                  placeholder="+91 98765 43210"
                  required
                />
                {errors.phone && <span className="error">{errors.phone}</span>}
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={registerData.password}
                  onChange={updateRegisterField("password")}
                  placeholder="At least 6 characters"
                  required
                />
                {errors.password && <span className="error">{errors.password}</span>}
              </label>
              <button type="submit">Save &amp; Continue</button>
            </form>
            <p className="helper">
              Already have an account? <a href={routes.login}>Login now</a>.
            </p>
          </section>
        )}

        {route === routes.dashboard && (
          <section className="card">
            <div className="card__header">
              <div>
                <h2>Dashboard</h2>
                <p className="muted">Manage your saved profile details here.</p>
              </div>
              {session ? (
                <button type="button" className="ghost" onClick={handleLogout}>
                  Logout
                </button>
              ) : (
                <span className="badge">Not logged in</span>
              )}
            </div>
            {!session && (
              <div className="callout">
                <p>
                  You are not logged in. Please <a href={routes.login}>login</a> to
                  see your profile data.
                </p>
              </div>
            )}
            {session && storedUser && (
              <form onSubmit={handleProfileUpdate} className="form">
                <label>
                  Full name
                  <input
                    type="text"
                    value={storedUser.fullName}
                    onChange={updateProfileField("fullName")}
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={storedUser.email}
                    onChange={updateProfileField("email")}
                  />
                </label>
                <label>
                  Phone
                  <input
                    type="tel"
                    value={storedUser.phone}
                    onChange={updateProfileField("phone")}
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={storedUser.password}
                    onChange={updateProfileField("password")}
                  />
                </label>
                <div className="form__row">
                  <span className="muted">Changes are saved instantly.</span>
                  <button type="submit">Save changes</button>
                </div>
              </form>
            )}
          </section>
        )}
      </main>

      <footer className="app__footer">
        <p>Demo app for frontend-only login/register using localStorage.</p>
      </footer>
    </div>
  );
}
