import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSite } from "../context/SiteContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { BrandMark } from "../components/shared/BrandMark";

export const AdminLoginPage: React.FC = () => {
  const { admin, loading, login } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useDocumentTitle("Administration Login | Holy Rock School");

  if (!loading && admin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin/dashboard", { replace: true });
    } catch (err: any) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md border border-ivory-300 bg-white p-8 sm:p-10 shadow-editorial">
        <div className="flex flex-col items-center text-center">
          <BrandMark logoUrl={settings.school_logo_url} size="lg" />
          <p className="kicker mt-5 text-terracotta">Administration Portal</p>
          <h1 className="mt-1 font-serif text-3xl font-normal text-slatebrand">Sign In</h1>
          <p className="mt-1 text-xs text-charcoal/65">
            {settings.school_name || "Holy Rock School"}, Burdwan
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/70">
              Administrator Email
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
            />
          </label>

          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-charcoal/70">
              Password
            </span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full border-b border-slatebrand/35 bg-transparent py-2 text-sm text-slatebrand outline-none focus:border-terracotta"
            />
          </label>

          {error && (
            <p className="border-l-2 border-terracotta bg-terracotta-light px-3 py-2 text-xs text-terracotta-dark">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 bg-slatebrand py-3 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta transition-colors disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-7 text-center">
          <Link to="/" className="font-ui text-xs text-charcoal/65 hover:text-terracotta border-b border-transparent hover:border-terracotta pb-0.5">
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
