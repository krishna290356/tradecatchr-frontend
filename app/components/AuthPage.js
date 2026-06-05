import Image from "next/image";
import {
  Apple,
  Lock,
  Mail,
  RadioTower,
  ShieldCheck,
  TrendingUp,
  User,
} from "lucide-react";


export default function AuthPage({
  error,
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  handleAuth,
  onForgotPassword,
}) {
  const isLogin = authMode === "login";


  return (
    <main className="tc-login-shell">
      <div className="tc-login-bg-overlay" />

      <section className="tc-login-layout">
        <div className="tc-login-hero">
          <Image
            src="/login-logo.png"
            alt="TradeCatchr"
            width={620}
            height={260}
            priority
            className="tc-login-main-logo"
          />

          <p className="tc-login-tagline">AI-Powered Trading.</p>
          <p className="tc-login-subtagline">Smarter Signals. Better Trades.</p>
        </div>

        <form
          className="tc-login-card"
          onSubmit={(e) => {
            e.preventDefault();
            handleAuth();
          }}
        >
          <div className="tc-card-glow" />

          <div className="tc-login-card-header">
            <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
            <p>
              {isLogin
                ? "Login to your TradeCatchr account"
                : "Start your smarter trading journey"}
            </p>
          </div>

          {error && <div className="tc-login-error">{error}</div>}

          {!isLogin && (
            <label className="tc-field">
              <span>Name</span>
              <div className="tc-input-box">
                <User size={18} />
                <input
                  placeholder="Enter your name"
                  value={authForm.name || ""}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                />
              </div>
            </label>
          )}

          <label className="tc-field">
            <span>Email</span>
            <div className="tc-input-box">
              <Mail size={18} />
              <input
                placeholder="Enter your email"
                value={authForm.email || ""}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
              />
            </div>
          </label>

          <label className="tc-field">
            <span>Password</span>
            <div className="tc-input-box">
              <Lock size={18} />
              <input
                placeholder="Enter your password"
                type="password"
                value={authForm.password || ""}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
              />
            </div>
          </label>

          {isLogin && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onForgotPassword?.();
              }}
              className="tc-forgot-link"
            >
              Forgot Password?
            </button>
          )}

          <button type="submit" className="tc-login-primary-btn">
            {isLogin ? "Login" : "Register"}
          </button>

          <div className="tc-divider">
            <span>or</span>
          </div>

         <button
  type="button"
  className="tc-social-btn"
  onClick={() => alert("Google login coming soon")}
>
  <span className="tc-google-dot">G</span>
  Continue with Google
</button>

          <button type="button" className="tc-social-btn" disabled>
  <Apple size={18} />
  Continue with Apple
</button>

          <button
            type="button"
            onClick={() => setAuthMode(isLogin ? "register" : "login")}
            className="tc-switch-auth"
          >
            {isLogin ? "Donâ€™t have an account? " : "Already have an account? "}
            <span>{isLogin ? "Sign up" : "Login"}</span>
          </button>
        </form>

        <div className="tc-login-features">
          <div>
            <RadioTower />
            <strong>AI-Powered Signals</strong>
            <p>Advanced AI models scan markets 24/7</p>
          </div>

          <div>
            <TrendingUp />
            <strong>Real-time Analytics</strong>
            <p>Live data and actionable insights</p>
          </div>

          <div>
            <ShieldCheck />
            <strong>Risk Management</strong>
            <p>Smart risk assessment and protection</p>
          </div>
        </div>
      </section>
    </main>
  );
}