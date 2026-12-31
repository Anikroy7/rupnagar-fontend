import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import AboutStep from "@/components/artist/onboarding/AboutStep";
import AvailabilityStep from "@/components/artist/onboarding/AvailabilityStep";
import LiveStep from "@/components/artist/onboarding/LiveStep";
import OnboardingShell, { box } from "@/components/artist/onboarding/OnboardingShell";
import PackagesStep from "@/components/artist/onboarding/PackagesStep";
import WorkStep from "@/components/artist/onboarding/WorkStep";
import {
  aboutFrom, availabilityFrom, emptyPackages, packagesError, packagesPayload, sameText, splitList, type WorkDraft,
} from "@/components/artist/onboarding/drafts";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { useMyAvailability, useMyProfile } from "@/hooks/useRooplipi";
import { shrinkImage } from "@/lib/images";
import { apiErrorMessage } from "@/lib/utils";
import { artistProfileService, MAX_BRANDS, type AvailabilitySettings, type MyProfile } from "@/services/artistProfileService";
import { catalogService } from "@/services/catalogService";
import { packageService } from "@/services/packageService";
import { SLOT_KEYS } from "@/services/types";
import { userService } from "@/services/userService";

const WELCOME = 0, ABOUT = 1, WORK = 2, PACKAGES = 3, AVAILABILITY = 4, LIVE = 5;
const UPLOAD_BATCH = 10;

