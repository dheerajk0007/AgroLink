"use client";

import { motion } from "framer-motion";
import { BarChart3, Search, ShieldCheck, UserCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const HowItWorksSection = () => {
  const { t } = useLanguage();

  const steps = [
    {
      step: 1,
      stepLabel: "01",
      title: t("landing.howItWorks.s1Title"),
      description: t("landing.howItWorks.s1Desc"),
      image: "/images/features/booking-field.jpg",
      icon: UserCheck,
      accent: "bg-emerald-600 text-white",
    },
    {
      step: 2,
      stepLabel: "02",
      title: t("landing.howItWorks.s2Title"),
      description: t("landing.howItWorks.s2Desc"),
      image: "/images/equipment/mini-harvester.jpg",
      icon: Search,
      accent: "bg-blue-600 text-white",
    },
    {
      step: 3,
      stepLabel: "03",
      title: t("landing.howItWorks.s3Title"),
      description: t("landing.howItWorks.s3Desc"),
      image: "/images/features/farm-workers.jpg",
      icon: BarChart3,
      accent: "bg-orange-600 text-white",
    },
    {
      step: 4,
      stepLabel: "04",
      title: t("landing.howItWorks.s4Title"),
      description: t("landing.howItWorks.s4Desc"),
      image: "/images/features/farm-analytics.jpg",
      icon: ShieldCheck,
      accent: "bg-violet-600 text-white",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-24 bg-gradient-to-b from-emerald-50/80 via-lime-50/50 to-background dark:from-emerald-950/20 dark:via-background dark:to-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-emerald-200/30 dark:bg-emerald-900/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[360px] h-[360px] bg-violet-200/25 dark:bg-violet-900/15 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12 sm:mb-14">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest"
          >
            {t("landing.howItWorks.tag")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="font-sora text-3xl md:text-4xl font-bold mt-3 mb-3 text-foreground"
          >
            {t("landing.howItWorks.title")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.14 }}
            className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base"
          >
            {t("landing.howItWorks.subtitle")}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, idx) => (
            <motion.article
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group h-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                <img
                  src={s.image}
                  alt={s.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-0.5 font-sora text-xs font-extrabold text-foreground shadow-sm backdrop-blur-sm">
                  {s.stepLabel}
                </span>
                <span
                  className={`absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl shadow-md ${s.accent}`}
                  aria-hidden="true"
                >
                  <s.icon className="h-4 w-4" />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5 text-center">
                <h3 className="font-sora font-semibold text-base text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;