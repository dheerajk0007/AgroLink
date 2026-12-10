"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tractor, Users, Calendar, CreditCard, MessageCircle, Cloud, Star, Bell } from "lucide-react";
import { Feature3DCard, Feature3DGrid } from "@/components/3d";

const features = [
  {
    type: "equipment" as const,
    key: "f1",
    icon: Tractor,
    color: "#16A34A",
  },
  {
    type: "workers" as const,
    key: "f2",
    icon: Users,
    color: "#2563EB",
  },
  {
    type: "booking" as const,
    key: "f3",
    icon: Calendar,
    color: "#F97316",
  },
  {
    type: "payments" as const,
    key: "f4",
    icon: CreditCard,
    color: "#7C3AED",
  },
  {
    type: "weather" as const,
    key: "f5",
    icon: Cloud,
    color: "#0EA5E9",
  },
  {
    type: "ai" as const,
    key: "f6",
    icon: MessageCircle,
    color: "#EC4899",
  },
  {
    type: "reviews" as const,
    key: "f7",
    icon: Star,
    color: "#EAB308",
  },
  {
    type: "analytics" as const,
    key: "f8",
    icon: Bell,
    color: "#16A34A",
  },
];

const FeaturesSection = () => {
  const { t } = useLanguage();

  return (
    <section id="features" className="py-24 bg-secondary/30 relative overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-semibold text-sm uppercase tracking-wider"
          >
            {t("app.landing.featuresTag")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold mt-3 mb-4 text-foreground"
          >
            {t("app.landing.featuresTitle")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            {t("app.landing.featuresSubtitle")}
          </motion.p>
        </div>

        <Feature3DGrid
          features={features.map((f) => ({
            type: f.type,
            title: t(`app.landing.${f.key}.title`),
            description: t(`app.landing.${f.key}.desc`),
            color: f.color,
            Icon: f.icon,
          }))}
        />
      </div>
    </section>
  );
};

export default FeaturesSection;