import { Link } from "react-router-dom";
import { btnAlt } from "./ui";

interface Props { artistId: string; label?: string; className?: string }

/** Opens the chat with an artist. Visitors are sent to login first and come back to the chat. */
const ChatButton = ({ artistId, label = "Message", className = "" }: Props) => (
  <Link to={`/messages/${artistId}`} className={`${btnAlt} ${className}`}>{label}</Link>
);

export default ChatButton;
