import { toast } from "@/components/ui/sonner";
import { btnAlt } from "./ui";

/** Placeholder until chat is built. */
const ChatButton = ({ label = "Message", className = "" }: { label?: string; className?: string }) => (
  <button type="button" onClick={() => toast.info("Chat is coming soon.")} className={`${btnAlt} ${className}`}>{label}</button>
);

export default ChatButton;
