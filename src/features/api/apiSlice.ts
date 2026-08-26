import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getAuthToken } from "../../utils/authToken";

const BASE_URL = import.meta.env.VITE_BE_BASE_URL || "/api/";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: async (headers) => {
      const token = await getAuthToken();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Attachments", "Comments", "Users", "UserLogins", "UserSessions", "Clients", "Realtors", "Vendors", "Listings", "Reports", "Issues", "Offers", "OfferUpdates", "Assessments", "Disputes"],
  keepUnusedDataFor: 3600, // Keep cached data for 1 hour
  endpoints: () => ({}), // Empty, will be extended in other files
});
