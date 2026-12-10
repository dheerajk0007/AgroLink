"use client";

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, Users, Tractor, BarChart3 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Hero3DBackground, Hero3DBackgroundSimple, HeroEquipmentCarousel, HeroSingleEquipment } from "@/components/3d";
import { useEffect, useState } from "react";

const HeroSection = () => {
  const { t } = useLanguage();
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    const checkReducedMotion = () =>
      setPrefersReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );

    checkMobile();
    checkReducedMotion();

    window.addEventListener("resize", checkMobile);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    mediaQuery.addEventListener("change", checkReducedMotion);

    return () => {
      window.removeEventListener("resize", checkMobile);
      mediaQuery.removeEventListener("change", checkReducedMotion);
    };
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* 3D Background - Immersive agricultural scene */}
      {!isMobile ? (
        <Hero3DBackground reducedMotion={prefersReducedMotion} />
      ) : (
        <Hero3DBackgroundSimple />
      )}

      {/* Subtle gradient overlay for text readability */}
      <div className="absolute inset-0 gradient-hero opacity-[0.05]" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />

      <div className="container mx-auto px-4 pt-24 pb-16 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <span className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              🌱 {t("hero.tagline")}
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6 text-gradient">
              {t("hero.title")}
            </h1>

            <p className="text-lg text-muted-foreground mb-8 max-w-lg">{t("hero.subtitle")}</p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link to="/signup">
                  {t("hero.ctaPrimary")} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="#features">{t("hero.ctaSecondary")}</a>
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{t("hero.trustNoCard")}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <span>{t("hero.trustCancel")}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>{t("hero.trustSecure")}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Side - 3D Equipment Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative"
          >
            {/* Desktop: Interactive 3D Carousel */}
            {!isMobile && (
              <HeroEquipmentCarousel
                reducedMotion={prefersReducedMotion}
                onSelect={(category) => {
                  // Could navigate to equipment page with filter
                  console.log("Equipment selected:", category);
                }}
              />
            )}

            {/* Mobile/Tablet: Single rotating equipment */}
            {isMobile && (
              <div className="hidden lg:block">
                <HeroSingleEquipment
                  category="tractor"
                  reducedMotion={prefersReducedMotion}
                  label={t("hero.stat2Label")}
                  subLabel={t("hero.stat2Sub")}
                />
              </div>
            )}

            {/* Stats Grid - Responsive */}
            <div className="mt-8 lg:mt-0 grid grid-cols-2 gap-4 lg:hidden">
              {[
                { icon: Users, label: t("hero.stat1Label"), sub: t("hero.stat1Sub"), color: "bg-primary/10 text-primary" },
                { icon: Tractor, label: t("hero.stat2Label"), sub: t("hero.stat2Sub"), color: "bg-accent/10 text-accent-foreground" },
                { icon: BarChart3, label: t("hero.stat3Label"), sub: t("hero.stat3Sub"), color: "bg-info/10 text-info" },
                { icon: Users, label: t("hero.stat4Label"), sub: t("hero.stat4Sub"), color: "bg-warning/10 text-warning" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="bg-card/80 backdrop-blur-sm rounded-xl p-5 border shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-2`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div className="text-xl font-bold text-foreground">{stat.label}</div>
                  <div className="text-xs text-muted-foreground">{stat.sub}</div>
                </motion.div>
              ))}
            </div>

            {/* Desktop Stats - shown below carousel on large screens */}
            <div className="hidden lg:grid lg:grid-cols-2 gap-4 mt-10">
              {[
                { icon: Users, label: t("hero.stat1Label"), sub: t("hero.stat1Sub"), color: "bg-primary/10 text-primary" },
                { icon: Tractor, label: t("hero.stat2Label"), sub: t("hero.stat2Sub"), color: "bg-accent/10 text-accent-foreground" },
                { icon: BarChart3, label: t("hero.stat3Label"), sub: t("hero.stat3Sub"), color: "bg-info/10 text-info" },
                { icon: Users, label: t("hero.stat4Label"), sub: t("hero.stat4Sub"), color: "bg-warning/10 text-warning" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="bg-card/80 backdrop-blur-sm rounded-xl p-5 border shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div className="text-xl font-bold text-foreground">{stat.label}</div>
                  <div className="text-xs text-muted-foreground">{stat.sub}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
      >
        <span className="text-xs uppercase tracking-wider">{t("hero.scrollDown")}</span>
        <motion.div
          className="w-6 h-10 border-2 border-current rounded-full flex justify-center pt-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div
            className="w-1.5 h-1.5 bg-current rounded-full"
            animate={{ y: [0, 6], opacity: [1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;