import { authClient } from "./apiClient";
import type { CompactPerson, UserDetail, Users } from "../openapi";

export type ChildAccountUpdateData = {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  email_contact: string;
  contact: string;
  cellphone_number: string;
  address: string;
  role: string;
  tier: string;
  bio: string;
};

export const fetchClubUsers = (username?: string) => {
  let url = "/users/";
  if (username) {
    url += `?username=${encodeURIComponent(username)}`;
  }
  return authClient.get(url);
};

export const fetchChildAccounts = () =>
  authClient.get<Users[]>("/users/children/").then((response) => response.data);

export const fetchChildAccount = (id: number) =>
  authClient
    .get<UserDetail>(`/users/children/${id}/`)
    .then((response) => response.data);

export const updateChildAccount = ({
  id,
  data,
}: {
  id: number;
  data: ChildAccountUpdateData;
}) =>
  authClient
    .patch<UserDetail>(`/users/children/${id}/`, data)
    .then((response) => response.data);

export const deleteChildAccount = (id: number) =>
  authClient.delete(`/users/children/${id}/`);

export const eventsExportMembersExcelRetrieve = (eventId: string) => {
  return authClient.get(`/events/${eventId}/export_members_excel/`, {
    responseType: "blob",
  });
};

export const eventsExportMyMembersExcelRetrieve = (eventId: string) => {
  return authClient.get(`/events/${eventId}/export_my_members_excel/`, {
    responseType: "blob",
  });
};

export type BracketDrawDownloadType = "matches" | "listing";

export const drawsExportBracketInfoExcelRetrieve = (
  bracketId: string,
  downloadType: BracketDrawDownloadType = "matches",
) => {
  return authClient.get(`/bracket/${bracketId}/export_bracket_draw/`, {
    responseType: "blob",
    params: { download_type: downloadType },
  });
};

export const drawsExcludedBracketPersonsRetrieve = (bracketId: number) =>
  authClient
    .get<CompactPerson[]>(`/bracket/${bracketId}/excluded-persons/`)
    .then((response) => response.data);

export const eventsExportDrawPdf = (eventId: string, data: any) => {
  return authClient.post(`/events/${eventId}/generate_draw_pdf/`, {
    data,
    responseType: "blob",
  });
};
