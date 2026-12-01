import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, KeyRound, Loader, LogOut, Trash2 } from "lucide-react";
import { supabase, supabaseAuth } from "../lib/supabase";
import { useAuthContext } from "../context/AuthContext";

export default function AccountSettingsPage() {
  const { user, signOut } = useAuthContext();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [googleReauthComplete, setGoogleReauthComplete] = useState(false);
  const hasGoogleProvider = user?.app_metadata?.provider === "google" || user?.app_metadata?.providers?.includes("google");

  useEffect(() => {
    if (searchParams.get("deleteReauth") === "1") {
      setGoogleReauthComplete(true);
      setDeleteOpen(true);
      setStatus({ type: "success", message: "Google verification complete. Review the warning and confirm deletion to continue." });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!password.trim()) {
      setStatus({ type: "error", message: "New password is required." });
      return;
    }
    if (password.length < 6) {
      setStatus({ type: "error", message: "Password must be at least 6 characters." });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ type: "error", message: "Passwords do not match." });
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabaseAuth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirmPassword("");
      setStatus({ type: "success", message: "Password updated successfully." });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setStatus(null);
    if (deleteConfirmation !== "DELETE") {
      setStatus({ type: "error", message: 'Type DELETE exactly to confirm account deletion.' });
      return;
    }

    setIsDeleting(true);
    try {
      if (hasGoogleProvider && !googleReauthComplete) {
        sessionStorage.setItem("auth-return-to", "/settings?deleteReauth=1");
        const { error } = await supabaseAuth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/auth/callback`,
            queryParams: { prompt: "select_account login" },
          },
        });
        if (error) throw error;
        return;
      }

      if (!hasGoogleProvider && (!user.email || !deletePassword)) {
        throw new Error("Enter your current password to verify your identity.");
      }

      if (!hasGoogleProvider) {
        const { error: verifyError } = await supabaseAuth.signInWithPassword({ email: user.email, password: deletePassword });
        if (verifyError) throw new Error("Password verification failed. Check your current password and try again.");
      }

      const { error: deleteError } = await supabase.functions.invoke("delete-account", {
        body: { confirmation: "DELETE" },
      });
      if (deleteError) {
        if (hasGoogleProvider) setGoogleReauthComplete(false);
        throw deleteError;
      }

      await supabaseAuth.signOut({ scope: "local" });
      navigate("/", { replace: true });
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Unable to delete your account. Please contact support." });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-[#FDFCFB] min-h-screen pt-32 pb-20 px-6 font-sans selection:bg-[#C5A059] selection:text-white">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-[0_12px_34px_rgba(15,23,42,0.06)] p-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3 font-serif">Account Settings</h1>
          <p className="text-gray-600 mb-6 font-light">Sign in to manage your account.</p>
          <Link to="/auth" className="inline-block px-8 py-3 bg-[#C5A059] text-white font-bold rounded-xl hover:bg-gray-900 transition-colors uppercase tracking-widest text-xs shadow-lg">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FDFCFB] min-h-screen pt-32 pb-20 px-6 font-sans selection:bg-[#C5A059] selection:text-white">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_12px_34px_rgba(15,23,42,0.06)] p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-serif">Account Settings</h1>
          <p className="text-gray-600 font-light text-sm">Manage your account security and session controls.</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_12px_34px_rgba(15,23,42,0.06)] p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Account Information</h2>
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-gray-500 font-semibold mb-1">Email</p>
              <p className="text-gray-900">{user.email}</p>
            </div>
            <div>
              <p className="text-gray-500 font-semibold mb-1">User ID</p>
              <p className="text-gray-900 break-all font-mono text-xs bg-gray-50 p-2 rounded border border-gray-100 inline-block">{user.id}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleUpdatePassword} className="bg-white rounded-2xl border border-gray-100 shadow-[0_12px_34px_rgba(15,23,42,0.06)] p-8 space-y-6">
          <h2 className="text-xl font-bold text-gray-900">Change Password</h2>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl px-4 py-3 border border-gray-300 bg-white text-gray-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all duration-300 hover:border-gray-400"
              placeholder="Enter new password"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl px-4 py-3 border border-gray-300 bg-white text-gray-900 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all duration-300 hover:border-gray-400"
              placeholder="Confirm new password"
            />
          </div>

          {status && (
            <div className={`p-4 rounded-xl border ${status.type === "success" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"}`}>
              <p className="text-sm font-medium">{status.message}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-8 py-3 bg-[#C5A059] text-white font-bold rounded-xl hover:bg-gray-900 disabled:opacity-50 transition-all uppercase tracking-widest text-xs shadow-lg"
            >
              {isSaving ? <Loader size={16} className="animate-spin" /> : <KeyRound size={16} />}
              {isSaving ? "Updating..." : "Update Password"}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-8 py-3 border border-red-200 text-red-600 font-bold rounded-xl hover:bg-red-50 hover:border-red-300 transition-all uppercase tracking-widest text-xs"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </form>

        <section className="bg-white rounded-2xl border border-red-200 shadow-[0_12px_34px_rgba(15,23,42,0.06)] p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 shrink-0 text-red-600" size={20} />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Delete account</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">You can permanently delete your account after verifying your identity. Deletion also removes associated profile, booking and payment records where our database permits. We may retain information that the law requires or permits us to keep, such as certain transaction records.</p>
              <button type="button" onClick={() => { setDeleteOpen(true); setStatus(null); }} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-red-300 px-5 py-3 text-xs font-bold uppercase tracking-widest text-red-700 transition hover:bg-red-50">
                <Trash2 size={15} /> Delete my account
              </button>
            </div>
          </div>

          {deleteOpen && (
            <form onSubmit={handleDeleteAccount} className="mt-6 space-y-4 rounded-xl border border-red-100 bg-red-50/60 p-5">
              <h3 className="font-semibold text-gray-900">Confirm permanent deletion</h3>
              <p className="text-sm leading-6 text-gray-600">This action cannot be undone. You will lose access to your account and associated booking history. Enter DELETE below to continue. We’ll ask you to verify your identity again immediately before deletion.</p>
              {!hasGoogleProvider && (
                <label className="block text-sm font-semibold text-gray-800">Current password
                  <input type="password" autoComplete="current-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 font-normal outline-none focus:border-red-400" required />
                </label>
              )}
              <label className="block text-sm font-semibold text-gray-800">Type DELETE to confirm
                <input value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 font-mono font-normal outline-none focus:border-red-400" required />
              </label>
              {status && (
                <div className={`rounded-lg border p-3 ${status.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}>
                  <p className="text-sm">{status.message}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={isDeleting || deleteConfirmation !== "DELETE"} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">
                  {isDeleting ? <Loader size={15} className="animate-spin" /> : <Trash2 size={15} />}
                  {isDeleting ? "Verifying…" : "Verify and delete"}
                </button>
                <button type="button" onClick={() => { setDeleteOpen(false); setDeletePassword(""); setDeleteConfirmation(""); }} className="rounded-lg border border-gray-300 px-5 py-3 text-xs font-bold uppercase tracking-widest text-gray-700 hover:bg-gray-100">Cancel</button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

