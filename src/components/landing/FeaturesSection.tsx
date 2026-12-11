"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tractor, Users, Calendar, CreditCard, MessageCircle, Cloud, Star, Bell } from "lucide-react";

const features = [
  {
    key: "f1",
    icon: Tractor,
    image: "/images/equipment/tractor.jpg",
    badgeClass: "bg-emerald-600 text-white",
  },
  {
    key: "f2",
    icon: Users,
    image: "/images/features/farm-workers.jpg",
    badgeClass: "bg-blue-600 text-white",
  },
  {
    key: "f3",
    icon: Calendar,
    image: "/images/features/booking-field.jpg",
    badgeClass: "bg-orange-600 text-white",
  },
  {
    key: "f4",
    icon: CreditCard,
    image: "/images/features/digital-payment.jpg",
    badgeClass: "bg-violet-600 text-white",
  },
  {
    key: "f5",
    icon: MessageCircle,
    image: "/images/features/agri-ai.jpg",
    badgeClass: "bg-pink-600 text-white",
  },
  {
    key: "f6",
    icon: Cloud,
    image: "/images/features/farm-weather.jpg",
    badgeClass: "bg-sky-600 text-white",
  },
  {
    key: "f7",
    icon: Star,
    image: "/images/features/harvest-quality.jpg",
    badgeClass: "bg-amber-600 text-white",
  },
  {
    key: "f8",
    icon: Bell,
    image: "/images/features/farm-analytics.jpg",
    badgeClass: "bg-emerald-700 text-white",
  },
];

const FeaturesSection = () => {
  const { t } = useLanguage();

  return (
    <section id="features" className="py-20 sm:py-24 bg-secondary/30 relative overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12 sm:mb-14">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-semibold text-xs sm:text-sm uppercase tracking-widest"
          >
            {t("app.landing.featuresTag")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="font-sora text-3xl md:text-4xl font-bold mt-3 mb-3 text-foreground"
          >
            {t("app.landing.featuresTitle")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.14 }}
            className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base"
          >
            {t("app.landing.featuresSubtitle")}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => {
            const title = t(`app.landing.${f.key}.title`);
            const desc = t(`app.landing.${f.key}.desc`);
            return (
              <motion.article
                key={f.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(i * 0.06, 0.35), ease: [0.22, 1, 0.36, 1] }}
                className="group h-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/35 flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  <img
                    src={f.image}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span
                    className={`absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-xl shadow-md ${f.badgeClass}`}
                    aria-hidden="true"
                  >
                    <f.icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-sora font-semibold text-base text-foreground mb-2 group-hover:text-primary transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;