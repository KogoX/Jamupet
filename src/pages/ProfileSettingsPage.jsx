import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader, LogOut, Save, ShieldCheck, X } from "lucide-react";
import { supabase, supabaseAuth } from "../lib/supabase";
import { useAuthContext } from "../context/AuthContext";

export default function ProfileSettingsPage() {
  const { user, signOut } = useAuthContext();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [showRemoveAccount, setShowRemoveAccount] = useState(false);
  const [removalEmail, setRemovalEmail] = useState("");
  const [removalError, setRemovalError] = useState(null);
  const [isRemovingAccount, setIsRemovingAccount] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("user_profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        setFullName(data?.full_name || user.user_metadata?.full_name || "");
        setPhone(data?.phone || "");
      } catch (err) {
        setStatus({ type: "error", message: err.message });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setStatus(null);

    try {
      const { error } = await supabase
        .from("user_profiles")
        .upsert(
          {
            id: user.id,
            email: user.email,
            full_name: fullName.trim() || null,
            phone: phone.trim() || null,
            updated_at: new Date().toISOString()
          },
          { onConflict: "id" }
        );

      if (error) throw error;

      setStatus({ type: "success", message: "Profile details updated successfully." });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unable to log out." });
    }
  };

  const handleRemoveAccount = async (event) => {
    event.preventDefault();
    setRemovalError(null);
    if (removalEmail.trim().toLowerCase() !== (user.email || "").trim().toLowerCase()) {
      setRemovalError("The email address does not match your account.");
      return;
    }

    setIsRemovingAccount(true);
    try {
      const { data, error } = await supabase.functions.invoke("delete-account", {
        body: { email: removalEmail.trim() },
      });
      if (error) {
        console.error("Account deletion Edge Function request failed:", error);
        if (error.name === "FunctionsFetchError") {
          throw new Error("We couldn't reach the account deletion service. Please try again. If this continues, contact support.");
        }
        const response = error.context;
        if (response instanceof Response) {
          const message = await response.clone().json().then((body) => body?.error).catch(() => null);
          throw new Error(message || error.message || "Account deletion failed.");
        }
        throw error;
      }
      if (!data?.success) throw new Error(data?.error || "Unable to remove your account.");

      try {
        await supabaseAuth.signOut({ scope: "local" });
      } catch (signOutError) {
        console.warn("Local sign-out after account removal failed:", signOutError);
      }
      navigate("/", { replace: true });
    } catch (error) {
      setRemovalError(error.message || "Unable to remove your account. Please try again.");
      setIsRemovingAccount(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-[#FDFCFB] min-h-screen pt-32 pb-20 px-6 font-sans selection:bg-[#C5A059] selection:text-white">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-[0_12px_34px_rgba(15,23,42,0.06)] p-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3 font-serif">Profile Settings</h1>
          <p className="text-gray-600 mb-6 font-light">Sign in to edit your profile details.</p>
          <Link to="/auth" className="inline-block px-8 py-3 bg-[#C5A059] text-white font-bold rounded-xl hover:bg-gray-900 transition-colors uppercase tracking-widest text-xs shadow-lg">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F1] px-5 pb-20 pt-28 font-sans text-stone-900 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#9B512F]">Jamupet Transit account</p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Hi, {fullName || user.user_metadata?.full_name || user.email?.split("@")[0] || "there"}</h1>
        </header>

        <nav aria-label="Profile sections" className="mb-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-stone-300">
          <Link to="/profile" className="border-b-2 border-[#B35A38] pb-3 text-sm font-semibold text-stone-900">Profile</Link>
          <Link to="/settings" className="pb-3 text-sm font-medium text-stone-600 transition hover:text-[#9B512F]">Account management</Link>
          <button type="button" onClick={handleSignOut} className="ml-auto inline-flex items-center gap-2 pb-3 text-sm font-medium text-stone-700 transition hover:text-[#9B512F]">
            <LogOut size={15} /> Log out
          </button>
        </nav>

        <main className="max-w-3xl">
          <section id="profile-details" aria-labelledby="profile-details-title">
            <h2 id="profile-details-title" className="mb-5 text-lg font-semibold">Profile details</h2>
            {loading ? (
              <div className="flex items-center gap-3 py-10 text-stone-500">
                <Loader size={20} className="animate-spin text-[#B35A38]" />
                <p className="text-sm font-medium">Loading your profile…</p>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label htmlFor="profile-name" className="mb-2 block text-sm font-medium text-stone-800">Name</label>
                  <input id="profile-name" type="text" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/15" />
                </div>
                <div>
                  <label htmlFor="profile-email" className="mb-2 block text-sm font-medium text-stone-800">Email</label>
                  <input id="profile-email" type="email" value={user.email || ""} disabled className="w-full cursor-not-allowed rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-sm text-stone-500" />
                </div>
                <div>
                  <label htmlFor="profile-phone" className="mb-2 block text-sm font-medium text-stone-800">Phone number</label>
                  <input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Your phone number" className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/15" />
                </div>

                {status && (
                  <div role="status" className={`rounded-lg border p-3 ${status.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}>
                    <p className="text-sm">{status.message}</p>
                  </div>
                )}

                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#C5A059] px-5 py-3 text-sm font-semibold text-[#17130b] transition hover:bg-[#B48A39] disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? <Loader size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </form>
            )}
          </section>

          <section id="account-management" className="mt-14 border-t border-stone-300 pt-8" aria-labelledby="account-management-title">
            <h2 id="account-management-title" className="text-lg font-semibold">Account management</h2>
            <div className="mt-5 flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#A47B35]" />
                <div>
                  <h3 className="text-sm font-semibold">Password and security</h3>
                  <p className="mt-1 text-sm text-stone-500">Manage your password and account security settings.</p>
                </div>
              </div>
              <Link to="/settings" className="w-fit rounded-lg border border-[#C5A059] px-4 py-2.5 text-sm font-semibold text-[#805D20] transition hover:bg-[#C5A059]/10">Manage account</Link>
            </div>
          </section>

          <section className="mt-12 border-t border-stone-300 pt-8" aria-labelledby="current-session-title">
            <h2 id="current-session-title" className="text-lg font-semibold">Where you’re logged in</h2>
            <div className="mt-4 border-b border-stone-200 pb-4">
              <p className="text-sm font-semibold">Current session <span className="ml-2 rounded bg-[#C5A059]/20 px-2 py-1 text-xs font-medium text-[#76551e]">This device</span></p>
              <p className="mt-1 text-sm text-stone-500">Your Jamupet Transit account is active in this browser.</p>
            </div>
            <p className="mt-4 text-sm text-stone-500">You can log out of this device using the control above.</p>
          </section>

          <footer className="mt-12 flex flex-col gap-4 border-t border-stone-300 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-stone-600">Need a hand? <Link to="/support" className="ml-1 underline decoration-stone-400 underline-offset-4 hover:text-[#9B512F]">Contact us</Link></p>
            <button type="button" onClick={() => { setShowRemoveAccount(true); setRemovalEmail(""); setRemovalError(null); }} className="w-fit font-medium text-[#B35A38] underline underline-offset-4 transition-colors hover:text-[#9f3d30]">Remove account</button>
          </footer>
        </main>
      </div>

      {showRemoveAccount && (
        <div className="fixed inset-0 z-[5000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-account-title"
            className="relative w-full max-w-2xl rounded-xl bg-white p-6 text-gray-900 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={() => setShowRemoveAccount(false)}
              aria-label="Close account removal dialog"
              className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={22} />
            </button>
            <h2 id="remove-account-title" className="pr-10 text-2xl font-bold tracking-tight">We’ll miss you</h2>
            <p className="mt-4 text-sm leading-6 text-gray-700">
              Are you sure you want to remove your account? This action is permanent. You will lose access to your profile and booking history. Records we are required or permitted to retain may be kept as described in our <Link to="/privacy" className="font-medium text-[#9f3d30] underline underline-offset-2">Privacy Policy</Link>.
            </p>
            <form onSubmit={handleRemoveAccount} className="mt-7 space-y-5">
              <label htmlFor="remove-account-email" className="block text-sm font-semibold text-gray-800">Email</label>
              <input
                id="remove-account-email"
                type="email"
                autoComplete="email"
                value={removalEmail}
                onChange={(event) => { setRemovalEmail(event.target.value); setRemovalError(null); }}
                placeholder="Enter your email to confirm..."
                required
                className="-mt-3 w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B35A38] focus:ring-2 focus:ring-[#B35A38]/15"
              />
              {removalEmail.trim() && removalEmail.trim().toLowerCase() !== (user.email || "").trim().toLowerCase() && (
                <p className="-mt-3 text-sm text-gray-500">Enter the email address currently signed in to this account.</p>
              )}
              {removalError && <p role="alert" className="text-sm text-red-700">{removalError}</p>}
              <button
                type="submit"
                disabled={isRemovingAccount || !removalEmail.trim() || removalEmail.trim().toLowerCase() !== (user.email || "").trim().toLowerCase()}
                className="w-full rounded-lg bg-[#B35A38] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9f3d30] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 sm:w-auto"
              >
                {isRemovingAccount ? <span className="inline-flex items-center gap-2"><Loader size={16} className="animate-spin" /> Removing account…</span> : "Remove account"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

