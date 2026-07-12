import React from "react";
import { Link } from "react-router-dom";
import VendorProfileSettings from "../components/VendorProfileSettings";
import ClientProfileSettings from "../components/ClientProfileSettings";
import RealtorProfileSettings from "../components/RealtorProfileSettings";

interface SettingsPageProps {
  userType: string | null;
}

const AdminSettings: React.FC = () => (
  <div className="rounded-xl border border-border bg-background p-6">
    <h2 className="text-lg font-semibold text-foreground">Admin account</h2>
    <p className="mt-2 text-sm text-muted-foreground">
      You can browse client and vendor product areas from the sidebar or dashboard.
      Profile settings for homeowners and vendors are managed on those account types.
    </p>
    <div className="mt-4 flex flex-wrap gap-3">
      <Link
        to="/dashboard"
        className="text-sm font-medium text-gold hover:underline"
      >
        Admin home
      </Link>
      <Link
        to="/listings"
        className="text-sm font-medium text-gold hover:underline"
      >
        Properties
      </Link>
      <Link
        to="/marketplace"
        className="text-sm font-medium text-gold hover:underline"
      >
        Marketplace
      </Link>
    </div>
  </div>
);

const SettingsPage: React.FC<SettingsPageProps> = ({ userType }) => {
  const renderProfile = () => {
    if (userType === "vendor") return <VendorProfileSettings />;
    if (userType === "client") return <ClientProfileSettings />;
    if (userType === "realtor") return <RealtorProfileSettings />;
    if (userType === "admin") return <AdminSettings />;
    return <p>Unknown user type</p>;
  };

  return (
    <div className="flex-1 bg-neutral-50 min-h-full">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {renderProfile()}
      </div>
    </div>
  );
};

export default SettingsPage;
