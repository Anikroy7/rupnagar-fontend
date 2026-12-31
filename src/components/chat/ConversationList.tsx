import { Link } from "react-router-dom";
import { Avatar } from "@/components/client/ui";
import { useConversations } from "@/hooks/useChat";
import { cn, formatChatDay, formatClock } from "@/lib/utils";

/** Inbox for both sides: clients see artists, artists see clients. */
const ConversationList = ({ activeId, emptyText }: { activeId?: string; emptyText: string }) => {
  const { data, isLoading } = useConversations();

  if (!data?.length) {
    return (
      <p className="p-4 text-muted-foreground">
        {isLoading ? "Loading..." : data ? emptyText : "Could not load your messages. Please refresh the page."}
      </p>
    );
  }

  return (
    <ul className="space-y-0.5 px-2 pb-2">
      {data.map((c) => {
        const day = formatChatDay(c.lastMessageAt);
        const active = c.peer._id === activeId;
        return (
          <li key={c._id}>
            <Link
              to={`/messages/${c.peer._id}`} aria-current={active ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-accent/60", active && "bg-accent")}
            >
              <Avatar name={c.peer.name} image={c.peer.profileImage} className={cn("h-11 w-11 rounded-full", active && "bg-card")} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <p className="min-w-0 flex-1 truncate font-bold">{c.peer.name}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{day === "Today" ? formatClock(c.lastMessageAt) : day}</span>
                </div>
                <div className="flex items-center gap-2">
                  <p className={cn("min-w-0 flex-1 truncate text-sm", c.unread ? "font-semibold text-foreground" : "text-muted-foreground")}>
                    {c.lastMessageMine && "You: "}{c.lastMessage}
                  </p>
                  {c.unread > 0 && (
                    <span aria-label={`${c.unread} unread`} className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{c.unread}</span>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default ConversationList;
