import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Phone,
  User,
  Cake,
  Loader2,
  ShieldCheck,
  Pencil,
  Car,
  CreditCard,
  Copy,
  Check,
  ChevronRight,
  Sparkles,
  Music,
  Cigarette,
  PawPrint,
  Wind,
  Trash2,
} from "lucide-react";

import api from "@/services/Api";
import { getImageUrl } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [licence, setLicence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [profileRes, vehicleRes, licenceRes] = await Promise.allSettled([
          api.get("/profile"),
          api.get("/vehicle/my-vehicles"),
          api.get("/licence/my-licence"),
        ]);

        if (!isMounted) return;

        if (profileRes.status === "fulfilled") {
          setUser(profileRes.value.data.user);
        }
        if (vehicleRes.status === "fulfilled") {
          setVehicles(vehicleRes.value.data.vehicles || []);
        }
        if (licenceRes.status === "fulfilled") {
          setLicence(licenceRes.value.data.licence || null);
        }
      } catch (error) {
        console.error("Profile load error:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCopy = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      await api.delete("/profile/delete");
      localStorage.removeItem("token");
      navigate("/login");
    } catch (error) {
      console.error("Delete Account Error:", error);
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-slate-50/60">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-blue-100 bg-white p-8 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-600">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
  const profileImageUrl = getImageUrl(user?.profileImage);
  const memberSinceFormatted = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
    : "—";

  const dobFormatted = user?.dob
    ? new Date(user.dob).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    : "Not provided";

  const calculateAge = (dobString) => {
    if (!dobString) return null;
    const birthDate = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age > 0 ? `${age} years old` : null;
  };

  const userAge = calculateAge(user?.dob);
  const isLicenceApproved = licence?.verificationStatus === "Approved";

  return (
    <div className="min-h-screen bg-slate-50/60 pb-24 pt-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50">
          <div className="relative h-44 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500">
            <div
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
          </div>

          <div className="relative px-6 pb-8 pt-0 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between -mt-16 sm:-mt-20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="relative">
                  <Avatar className="h-28 w-28 rounded-3xl border-4 border-white bg-white shadow-md sm:h-32 sm:w-32">
                    <AvatarImage
                      src={profileImageUrl}
                      alt={fullName}
                      className="object-cover"
                    />
                    <AvatarFallback className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-3xl font-extrabold text-white">
                      {fullName ? fullName.charAt(0).toUpperCase() : "U"}
                    </AvatarFallback>
                  </Avatar>

                  {user?.isVerified && (
                    <div
                      className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white ring-4 ring-white shadow-sm"
                      title="Verified Identity"
                    >
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                  )}
                </div>

                <div className="space-y-1 sm:pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      {fullName || "Community Member"}
                    </h1>
                    {user?.isVerified ? (
                      <Badge
                        variant="outline"
                        className="gap-1 rounded-full border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Verified Member
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="gap-1 rounded-full border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Verification Pending
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs font-medium text-slate-500">
                    Member since {memberSinceFormatted} · {user?.gender || "Traveler"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  onClick={() =>
                    navigate(
                      user?.profileCompleted
                        ? "/edit-profile"
                        : "/complete-profile",
                    )
                  }
                  className="h-11 gap-2 rounded-xl bg-blue-600 px-6 font-semibold text-white shadow-sm shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-md active:scale-[0.98]"
                >
                  <Pencil className="h-4 w-4" />
                  <span>
                    {user?.profileCompleted ? "Edit Profile" : "Complete Profile"}
                  </span>
                </Button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-4">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-blue-50/40">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shadow-2xs">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900">Email Address</p>
                  <p className="truncate text-[11px] text-emerald-600 font-medium">
                    Verified
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-blue-50/40">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 shadow-2xs">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900">Phone Number</p>
                  <p className="truncate text-[11px] text-blue-600 font-medium">
                    {user?.phoneNumber ? "Linked" : "Not Linked"}
                  </p>
                </div>
              </div>

              <div
                onClick={() => navigate("/my-licence")}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-blue-200 hover:bg-blue-50/60"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-2xs ${isLicenceApproved
                      ? "bg-emerald-100 text-emerald-700"
                      : licence
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                >
                  <CreditCard className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900">Driving Licence</p>
                  <p
                    className={`truncate text-[11px] font-medium ${isLicenceApproved
                        ? "text-emerald-600"
                        : licence
                          ? "text-amber-600"
                          : "text-slate-400"
                      }`}
                  >
                    {isLicenceApproved
                      ? "Verified Driver"
                      : licence
                        ? "Review Pending"
                        : "Not Added"}
                  </p>
                </div>
              </div>

              <div
                onClick={() => navigate("/my-vehicles")}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-blue-200 hover:bg-blue-50/60"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 shadow-2xs">
                  <Car className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900">My Garage</p>
                  <p className="truncate text-[11px] text-indigo-600 font-medium">
                    {vehicles.length} {vehicles.length === 1 ? "Car" : "Cars"} registered
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Personal Information
                    </h2>
                    <p className="text-xs text-slate-500">
                      Your identity and contact credentials.
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate("/edit-profile")}
                  className="h-8 gap-1 rounded-lg px-2.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 p-4 transition-colors hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Legal Name
                      </span>
                      <p className="text-sm font-bold text-slate-900">
                        {fullName || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 p-4 transition-colors hover:bg-slate-50">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Email Address
                      </span>
                      <p className="truncate text-sm font-bold text-slate-900">
                        {user?.email || "—"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(user?.email, "email")}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs hover:text-blue-600 transition-colors"
                    title="Copy Email"
                  >
                    {copiedField === "email" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 p-4 transition-colors hover:bg-slate-50">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Phone Number
                      </span>
                      <p className="truncate text-sm font-bold text-slate-900 font-mono">
                        {user?.phoneNumber || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {user?.phoneNumber && (
                    <button
                      type="button"
                      onClick={() => handleCopy(user?.phoneNumber, "phone")}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs hover:text-blue-600 transition-colors"
                      title="Copy Phone"
                    >
                      {copiedField === "phone" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50/70 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Gender
                      </span>
                      <p className="text-sm font-bold text-slate-900">
                        {user?.gender || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50/70 p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-2xs">
                      <Cake className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Date of Birth
                      </span>
                      <p className="text-sm font-bold text-slate-900">
                        {dobFormatted}
                        {userAge && (
                          <span className="ml-1 text-xs font-normal text-slate-400">
                            ({userAge})
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-red-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-red-900">
                    Account Security & Deletion
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-md leading-relaxed">
                    Permanently remove your profile, published rides, and booking
                    history from our servers. This action is irreversible.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDeleteDialog(true)}
                  className="h-10 gap-1.5 rounded-xl border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Account</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div
              onClick={() => navigate("/my-vehicles")}
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-blue-300 hover:shadow-lg active:scale-[0.99]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-105 transition-transform">
                    <Car className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      My Garage
                    </h3>
                    <p className="text-xs text-slate-500">
                      {vehicles.length > 0
                        ? `${vehicles.length} vehicle(s) registered`
                        : "No vehicles added yet"}
                    </p>
                  </div>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>

              {vehicles.length > 0 && (
                <div className="mt-4 rounded-2xl bg-slate-50/80 p-3.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    Primary: {vehicles[0].brand} {vehicles[0].model}
                  </span>
                  <Badge
                    variant="outline"
                    className="border-emerald-200 bg-emerald-50 text-[10px] font-bold text-emerald-700"
                  >
                    {vehicles[0].verificationStatus || "Approved"}
                  </Badge>
                </div>
              )}
            </div>

            <div
              onClick={() => navigate("/my-licence")}
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-blue-300 hover:shadow-lg active:scale-[0.99]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 group-hover:scale-105 transition-transform">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      Driving Licence
                    </h3>
                    <p className="text-xs text-slate-500">
                      {licence
                        ? `DL: ${licence.licenceNumber}`
                        : "Authorise to publish rides"}
                    </p>
                  </div>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>

              {licence && (
                <div className="mt-4 rounded-2xl bg-slate-50/80 p-3.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {licence.categories?.length || 1} Vehicle Category(s)
                  </span>
                  <Badge
                    variant="outline"
                    className="border-emerald-200 bg-emerald-50 text-[10px] font-bold text-emerald-700"
                  >
                    {licence.verificationStatus || "Active"}
                  </Badge>
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Travel Preferences
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Default ride atmosphere guidelines.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 font-medium text-slate-700">
                  <Music className="h-4 w-4 text-blue-600" />
                  <span>Music Allowed</span>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 font-medium text-slate-700">
                  <Cigarette className="h-4 w-4 text-rose-500" />
                  <span>No Smoking</span>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 font-medium text-slate-700">
                  <PawPrint className="h-4 w-4 text-amber-600" />
                  <span>Pets Friendly</span>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 font-medium text-slate-700">
                  <Wind className="h-4 w-4 text-cyan-600" />
                  <span>A/C Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      >
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-slate-900">
              Permanently Delete Account?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-500">
              This action cannot be undone. All your profile information,
              vehicles, active ride publications, and booking history will be
              permanently wiped.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 gap-2">
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-xl border-slate-200"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="rounded-xl bg-red-600 font-semibold text-white hover:bg-red-700"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Deleting...
                </>
              ) : (
                "Yes, Delete My Account"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default Profile;