const Wizard = ({ initial, initialAvailability }: { initial: MyProfile; initialAvailability: AvailabilitySettings }) => {
  const qc = useQueryClient();
  const { logout, refreshUserInfo } = useAuth();
  const [step, setStep] = useState(WELCOME);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(initial);
  const [settings, setSettings] = useState(initialAvailability);
  const [about, setAbout] = useState(() => aboutFrom(initial));
  const [work, setWork] = useState<WorkDraft>(() => ({ services: initial.categories.map((c) => c.name), photos: [] }));
  const [packages, setPackages] = useState(emptyPackages);
  const [availability, setAvailability] = useState(() => availabilityFrom(initial, initialAvailability));

  const go = (n: number) => { setError(""); setStep(n); window.scrollTo(0, 0); };

  /** Runs a step's save, then moves on. Errors keep the artist on the step with their input. */
  const run = async (next: number, save: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await save();
      go(next);
    } catch (e) {
      setError(apiErrorMessage(e, "Could not save. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const reloadProfile = async () => {
    const fresh = await artistProfileService.getMine();
    qc.setQueryData(["my-profile"], fresh);
    setProfile(fresh);
    return fresh;
  };

  const saveAbout = () => {
    if (about.name.trim().length < 2) return setError("Enter your name or studio name.");
    if (about.area.trim().length < 2) return setError("Enter your district and area.");
    run(WORK, async () => {
      if (about.photo) {
        const { profileImage } = await userService.uploadPhoto(await shrinkImage(about.photo.file));
        setAbout((a) => ({ ...a, photo: null, savedPhoto: profileImage }));
      }
      await userService.updateCurrentUser({ name: about.name.trim(), address: about.area.trim() });
      await artistProfileService.saveProfile({ headline: about.headline.trim(), experience: about.experience, bio: about.bio.trim() });
      await refreshUserInfo();
    });
  };

  const saveWork = () => {
    if (!work.services.length) return setError("Pick at least one service.");
    run(PACKAGES, async () => {
      // compare with the server, so a retry after a partial save does not add twice
      const { categories } = await reloadProfile();
      for (const c of categories) {
        if (!work.services.some((s) => sameText(s, c.name))) await catalogService.removeMyCategory(c._id);
      }
      for (const s of work.services) {
        if (!categories.some((c) => sameText(s, c.name))) await catalogService.addMyCategory(s);
      }
      for (let i = 0; i < work.photos.length; i += UPLOAD_BATCH) {
        const batch = work.photos.slice(i, i + UPLOAD_BATCH);
        const portfolio = await artistProfileService.uploadPortfolio(batch.map((p) => p.file));
        setProfile((p) => ({ ...p, portfolio }));
        setWork((w) => ({ ...w, photos: w.photos.filter((p) => !batch.includes(p)) }));
      }
      await reloadProfile();
    });
  };

  const deletePhoto = async (publicId: string) => {
    setBusy(true);
    try {
      const portfolio = await artistProfileService.deletePortfolioImage(publicId);
      setProfile((p) => ({ ...p, portfolio }));
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not delete image"));
    } finally {
      setBusy(false);
    }
  };

  const savePackages = () => {
    const problem = packagesError(packages);
    if (problem) return setError(problem);
    // Sent on publish: an artist with a service and a package is listed publicly right away.
    go(AVAILABILITY);
  };

  const publish = () => {
    const brands = splitList(availability.brands);
    const travelFee = Number(availability.fee || 0);
    if (!availability.slots.length) return setError("Pick at least one time slot.");
    if (!availability.places.length) return setError("Choose where you work.");
    if (travelFee > 100000) return setError("Travel fee can be up to ৳1,00,000.");
    if (brands.length > MAX_BRANDS) return setError(`You can add up to ${MAX_BRANDS} brands.`);
    if (brands.some((b) => b.length > 40)) return setError("Keep each brand under 40 characters, separated by commas.");
    run(LIVE, async () => {
      await artistProfileService.saveProfile({ worksAt: availability.places, travelFee, brands });
      setSettings(await artistProfileService.saveAvailability({ offSlots: SLOT_KEYS.filter((k) => !availability.slots.includes(k)) }));
      // last, because this is what makes the profile public
      await packageService.savePackages(initial.user._id, packagesPayload(packages));
      // the dashboard reads this cache to decide whether setup is finished
      await reloadProfile();
      qc.invalidateQueries({ queryKey: ["availability"] });
      qc.invalidateQueries({ queryKey: ["artists"] });
    });
  };

  const shell = {
    error, busy,
    headerAction: <button type="button" onClick={logout} className="text-sm font-medium text-muted-foreground hover:text-primary">Log out</button>,
  };

  switch (step) {
    case WELCOME:
      return (
        <OnboardingShell {...shell} title="Welcome to Rupnagor" subtitle="Your account is ready. Set up your profile so clients can find you." nextLabel="Set up my profile" onNext={() => go(ABOUT)}>
          <div className={box}>
            <ol className="list-inside list-decimal space-y-4 font-medium text-foreground">
              <li>About you</li><li>Your work</li><li>Packages</li><li>Availability</li>
            </ol>
            <p className="mt-4 text-muted-foreground">Takes about 10 minutes.</p>
          </div>
        </OnboardingShell>
      );
    case ABOUT:
      return (
        <OnboardingShell {...shell} step={1} title="About you" subtitle="This is the first thing clients see." onNext={saveAbout}>
          <AboutStep value={about} onChange={setAbout} />
        </OnboardingShell>
      );
    case WORK:
      return (
        <OnboardingShell {...shell} step={2} title="Your work" subtitle="Real photos build the most trust." onNext={saveWork} onBack={() => go(ABOUT)}>
          <WorkStep value={work} onChange={setWork} saved={profile.portfolio} onDeleteSaved={deletePhoto} busy={busy} />
        </OnboardingShell>
      );
    case PACKAGES:
      return (
        <OnboardingShell {...shell} step={3} title="Packages" subtitle="Clear prices mean fewer questions. Leave unused ones empty." onNext={savePackages} onBack={() => go(WORK)}>
          <PackagesStep value={packages} onChange={setPackages} />
        </OnboardingShell>
      );
    case AVAILABILITY:
      return (
        <OnboardingShell {...shell} step={4} title="Availability and service details" subtitle="Clients use this to decide when and where to book you." nextLabel="Publish Your Profile" onNext={publish} onBack={() => go(PACKAGES)}>
          <AvailabilityStep value={availability} onChange={setAvailability} times={settings.slots} />
        </OnboardingShell>
      );
    default:
      return <OnboardingShell {...shell}><LiveStep profile={profile} availability={settings} /></OnboardingShell>;
  }
};

/** Loads fresh data once. Later refetches must not restart the wizard or skip the "live" screen. */
const ArtistProfileSetup = () => {
  const profile = useMyProfile();
  const availability = useMyAvailability();
  const [initial, setInitial] = useState<{ profile: MyProfile; availability: AvailabilitySettings } | null>(null);

  useEffect(() => {
    if (!initial && profile.isFetchedAfterMount && profile.data && availability.data) {
      setInitial({ profile: profile.data, availability: availability.data });
    }
  }, [initial, profile.isFetchedAfterMount, profile.data, availability.data]);

  if (!initial) {
    const failed = profile.isError || availability.isError;
    return (
      <OnboardingShell nextLabel="Try again" onNext={failed ? () => { profile.refetch(); availability.refetch(); } : undefined}>
        <p className="text-muted-foreground">{failed ? "Could not load your profile." : "Loading your profile..."}</p>
      </OnboardingShell>
    );
  }
  if (initial.profile.isSetupComplete) return <Navigate to="/artist-dashboard" replace />;
  return <Wizard initial={initial.profile} initialAvailability={initial.availability} />;
};

export default ArtistProfileSetup;
