import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";

const PricingSection = () => {
  const { t } = useLanguage();
  const perMonth = t("landing.pricing.perMonth");

  const plans = [
    {
      name: t("landing.pricing.freeName"),
      price: t("landing.pricing.freePrice"),
      period: perMonth,
      description: t("landing.pricing.freeDesc"),
      features: [
        t("landing.pricing.freeF1"),
        t("landing.pricing.freeF2"),
        t("landing.pricing.freeF3"),
        t("landing.pricing.freeF4"),
        t("landing.pricing.freeF5"),
      ],
      cta: t("landing.pricing.freeCta"),
      highlight: false,
    },
    {
      name: t("landing.pricing.proName"),
      price: t("landing.pricing.proPrice"),
      period: perMonth,
      description: t("landing.pricing.proDesc"),
      features: [
        t("landing.pricing.proF1"),
        t("landing.pricing.proF2"),
        t("landing.pricing.proF3"),
        t("landing.pricing.proF4"),
        t("landing.pricing.proF5"),
        t("landing.pricing.proF6"),
      ],
      cta: t("landing.pricing.proCta"),
      highlight: true,
      badge: t("landing.pricing.popularBadge"),
    },
    {
      name: t("landing.pricing.ownerName"),
      price: t("landing.pricing.ownerPrice"),
      period: perMonth,
      description: t("landing.pricing.ownerDesc"),
      features: [
        t("landing.pricing.ownerF1"),
        t("landing.pricing.ownerF2"),
        t("landing.pricing.ownerF3"),
        t("landing.pricing.ownerF4"),
        t("landing.pricing.ownerF5"),
      ],
      cta: t("landing.pricing.ownerCta"),
      highlight: false,
    },
    {
      name: t("landing.pricing.entName"),
      price: t("landing.pricing.entPrice"),
      period: "",
      description: t("landing.pricing.entDesc"),
      features: [
        t("landing.pricing.entF1"),
        t("landing.pricing.entF2"),
        t("landing.pricing.entF3"),
        t("landing.pricing.entF4"),
        t("landing.pricing.entF5"),
        t("landing.pricing.entF6"),
      ],
      cta: t("landing.pricing.entCta"),
      highlight: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 sm:py-24 bg-gradient-to-b from-background to-emerald-50/70 dark:to-emerald-950/15">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-14">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary text-xs sm:text-sm font-semibold uppercase tracking-widest"
          >
            {t("landing.pricing.tag")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="font-sora text-3xl md:text-4xl font-bold mt-3 mb-3 text-foreground"
          >
            {t("landing.pricing.title")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.14 }}
            className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base"
          >
            {t("landing.pricing.subtitle")}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: index * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <Card
                className={`h-full rounded-2xl transition-all duration-300 hover:-translate-y-1 ${
                  plan.highlight
                    ? "border-primary shadow-lg ring-1 ring-primary/20"
                    : "border-border shadow-sm hover:shadow-md hover:border-primary/30"
                }`}
              >
                <CardContent className="p-6 h-full flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sora font-semibold text-lg text-foreground">{plan.name}</h3>
                    {plan.badge && <Badge className="shrink-0">{plan.badge}</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>

                  <div className="mt-5 flex items-baseline">
                    <span className="font-sora text-3xl font-extrabold text-foreground">{plan.price}</span>
                    {plan.period && <span className="text-sm text-muted-foreground ml-1">{plan.period}</span>}
                  </div>

                  <div className="space-y-2.5 mt-5 flex-1">
                    {plan.features.map((feature) => (
                      <p key={feature} className="text-sm text-muted-foreground flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </p>
                    ))}
                  </div>

                  <Button asChild className="mt-6 w-full rounded-xl" variant={plan.highlight ? "default" : "outline"}>
                    <Link to="/signup">{plan.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
