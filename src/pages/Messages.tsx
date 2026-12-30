import ClientShell from "@/components/client/ClientShell";
import { cardCls } from "@/components/client/ui";

const Messages = () => (
  <ClientShell narrow>
    <h1 className="mb-2 mt-4 text-2xl font-bold tracking-tight">Messages</h1>
    <div className={cardCls}>
      <p className="text-muted-foreground">No messages yet. Chat with artists is coming soon.</p>
    </div>
  </ClientShell>
);

export default Messages;
