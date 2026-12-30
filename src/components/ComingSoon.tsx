import type { LucideIcon } from "lucide-react";

const ComingSoon = ({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) => (
  <div className="glass-card rounded-2xl p-10 text-center max-w-xl mx-auto">
    <Icon className="h-12 w-12 text-secondary mx-auto mb-3" />
    <span className="inline-block text-xs font-semibold bg-secondary/20 text-secondary-foreground px-3 py-1 rounded-full mb-3">Upcoming</span>
    <h3 className="text-lg font-bold text-foreground">{title}</h3>
    <p className="text-sm text-muted-foreground mt-1">{text}</p>
  </div>
);

export default ComingSoon;
