"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Step3DIllustration, Step3DGrid } from "@/components/3d";

const steps = [
  {
    step: 1,
    stepLabel: "01",
    title: "Sign Up & Choose Your Role",
    description: "Register as a Farmer, Farm Worker, or Equipment Owner. Get verified and start exploring.",
    color: "#16A34A", // Emerald
  },
  {
    step: 2,
    stepLabel: "02",
    title: "Browse & Book",
    description: "Farmers browse equipment, hire workers, order fertilizers. Workers list skills. Owners list machinery.",
    color: "#2563EB", // Blue
  },
  {
    step: 3,
    stepLabel: "03",
    title: "Track & Manage",
    description: "Orders, hires, rentals in your dashboard. Track status, extend rentals, download CSV, leave reviews.",
    color: "#F97316", // Orange
  },
  {
    step: 4,
    stepLabel: "04",
    title: "Admin Oversight",
    description: "Admins see all bookings, users, transactions in real-time. Approve listings, resolve disputes, export analytics.",
    color: "#7C3AED", // Violet
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-emerald-50 via-lime-50 to-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-100 rounded-full blur-3xl pointer-events-none opacity-50" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-100 rounded-full blur-3xl pointer-events-none opacity-50" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-14">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-emerald-700 text-sm font-semibold uppercase tracking-wider"
          >
            How It Works
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold mt-3 text-foreground"
          >
            From Signup to Harvest in 4 Steps
          </motion.h2>
        </div>

        <Step3DGrid
          steps={steps}
          className="relative"
        />

        {/* Connecting arrows between steps - desktop only */}
        <div className="hidden lg:flex lg:justify-between lg:items-center px-4 mt-8 pointer-events-none">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scaleX: 0 }}
              whileInView={{ opacity: 1, scaleX: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: 0.5 + i * 0.2, duration: 0.5 }}
              className="w-16 h-0.5 bg-gradient-to-r from-emerald-400 to-violet-400 relative overflow-hidden"
            >
              <motion.div
                className="absolute right-0 top-0 w-4 h-full bg-white/80"
                animate={{ x: [-20, 20] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;