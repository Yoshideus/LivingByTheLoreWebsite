/** Derive YouTube uploads playlist id from channel id (UC… → UU…). */
export function uploadsPlaylistId(channelId: string): string {
  if (!channelId.startsWith("UC")) return channelId;
  return `UU${channelId.slice(2)}`;
}
