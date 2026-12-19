export const getMatchWebSocketUrl = (userId: number) => {
  const baseURL = (import.meta.env.VITE_API_URL || "127.0.0.1:8000").replace(
    /^https?:\/\//,
    "",
  );
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";

  return `${protocol}://${baseURL}/ws/match/${userId}/`;
};
