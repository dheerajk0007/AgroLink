import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();

  const columns = [
    {
      title: t("footer.product"),
      links: [
        { label: t("footer.features"), href: "#features" },
        { label: t("footer.pricing"), href: "#pricing" },
        { label: t("footer.api"), href: "#how-it-works" },
      ],
    },
    {
      title: t("footer.company"),
      links: [
        { label: t("footer.about"), to: "/signup" },
        { label: t("footer.blog"), href: "#features" },
        { label: t("footer.careers"), to: "/login" },
      ],
    },
    {
      title: t("footer.support"),
      links: [
        { label: t("footer.helpCenter"), to: "/login" },
        { label: t("footer.contact"), to: "/signup" },
        { label: t("footer.privacy"), href: "#pricing" },
      ],
    },
  ];

  return (
    <footer className="bg-foreground text-primary-foreground py-14 sm:py-16">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 font-sora font-bold text-xl mb-4">
              <Leaf className="h-6 w-6 text-emerald-400" />
              AgroLink
            </Link>
            <p className="text-primary-foreground/65 text-sm leading-relaxed">{t("footer.tagline")}</p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-sora font-semibold mb-4 text-sm uppercase tracking-wider text-primary-foreground/90">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link to={link.to} className="text-primary-foreground/65 hover:text-primary-foreground text-sm transition-colors">
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className="text-primary-foreground/65 hover:text-primary-foreground text-sm transition-colors">
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-primary-foreground/10 mt-12 pt-8 text-center text-primary-foreground/45 text-sm">
          {t("footer.copyright")}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
