"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Users, Tractor, BarChart3, ShieldCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const SHOWCASE_EQUIPMENT = [
  {
    id: "tractor",
    title: "Heavy Duty Tractors",
    subtitle: "50+ HP · Verified local owners",
    image: "/images/equipment/tractor.jpg",
    rate: "₹900/hr",
  },
  {
    id: "harvester",
    title: "Mini & Combine Harvesters",
    subtitle: "Fast multi-crop harvesting",
    image: "/images/equipment/harvester.jpg",
    rate: "₹2,400/hr",
  },
  {
    id: "rotavator",
    title: "Tractor Rotavators",
    subtitle: "Precision soil preparation",
    image: "/images/equipment/rotavator.jpg",
    rate: "₹650/hr",
  },
  {
    id: "sprayer",
    title: "Boom Sprayers",
    subtitle: "Uniform crop protection",
    image: "/images/equipment/boom-sprayer.jpg",
    rate: "₹550/hr",
  },
  {
    id: "transplanter",
    title: "Paddy Transplanters",
    subtitle: "High-efficiency planting",
    image: "/images/equipment/paddy-transplanter.jpg",
    rate: "₹1,400/day",
  },
];

const HeroSection = () => {
  const { t } = useLanguage();
  const [activeSlide, setActiveSlide] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const onChange = () => setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_EQUIPMENT.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion]);

  const current = SHOWCASE_EQUIPMENT[activeSlide];

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Real Agricultural Photography Backdrop */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/images/hero/farm-hero.jpg"
          alt="Modern green farmland with tractor working at sunrise"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/88 to-background/65 dark:from-background/95 dark:via-background/90 dark:to-background/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 pt-24 pb-16 relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left Content */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold mb-6">
              🌱 {t("hero.tagline")}
            </span>
            <h1 className="font-sora text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight mb-6 text-gradient">
              {t("hero.title")}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-xl">{t("hero.subtitle")}</p>
            <div className="flex flex-wrap gap-3.5">
              <Button size="lg" className="rounded-xl shadow-md hover:shadow-lg transition-all" asChild>
                <Link to="/signup">
                  {t("hero.ctaPrimary")} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="rounded-xl bg-card/80 backdrop-blur-sm" asChild>
                <a href="#features">{t("hero.ctaSecondary")}</a>
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="mt-10 flex flex-wrap items-center gap-5 sm:gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>{t("hero.trustNoCard")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Tractor className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>{t("hero.trustCancel")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>{t("hero.trustSecure")}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Real Equipment Photo Showcase & Responsive Stats */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col gap-4"
          >
            {/* Interactive Real Equipment Photo Card */}
            <div className="relative rounded-2xl border border-border/80 bg-card/90 backdrop-blur-md shadow-xl overflow-hidden">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current.id}
                    src={current.image}
                    alt={current.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                {/* Top Badge & Nav Controls */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                    {current.rate}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Previous equipment"
                      onClick={() => setActiveSlide((prev) => (prev - 1 + SHOWCASE_EQUIPMENT.length) % SHOWCASE_EQUIPMENT.length)}
                      className="rounded-full bg-black/45 p-1.5 text-white hover:bg-black/65 transition-colors backdrop-blur-sm"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next equipment"
                      onClick={() => setActiveSlide((prev) => (prev + 1) % SHOWCASE_EQUIPMENT.length)}
                      className="rounded-full bg-black/45 p-1.5 text-white hover:bg-black/65 transition-colors backdrop-blur-sm"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Bottom Caption & Thumbnails */}
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-sora text-base sm:text-lg font-bold text-white leading-tight">{current.title}</p>
                    <p className="text-xs text-white/80 mt-0.5">{current.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {SHOWCASE_EQUIPMENT.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.title}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeSlide ? "w-6 bg-emerald-400" : "w-2 bg-white/50 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Responsive Stats Grid (Mobile, Tablet, Desktop) */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {[
                { icon: Users, label: t("hero.stat1Label"), sub: t("hero.stat1Sub"), color: "bg-primary/10 text-primary" },
                { icon: Tractor, label: t("hero.stat2Label"), sub: t("hero.stat2Sub"), color: "bg-accent/15 text-accent-foreground" },
                { icon: BarChart3, label: t("hero.stat3Label"), sub: t("hero.stat3Sub"), color: "bg-info/10 text-info" },
                { icon: Users, label: t("hero.stat4Label"), sub: t("hero.stat4Sub"), color: "bg-warning/10 text-warning" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.08, duration: 0.45 }}
                  className="bg-card/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-border/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all group"
                >
                  <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div className="font-sora text-lg sm:text-xl font-bold text-foreground">{stat.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.sub}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.5 }}
      >
        <span className="text-xs uppercase tracking-wider">{t("hero.scrollDown")}</span>
        <motion.div
          className="w-6 h-9 border-2 border-current rounded-full flex justify-center pt-1.5"
          animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div
            className="w-1.5 h-1.5 bg-current rounded-full"
            animate={prefersReducedMotion ? undefined : { y: [0, 5], opacity: [1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;