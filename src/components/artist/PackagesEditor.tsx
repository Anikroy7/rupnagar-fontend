import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Save, Check, GripVertical, Plus, X, Eye } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { apiErrorMessage } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { packageService, type PackageType } from "@/services/packageService";

type PackageDraft = {
  _id?: string;
  type: PackageType;
  name: string;
  /** Kept as typed text so an unused package can stay empty. */
  price: string;
  duration: string;
  services: string[];
};

const defaultPackages: Array<Omit<PackageDraft, "_id">> = [
  {
    type: "basic",
    name: "Basic",
    price: "",
    duration: "",
    services: [],
  },
  {
    type: "premium",
    name: "Premium",
    price: "",
    duration: "",
    services: [],
  },
  {
    type: "ultimate",
    name: "Ultimate",
    price: "",
    duration: "",
    services: [],
  },
];

const tierColors = ["bg-muted-foreground", "bg-secondary", "bg-primary"];
const tierBorders = ["border-muted-foreground/20", "border-secondary/30", "border-primary/30"];

const PackagesEditor = ({ onSaved }: { onSaved?: () => void }) => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [packages, setPackages] = useState<PackageDraft[]>(defaultPackages);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);
  const [newService, setNewService] = useState(["", "", ""]);

  useEffect(() => {
    const artistId = user?._id;

    if (!artistId) {
      return;
    }

    packageService.getPackagesByArtistId(artistId).then((serverPackages) => {
      setPackages(
        defaultPackages.map((defaultPkg) => {
          const matchingPackage = serverPackages.find((item) => item.type === defaultPkg.type);

          return {
            ...defaultPkg,
            _id: matchingPackage?._id,
            name: matchingPackage?.name || defaultPkg.name,
            services: matchingPackage?.services ?? [],
            price: matchingPackage?.price?.toString() ?? "",
            duration: matchingPackage?.duration ?? defaultPkg.duration,
          };
        }),
      );
    });
  }, [user?._id]);

  const updatePkg = (i: number, field: "name" | "price" | "duration", value: string) => {
    setPackages(packages.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  };

  const addService = (pkgIndex: number) => {
    const val = newService[pkgIndex].trim();
    if (!val || packages[pkgIndex].services.includes(val)) return;
    if (packages[pkgIndex].services.length >= 15) return void toast.error("You can add up to 15 services");
    setPackages(packages.map((p, i) =>
      i === pkgIndex ? { ...p, services: [...p.services, val] } : p
    ));
    setNewService(newService.map((s, i) => i === pkgIndex ? "" : s));
  };

  const removeService = (pkgIndex: number, svcIndex: number) => {
    setPackages(packages.map((p, i) =>
      i === pkgIndex ? { ...p, services: p.services.filter((_, j) => j !== svcIndex) } : p
    ));
  };

  const handleSave = async () => {
    if (!user?._id) {
      return;
    }

    // a package nobody filled in is skipped; one that is already live must stay complete
    const used = packages.filter((p) => p._id || p.price || p.duration.trim() || p.services.length);
    if (!used.length) return void toast.error("Fill in at least one package");
    const incomplete = used.find((p) => !(Number(p.price) > 0) || !p.duration.trim());
    if (incomplete) return void toast.error(`${incomplete.name || incomplete.type}: add a price and duration`);

    try {
    const results = await packageService.savePackages(
      user._id,
      used.map((p) => ({ type: p.type, name: p.name.trim(), services: p.services, duration: p.duration.trim(), price: Number(p.price) })),
    );
    qc.invalidateQueries({ queryKey: ["my-profile"] });
    onSaved?.();

    setPackages(
      packages.map((pkg) => ({
        ...pkg,
        _id: results.find((r) => r.type === pkg.type)?._id ?? pkg._id,
      })),
    );
    setSaved(true);
    toast.success("Packages saved");
    setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not save packages"));
    }
  };

  return (
    <div>
      <div>
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-lg font-bold text-foreground">Packages</h2>
              <p className="text-sm text-muted-foreground">Clear prices mean fewer questions. Leave unused ones empty.</p>
            </div>
            <button
              onClick={() => setPreview(!preview)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
            >
              <Eye className="h-4 w-4" /> {preview ? "Edit" : "Preview"}
            </button>
          </div>

          {preview ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {packages.map((pkg, i) => Number(pkg.price) > 0 && (
                <motion.div
                  key={pkg.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`glass-card rounded-2xl p-6 ${i === 2 ? "ring-2 ring-secondary" : ""}`}
                >
                  <div className={`w-3 h-3 rounded-full ${tierColors[i]} mb-3`} />
                  <h3 className="font-bold text-foreground text-lg">{pkg.name}</h3>
                  <p className="text-3xl font-bold text-primary mt-2">৳{Number(pkg.price).toLocaleString("en-IN")}</p>
                  <p className="text-xs text-muted-foreground mt-1">⏱ {pkg.duration}</p>
                  <ul className="mt-4 space-y-2">
                    {pkg.services.map((s) => (
                      <li key={s} className="text-sm text-muted-foreground flex items-start gap-2">
                        <Check className="h-4 w-4 text-secondary shrink-0 mt-0.5" /> {s}
                      </li>
                    ))}
                  </ul>
                  <button className="w-full mt-4 py-2.5 rounded-xl gold-gradient-btn text-sm">
                    Book Now
                  </button>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {packages.map((pkg, i) => (
                <motion.div
                  key={pkg.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className={`glass-card rounded-2xl p-6 border-l-4 ${tierBorders[i]}`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-3 h-3 rounded-full ${tierColors[i]}`} />
                    <h3 className="font-bold text-foreground text-lg">{pkg.name} Package</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Package Name</label>
                      <input
                        value={pkg.name}
                        maxLength={40}
                        onChange={(e) => updatePkg(i, "name", e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Price (৳)</label>
                      <input
                        type="number"
                        value={pkg.price}
                        onChange={(e) => updatePkg(i, "price", e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs text-muted-foreground mb-1 block">Duration</label>
                      <input
                        value={pkg.duration}
                        placeholder="4 hours"
                        onChange={(e) => updatePkg(i, "duration", e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="text-xs text-muted-foreground mb-2 block">Services</label>
                  <div className="space-y-2 mb-3">
                    {pkg.services.map((svc, j) => (
                      <div key={j} className="flex items-center gap-2 group">
                        <GripVertical className="h-4 w-4 text-muted-foreground/40" />
                        <span className="flex-1 text-sm text-foreground bg-muted/50 px-3 py-2 rounded-lg">{svc}</span>
                        <button
                          onClick={() => removeService(i, j)}
                          className="p-1 rounded-full opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all"
                        >
                          <X className="h-3.5 w-3.5 text-destructive" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      placeholder="Add a service..."
                      maxLength={80}
                      value={newService[i]}
                      onChange={(e) => setNewService(newService.map((s, idx) => idx === i ? e.target.value : s))}
                      onKeyDown={(e) => e.key === "Enter" && addService(i)}
                      className="flex-1 px-4 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      onClick={() => addService(i)}
                      className="px-3 py-2 rounded-xl bg-primary text-primary-foreground text-sm"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}

              <button
                onClick={handleSave}
                className="w-full py-3.5 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2"
              >
                {saved ? (
                  <><Check className="h-4 w-4" /> Saved! Live on Profile</>
                ) : (
                  <><Save className="h-4 w-4" /> Save & Publish Packages</>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PackagesEditor;
