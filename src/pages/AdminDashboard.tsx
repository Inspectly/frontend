import React from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFileInvoiceDollar,
  faLayerGroup,
  faListCheck,
  faShop,
  faStar,
} from "@fortawesome/free-solid-svg-icons";

const clientLinks = [
  {
    to: "/listings",
    label: "Properties",
    description: "Browse all listings and reports",
    icon: faListCheck,
  },
  {
    to: "/offers",
    label: "Offers",
    description: "Review offers across client issues",
    icon: faFileInvoiceDollar,
  },
];

const vendorLinks = [
  {
    to: "/marketplace",
    label: "Find Jobs",
    description: "Browse the marketplace like a vendor",
    icon: faShop,
  },
  {
    to: "/vendor/jobs",
    label: "My Projects",
    description: "Vendor jobs and project status",
    icon: faLayerGroup,
  },
  {
    to: "/vendor/earnings",
    label: "Earnings",
    description: "Vendor earnings overview",
    icon: faFileInvoiceDollar,
  },
  {
    to: "/vendor/reviews",
    label: "Reviews",
    description: "Vendor review surfaces",
    icon: faStar,
  },
];

const LinkCard = ({
  to,
  label,
  description,
  icon,
}: {
  to: string;
  label: string;
  description: string;
  icon: typeof faShop;
}) => (
  <Link
    to={to}
    className="flex items-start gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:bg-muted/50 hover:border-gold/40"
  >
    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-light text-gold">
      <FontAwesomeIcon icon={icon} className="w-4" />
    </span>
    <span>
      <span className="block text-sm font-semibold text-foreground">{label}</span>
      <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
    </span>
  </Link>
);

const AdminDashboard: React.FC = () => {
  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
          Admin
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Open the same client and vendor product areas homeowners and pros use.
        </p>
      </div>

      <section className="mb-8">
        <h2 className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/60 mb-3">
          Client
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {clientLinks.map((link) => (
            <LinkCard key={link.to} {...link} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/60 mb-3">
          Vendor
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {vendorLinks.map((link) => (
            <LinkCard key={link.to} {...link} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
