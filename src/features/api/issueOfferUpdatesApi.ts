import { api } from "./apiSlice";
import {
  IssueOfferUpdate,
  IssueOfferUpdateWrite,
  OfferUpdateStatus,
} from "../../types";

const normalizeOfferUpdateStatus = (status: string): OfferUpdateStatus => {
  const normalized = status?.toLowerCase().replace("offer_update_status.", "") || "";
  if (normalized === "accepted") return OfferUpdateStatus.ACCEPTED;
  if (normalized === "rejected") return OfferUpdateStatus.REJECTED;
  if (normalized === "withdrawn") return OfferUpdateStatus.WITHDRAWN;
  if (normalized === "expired") return OfferUpdateStatus.EXPIRED;
  return OfferUpdateStatus.PENDING;
};

const transformOfferUpdate = (update: IssueOfferUpdate): IssueOfferUpdate => ({
  ...update,
  status: normalizeOfferUpdateStatus(update.status as unknown as string),
  price: Number(update.price),
});

export const issueOfferUpdatesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getOfferUpdates: builder.query<IssueOfferUpdate[], void>({
      query: () => "issue_offer_updates/",
      transformResponse: (response: IssueOfferUpdate[]) =>
        (response ?? []).map(transformOfferUpdate),
      providesTags: (result) =>
        result
          ? [
              ...result.map((update) => ({
                type: "OfferUpdates" as const,
                id: update.id,
              })),
              { type: "OfferUpdates", id: "LIST" },
            ]
          : [{ type: "OfferUpdates", id: "LIST" }],
    }),
    getOfferUpdateById: builder.query<IssueOfferUpdate, number>({
      query: (id) => `issue_offer_updates/${id}`,
      transformResponse: (response: IssueOfferUpdate) =>
        transformOfferUpdate(response),
      providesTags: (_result, _error, id) => [{ type: "OfferUpdates", id }],
    }),
    getOfferUpdatesByIssueId: builder.query<IssueOfferUpdate[], number>({
      query: (issueId) => `issue_offer_updates/issue/${issueId}`,
      transformResponse: (response: IssueOfferUpdate[]) =>
        (response ?? []).map(transformOfferUpdate),
      providesTags: (result, _error, issueId) => [
        { type: "OfferUpdates", id: "LIST" },
        { type: "OfferUpdates", id: `issue-${issueId}` },
        ...(result ?? []).map((update) => ({
          type: "OfferUpdates" as const,
          id: update.id,
        })),
      ],
    }),
    createOfferUpdate: builder.mutation<
      { id: number; offer_id: number; created_at?: string },
      IssueOfferUpdateWrite
    >({
      query: (body) => ({
        url: "issue_offer_updates/",
        method: "POST",
        body: {
          offer_id: body.offer_id,
          price: body.price,
          reason: body.reason,
          status: body.status ?? OfferUpdateStatus.PENDING,
        },
      }),
      invalidatesTags: (_result, _error, body) => [
        { type: "OfferUpdates", id: "LIST" },
        { type: "Offers", id: body.offer_id },
        { type: "Offers", id: "LIST" },
      ],
    }),
    updateOfferUpdate: builder.mutation<
      IssueOfferUpdate,
      { id: number; body: IssueOfferUpdateWrite }
    >({
      query: ({ id, body }) => ({
        url: `issue_offer_updates/${id}`,
        method: "PUT",
        body: {
          offer_id: body.offer_id,
          price: body.price,
          reason: body.reason,
          status: body.status,
        },
      }),
      transformResponse: (response: IssueOfferUpdate) =>
        transformOfferUpdate(response),
      invalidatesTags: (_result, _error, { id, body }) => [
        { type: "OfferUpdates", id },
        { type: "OfferUpdates", id: "LIST" },
        { type: "Offers", id: body.offer_id },
        { type: "Offers", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetOfferUpdatesQuery,
  useGetOfferUpdateByIdQuery,
  useGetOfferUpdatesByIssueIdQuery,
  useCreateOfferUpdateMutation,
  useUpdateOfferUpdateMutation,
} = issueOfferUpdatesApi;
