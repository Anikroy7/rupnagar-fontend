import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { formatBDT, formatTimeRange } from "@/lib/utils";
import { WORK_PLACE_LABEL, type AvailabilitySettings, type MyProfile } from "@/services/artistProfileService";
import { SLOT_KEYS, SLOT_LABEL } from "@/services/types";
import { box, plainBtn, primaryBtn } from "./OnboardingShell";

const LiveStep = ({ profile, availability }: { profile: MyProfile; availability: AvailabilitySettings }) => {
  const { user, headline, categories, packages, worksAt } = profile;
  const facts = [
    { k: "Services", v: categories.map((c) => c.name).join(", ") },
    { k: "Packages", v: `${packages.length} from ${formatBDT(Math.min(...packages.map((p) => p.price)))}` },
    {
      k: "Available",
      v: SLOT_KEYS.filter((s) => !availability.offSlots.includes(s))
        .map((s) => `${SLOT_LABEL[s]} (${formatTimeRange(availability.slots[s].start, availability.slots[s].end)})`)
        .join(", "),
    },
    { k: "Works at", v: worksAt.map((w) => WORK_PLACE_LABEL[w]).join(", ") },
  ];

  const copyLink = async () => {
    const url = `${window.location.origin}/artist/${user._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Profile link copied");
    } catch {
      toast.info(url);
    }
  };

  return (
    <>
      <div className="teal-gradient rounded-[22px] px-5 py-8 text-center text-primary-foreground">
        <div className="mx-auto grid h-[76px] w-[76px] place-items-center rounded-full bg-secondary text-secondary-foreground ring-[10px] ring-secondary/20">
          <Check className="h-10 w-10" strokeWidth={3} />
        </div>
        <h1 className="mt-6 text-[1.6rem] font-bold leading-tight">Your profile is live</h1>
        <p className="mt-1 opacity-85">Clients can now find and book you on Rupnagor.</p>
      </div>

      <div className={box}>
        <div className="flex items-center gap-3.5">
          <div className="grid h-[60px] w-[60px] shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-2xl text-primary-foreground">
            {user.profileImage ? <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" /> : user.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-foreground">{user.name}</p>
            <p className="text-muted-foreground">{user.address}</p>
            {headline && <p className="text-sm text-muted-foreground">{headline}</p>}
          </div>
        </div>
        <dl className="mt-4 space-y-2.5 border-t border-border pt-4">
          {facts.map((f) => (
            <div key={f.k}>
              <dt className="text-sm text-muted-foreground">{f.k}</dt>
              <dd className="text-foreground">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={box}>
        <p className="mb-2 font-bold text-foreground">What to do next</p>
        <ol className="list-decimal space-y-2 pl-5 text-foreground">
          <li>Set your open dates in Calendar</li>
          <li>Share your profile link with clients</li>
          <li>Reply to booking requests quickly</li>
        </ol>
      </div>

      <div className="space-y-2.5">
        <Link to="/artist-dashboard" replace className={`${primaryBtn} w-full`}>Go to your Dashboard</Link>
        <button type="button" onClick={copyLink} className={`${plainBtn} w-full`}>Copy profile link</button>
      </div>
    </>
  );
};

export default LiveStep;
