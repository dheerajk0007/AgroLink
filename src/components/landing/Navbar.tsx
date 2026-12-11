import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, Leaf } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { LANGUAGES, useLanguage } from "@/contexts/LanguageContext";


const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { t, lang, setLang } = useLanguage();
  const { isAuthenticated, user } = useAuth();

  const dashboardPath =
    user?.role === "worker"
      ? "/dashboard/worker"
      : user?.role === "admin"
        ? "/dashboard/admin"
        : user?.role === "equipment_owner"
          ? "/dashboard/owner"
          : "/dashboard/farmer";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/85 backdrop-blur-xl border-b border-border/80">
      <div className="container mx-auto flex items-center justify-between h-16 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-sora font-bold text-xl tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-foreground">Agro<span className="text-primary">Link</span></span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">{t("features")}</a>
          <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">{t("howItWorks")}</a>
          <Link to="/login" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">{t("equipmentOwner")}</Link>
          <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">{t("pricing")}</a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <div className="relative">
            <select
              aria-label={t("language")}
              className="h-9 rounded-lg border border-border bg-background/70 px-2.5 text-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              value={lang}
              onChange={(e) => setLang(e.target.value as typeof lang)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
          </div>

          {isAuthenticated ? (
            <>
              <span className="text-sm text-muted-foreground hidden lg:inline">{user?.name}</span>
              <Button asChild size="sm" className="rounded-lg"><Link to={dashboardPath}>{t("dashboardLabel")}</Link></Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild><Link to="/login">{t("auth.login")}</Link></Button>
              <Button size="sm" className="rounded-lg shadow-sm" asChild><Link to="/signup">{t("auth.signUp")}</Link></Button>
            </>
          )}
        </div>


        <button
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="md:hidden rounded-lg p-2 text-foreground hover:bg-muted transition-colors"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="md:hidden overflow-hidden bg-card/95 backdrop-blur-xl border-b"
          >
            <div className="p-4 space-y-3">
              <a href="#features" onClick={() => setOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground text-sm font-medium">{t("features")}</a>
              <a href="#how-it-works" onClick={() => setOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground text-sm font-medium">{t("howItWorks")}</a>
              <Link to="/login" onClick={() => setOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground text-sm font-medium">{t("equipmentOwner")}</Link>
              <a href="#pricing" onClick={() => setOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground text-sm font-medium">{t("pricing")}</a>

              <div className="pt-3 border-t flex flex-col gap-2.5">
                <select
                  aria-label={t("language")}
                  className="h-9 rounded-lg border border-border bg-background/70 px-2.5 text-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  value={lang}
                  onChange={(e) => setLang(e.target.value as typeof lang)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native}
                    </option>
                  ))}
                </select>

                {isAuthenticated ? (
                  <Button asChild className="w-full"><Link to={dashboardPath} onClick={() => setOpen(false)}>{t("dashboardLabel")}</Link></Button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" asChild><Link to="/login" onClick={() => setOpen(false)}>{t("auth.login")}</Link></Button>
                    <Button asChild><Link to="/signup" onClick={() => setOpen(false)}>{t("auth.signUp")}</Link></Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
