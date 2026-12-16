import { formatTime } from '../../utils/formatTime';

// One message; mine on the right, theirs on the left
export default function MessageBubble({ message, isMine }) {
  return (
    <div className={`chat-bubble-row ${isMine ? 'chat-bubble-row-mine' : ''}`}>
      <div className={`chat-bubble ${isMine ? 'chat-bubble-mine' : ''}`}>
        <p>{message.text}</p>
        <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
      </div>
    </div>
  );
}
