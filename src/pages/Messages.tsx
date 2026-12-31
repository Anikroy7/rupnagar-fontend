import { useParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import ConversationList from "@/components/chat/ConversationList";
import Thread from "@/components/chat/Thread";
import ClientShell from "@/components/client/ClientShell";
import { cardCls } from "@/components/client/ui";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

/** Conversations on the left, the open chat on the right. Phones show one of the two at a time. */
const Messages = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const emptyText = user?.role === "artist"
    ? "No messages yet. Clients can write to you from your profile."
    : "No messages yet. Open an artist’s profile and tap Chat to start.";

  return (
    <ClientShell fill hideNavOnMobile={!!id}>
      <div className={cn(cardCls, "flex h-full overflow-hidden !p-0")}>
        <aside className={cn("w-full flex-col md:flex md:w-[280px] md:shrink-0 lg:w-[340px]", id ? "hidden" : "flex")}>
          <h1 className="px-4 pb-2 pt-4 text-xl font-bold tracking-tight">Messages</h1>
          <div className="min-h-0 flex-1 overflow-y-auto"><ConversationList activeId={id} emptyText={emptyText} /></div>
        </aside>
        {/* fades out at both ends, with a small gold diamond in the middle */}
        <div aria-hidden="true" className="relative z-10 my-5 hidden w-0.5 shrink-0 rounded-full bg-gradient-to-b from-transparent via-primary/50 to-transparent md:block">
          <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-secondary ring-4 ring-card" />
        </div>
        <section className={cn("min-w-0 flex-1 flex-col md:flex", id ? "flex" : "hidden")}>
          {id ? <Thread key={id} peerId={id} /> : (
            <div className="m-auto p-6 text-center text-muted-foreground">
              <MessageCircle className="mx-auto mb-2 h-10 w-10" strokeWidth={1.5} />
              Select a conversation to start chatting.
            </div>
          )}
        </section>
      </div>
    </ClientShell>
  );
};

export default Messages;
