"use client";

import Image from "next/image";
import { userService } from "@/lib/services/user-service";
import { UserProfileResponse, UserProfileRequest } from "@/types/user";
import { useEffect, useState, useRef } from "react";
import {
  Camera,
  CheckCircle2,
  Heart,
  Home,
  Loader2,
  Mail,
  MapPin,
  Palette,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { notify } from "@/lib/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function ProfileSkeleton() {
  return (
    <main className="min-h-screen bg-[#09090b] py-8">
      <div className="mx-auto max-w-5xl space-y-6 px-4">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-64 w-full rounded-2xl md:col-span-2" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  const [userProfile, setProfile] = useState<UserProfileResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [bio, setBio] = useState("");
  const [addresses, setAddresses] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fetchProfileData = () => {
    userService
      .getUserProfile()
      .then((data) => {
        setProfile(data);
        setFullName(data.fullName ?? "");
        setPhoneNumber(data.phoneNumber ?? "");
        setBio(data.bio ?? "");
        setAddresses(data.addresses ?? []);
        setPreviewUrl(data.avatarUrl ?? null);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching profile:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    setSubmitLoading(true);
    try {
      const updatePayload: UserProfileRequest = {
        fullName,
        email: userProfile?.email ?? "",
        phoneNumber,
        addresses,
        bio,
      };

      await userService.updateUserProfile(updatePayload);

      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
      }

      fetchProfileData();
      setIsEditing(false);
      notify.success("Profile updated", {
        description: "Your MaithilHaat account details have been saved.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      notify.error("Profile update failed", {
        description: "Please review your details and try again.",
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleAddressChange = (index: number, value: string) => {
    const newAddresses = [...addresses];
    newAddresses[index] = value;
    setAddresses(newAddresses);
  };

  const addAddressField = () => setAddresses([...addresses, ""]);
  const removeAddressField = (index: number) =>
    setAddresses(addresses.filter((_, i) => i !== index));

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!userProfile) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#09090b] px-4">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-8 text-center">
          <h2 className="text-lg font-semibold text-white">Profile unavailable</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Please sign in again to inspect your collector profile.
          </p>
        </div>
      </main>
    );
  }

  const profileHighlights = [
    { label: "Saved Addresses", value: addresses.length, Icon: MapPin },
    {
      label: "Checkout Ready",
      value: fullName && phoneNumber ? "Ready" : "Incomplete",
      Icon: CheckCircle2,
    },
    { label: "Preference", value: "Maithil", Icon: Palette },
  ];

  const preferenceCards = [
    {
      Icon: Heart,
      title: "Collector Shortlist",
      copy: "Saved pieces shape your personalized Mithila discovery feed.",
    },
    {
      Icon: ShoppingBag,
      title: "1-Click Address Fill",
      copy: "Verified phone and delivery addresses pre-populate checkout.",
    },
    {
      Icon: Home,
      title: "Home Curation",
      copy: "Tailored recommendations across Madhubani art, kapra & decor.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#09090b] py-8 md:py-10">
      <div className="mx-auto max-w-5xl space-y-6 px-4">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageChange}
          accept="image/*"
          className="hidden"
        />

        {/* Hero Account Overview */}
        <section className="mh-surface-elevated relative overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Collector Identity
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                Account &amp; Addresses
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Manage recipient identity, phone verification &amp; saved shipping addresses.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {profileHighlights.map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-white/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5"
                >
                  <item.Icon className="h-4 w-4 text-indigo-400" />
                  <p className="mh-num mt-1.5 truncate font-mono text-sm font-semibold text-white sm:mt-2 sm:text-lg">
                    {item.value}
                  </p>
                  <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Identity Card */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60">
          <div className="h-24 w-full bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.35),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(245,158,11,0.2),transparent_55%)] border-b border-white/[0.06]" />

          <div className="-mt-12 flex flex-col items-center gap-5 px-6 pb-6 text-center sm:flex-row sm:items-end sm:text-left">
            <div
              onClick={() => isEditing && fileInputRef.current?.click()}
              className={`group relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-[#09090b] bg-zinc-800 shadow-xl ${
                isEditing ? "cursor-pointer ring-2 ring-indigo-500" : ""
              }`}
            >
              {previewUrl ? (
                <Image src={previewUrl} alt="avatar" fill className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-indigo-500/20 font-mono text-2xl font-bold uppercase text-indigo-300">
                  {fullName.charAt(0) || "M"}
                </div>
              )}
              {isEditing && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/70 opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-5 w-5 text-white" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              {isEditing ? (
                <div className="max-w-xs space-y-1 text-left">
                  <label
                    htmlFor="fullName"
                    className="font-mono text-[10px] uppercase tracking-wider text-zinc-400"
                  >
                    Full Name
                  </label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-semibold text-white">
                    {userProfile.fullName ?? "Unnamed Collector"}
                  </h2>
                  <p className="mt-0.5 break-all font-mono text-xs text-zinc-400">
                    {userProfile.email}
                  </p>
                </>
              )}
            </div>

            <div className="flex w-full gap-2 sm:w-auto">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      fetchProfileData();
                    }}
                    className="flex-1 sm:flex-initial"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={submitLoading}
                    className="flex-1 sm:flex-initial"
                  >
                    {submitLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {submitLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)} className="w-full sm:w-auto">
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Details Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-6 md:col-span-2">
            <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/55 p-6">
              <h3 className="mb-3 text-sm font-semibold text-white">Collector Bio</h3>
              {isEditing ? (
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-white/10 bg-zinc-950/80 p-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-indigo-500/70"
                  placeholder="Share your interest in Madhubani art or regional craft..."
                />
              ) : (
                <p className="text-sm leading-6 text-zinc-400">
                  {userProfile.bio || "No collector bio added yet."}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/55 p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">Saved Addresses</h3>
                {isEditing && (
                  <Button variant="outline" size="xs" onClick={addAddressField}>
                    <Plus className="h-3 w-3" /> Add Address
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {addresses.map((address, index) => (
                  <div key={index} className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <Input
                          value={address}
                          onChange={(e) => handleAddressChange(index, e.target.value)}
                          placeholder="Full street address, city, Bihar - pincode"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeAddressField(index)}
                          aria-label="Remove address"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <div className="flex w-full items-start gap-3 rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                        <p className="break-words text-sm text-zinc-300">{address}</p>
                      </div>
                    )}
                  </div>
                ))}
                {!isEditing && addresses.length === 0 && (
                  <p className="text-sm text-zinc-500">No addresses saved yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-zinc-900/55 p-6">
              <h3 className="border-b border-white/[0.06] pb-3 text-sm font-semibold text-white">
                Contact Information
              </h3>

              <div>
                <span className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <Phone className="h-3 w-3" /> Mobile Number
                </span>
                {isEditing ? (
                  <Input
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="10-digit mobile"
                  />
                ) : (
                  <span className="font-mono text-sm text-zinc-200">
                    {userProfile.phoneNumber || "Not Provided"}
                  </span>
                )}
              </div>

              <div>
                <span className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <Mail className="h-3 w-3" /> Email (Primary)
                </span>
                <span className="break-all font-mono text-xs text-zinc-400">
                  {userProfile.email}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h3 className="mt-3 text-sm font-semibold text-white">
                Verified Profile
              </h3>
              <p className="mt-1 text-xs leading-5 text-zinc-400">
                Keeping your mobile and pincode up to date ensures instant checkout pre-fill.
              </p>
            </div>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {preferenceCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-white/[0.08] bg-zinc-900/45 p-5"
            >
              <card.Icon className="h-4 w-4 text-indigo-400" />
              <h3 className="mt-3 text-sm font-semibold text-white">{card.title}</h3>
              <p className="mt-1 text-xs leading-5 text-zinc-400">{card.copy}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
