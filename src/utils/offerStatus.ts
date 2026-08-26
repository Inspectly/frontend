import {
  IssueOffer,
  IssueOfferStatus,
  IssueOfferUpdate,
  IssueOfferUpdateWrite,
  OfferUpdateStatus,
} from "../types";

/** Hired vendor — accepted, or accepted with a price-update in review. */
export const isWonOfferStatus = (status: IssueOfferStatus): boolean =>
  status === IssueOfferStatus.ACCEPTED || status === IssueOfferStatus.PENDING;

export const isWonOffer = (offer?: IssueOffer | null): boolean =>
  !!offer && isWonOfferStatus(offer.status);

export const getLatestPendingOfferUpdate = (
  updates: IssueOfferUpdate[],
  offerId: number
): IssueOfferUpdate | undefined =>
  updates.find(
    (update) =>
      update.offer_id === offerId && update.status === OfferUpdateStatus.PENDING
  );

export const toOfferUpdateWrite = (
  update: IssueOfferUpdate,
  status: OfferUpdateStatus
): IssueOfferUpdateWrite => ({
  offer_id: update.offer_id,
  price: update.price,
  reason: update.reason,
  status,
});

/** Body to put a hired offer back to accepted after a rejected/withdrawn update. */
export const toRestoreAcceptedOfferBody = (offer: IssueOffer) => ({
  id: offer.id,
  issue_id: offer.issue_id,
  vendor_id: offer.vendor_id,
  price: offer.price,
  status: "accepted",
  user_last_viewed: new Date().toISOString(),
  comment_vendor: offer.comment_vendor || "",
  comment_client: offer.comment_client || "",
});
