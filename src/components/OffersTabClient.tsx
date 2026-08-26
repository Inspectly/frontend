import React, { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faTimes } from "@fortawesome/free-solid-svg-icons";
import VendorName from "./VendorName";
import { useUpdateOfferMutation } from "../features/api/issueOffersApi";
import {
  useGetOfferUpdatesByIssueIdQuery,
  useUpdateOfferUpdateMutation,
} from "../features/api/issueOfferUpdatesApi";
import {
  ISSUE_OFFER_STATUS_LABELS,
  IssueOffer,
  IssueOfferStatus,
  IssueOfferUpdate,
  OfferUpdateStatus,
  Vendor,
} from "../types";
import { BUTTON_HOVER } from "../styles/shared";
import {
  getLatestPendingOfferUpdate,
  isWonOfferStatus,
  toOfferUpdateWrite,
  toRestoreAcceptedOfferBody,
} from "../utils/offerStatus";

interface OffersTabClientProps {
  offers: IssueOffer[];
  vendors?: Vendor[];
  uniqueVendors: number;
  handleOpenOfferModal: (offer: IssueOffer) => void;
  onOpenOfferModal: () => void;
  onOfferAccepted?: (offer: IssueOffer) => void;
  issueVendorId?: number | null;
  isProcessingPayment?: boolean;
}

const OffersTabClient: React.FC<OffersTabClientProps> = ({
  offers,
  vendors = [],
  onOfferAccepted,
  issueVendorId,
  isProcessingPayment = false,
}) => {
  const [updateOffer] = useUpdateOfferMutation();
  const [updateOfferUpdate] = useUpdateOfferUpdateMutation();

  const issueId = offers[0]?.issue_id;
  const { data: offerUpdates = [] } = useGetOfferUpdatesByIssueIdQuery(issueId, {
    skip: !issueId,
  });

  const [confirmModal, setConfirmModal] = useState<{
    type: "accept-update" | "reject-update" | null;
    offer: IssueOffer | null;
    update: IssueOfferUpdate | null;
    isLoading: boolean;
  }>({ type: null, offer: null, update: null, isLoading: false });

  const vendorMap = new Map<string, Vendor>();
  vendors.forEach((v) => vendorMap.set(String(v.vendor_user_id), v));

  const groupedOffers = new Map<string, IssueOffer[]>();
  offers.forEach((offer) => {
    const key = String(offer.vendor_id);
    if (!groupedOffers.has(key)) groupedOffers.set(key, []);
    groupedOffers.get(key)!.push(offer);
  });

  const handleAccept = async (offer: IssueOffer) => {
    if (onOfferAccepted) onOfferAccepted(offer);
  };

  const handleReject = async (offer: IssueOffer) => {
    try {
      await updateOffer({
        id: offer.id,
        issue_id: offer.issue_id,
        vendor_id: offer.vendor_id,
        price: offer.price,
        status: "rejected",
        user_last_viewed: new Date().toISOString(),
        comment_vendor: offer.comment_vendor || "",
        comment_client: offer.comment_client || "",
      }).unwrap();
    } catch (err) {
      console.error("Failed to reject offer", err);
    }
  };

  const respondToUpdate = async () => {
    if (!confirmModal.update || !confirmModal.type) return;
    const nextStatus =
      confirmModal.type === "accept-update"
        ? OfferUpdateStatus.ACCEPTED
        : OfferUpdateStatus.REJECTED;

    setConfirmModal((prev) => ({ ...prev, isLoading: true }));
    try {
      await updateOfferUpdate({
        id: confirmModal.update.id,
        body: toOfferUpdateWrite(confirmModal.update, nextStatus),
      }).unwrap();
      if (nextStatus === OfferUpdateStatus.REJECTED && confirmModal.offer) {
        await updateOffer(toRestoreAcceptedOfferBody(confirmModal.offer)).unwrap();
      }
      toast.success(
        nextStatus === OfferUpdateStatus.ACCEPTED
          ? "Price update accepted"
          : "Price update rejected"
      );
      setConfirmModal({ type: null, offer: null, update: null, isLoading: false });
    } catch (err) {
      console.error("Failed to respond to offer update", err);
      toast.error("Could not update the offer. Please try again.");
      setConfirmModal((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const hasAcceptedOffer = useMemo(() => {
    return offers.some((offer) => isWonOfferStatus(offer.status)) || !!issueVendorId;
  }, [offers, issueVendorId]);

  const acceptedOffer = useMemo(() => {
    return (
      offers.find((offer) => offer.status === IssueOfferStatus.ACCEPTED) ||
      offers.find((offer) => offer.status === IssueOfferStatus.PENDING)
    );
  }, [offers]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr + "Z").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {confirmModal.type && confirmModal.offer && confirmModal.update && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() =>
              !confirmModal.isLoading &&
              setConfirmModal({ type: null, offer: null, update: null, isLoading: false })
            }
          />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            <div
              className={`px-6 py-4 ${
                confirmModal.type === "accept-update" ? "bg-emerald-50" : "bg-red-50"
              }`}
            >
              <h3 className="text-lg font-semibold text-gray-900">
                {confirmModal.type === "accept-update"
                  ? "Accept price update?"
                  : "Reject price update?"}
              </h3>
            </div>
            <div className="px-6 py-4 space-y-3">
              <p className="text-sm text-gray-600">
                {confirmModal.type === "accept-update" ? (
                  <>
                    Change the accepted quote from{" "}
                    <span className="font-semibold text-gray-900">
                      ${formatPrice(Number(confirmModal.offer.price))}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-gray-900">
                      ${formatPrice(Number(confirmModal.update.price))}
                    </span>
                    ?
                  </>
                ) : (
                  <>
                    Keep the current quote of{" "}
                    <span className="font-semibold text-gray-900">
                      ${formatPrice(Number(confirmModal.offer.price))}
                    </span>{" "}
                    and reject the requested update.
                  </>
                )}
              </p>
              {confirmModal.update.reason && (
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Vendor reason</p>
                  <p className="text-sm text-gray-700">{confirmModal.update.reason}</p>
                </div>
              )}
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
              <button
                onClick={() =>
                  setConfirmModal({ type: null, offer: null, update: null, isLoading: false })
                }
                disabled={confirmModal.isLoading}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={respondToUpdate}
                disabled={confirmModal.isLoading}
                className={`flex-1 px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 ${
                  confirmModal.type === "accept-update"
                    ? "bg-emerald-500 hover:bg-emerald-600"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {confirmModal.isLoading
                  ? "Processing..."
                  : confirmModal.type === "accept-update"
                  ? "Yes, Accept"
                  : "Yes, Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {[...groupedOffers.entries()].map(([vendorUserId, vendorOffers]) => {
        const vendor = vendorMap.get(vendorUserId);
        const sortedOffers = [...vendorOffers].sort(
          (a, b) =>
            new Date(b.created_at + "Z").getTime() -
            new Date(a.created_at + "Z").getTime()
        );

        return (
          <div key={vendorUserId} className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
                  {vendor?.profile_image_url && vendor.profile_image_url !== "None" ? (
                    <img
                      src={vendor.profile_image_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gold text-white font-semibold">
                      {vendor?.company_name?.charAt(0) || "V"}
                    </div>
                  )}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    <VendorName vendorId={Number(vendorUserId)} isVendorId={false} showRating />
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left text-sm font-medium text-gray-500 px-4 py-3">Amount</th>
                    <th className="text-left text-sm font-medium text-gray-500 px-4 py-3">Status</th>
                    <th className="text-left text-sm font-medium text-gray-500 px-4 py-3">Comment</th>
                    <th className="text-right text-sm font-medium text-gray-500 px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {sortedOffers.map((offer) => {
                    const pendingUpdate = getLatestPendingOfferUpdate(offerUpdates, offer.id);
                    const isPending = offer.status === IssueOfferStatus.RECEIVED;
                    const canTakeAction = isPending && !hasAcceptedOffer && !isProcessingPayment;

                    return (
                      <tr key={offer.id} className="border-b border-gray-100 last:border-0">
                        <td className="px-4 py-3">
                          {pendingUpdate ? (
                            <div className="flex flex-col">
                              <span className="text-xs text-gray-500 line-through">
                                ${formatPrice(Number(offer.price))}
                              </span>
                              <span className="font-semibold text-gray-900">
                                ${formatPrice(Number(pendingUpdate.price))}
                              </span>
                            </div>
                          ) : (
                            <span className="font-semibold text-gray-900">
                              ${formatPrice(Number(offer.price))}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                              pendingUpdate || offer.status === IssueOfferStatus.PENDING
                                ? "bg-amber-100 text-amber-800"
                                : offer.status === IssueOfferStatus.ACCEPTED
                                ? "bg-emerald-100 text-emerald-700"
                                : offer.status === IssueOfferStatus.REJECTED
                                ? "bg-red-100 text-red-700"
                                : "bg-gold-100 text-gold-700"
                            }`}
                          >
                            {pendingUpdate || offer.status === IssueOfferStatus.PENDING
                              ? "Update pending"
                              : ISSUE_OFFER_STATUS_LABELS[offer.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                          {pendingUpdate?.reason || offer.comment_vendor || "No comment"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-sm text-gray-500 mr-2">
                              {formatDate(offer.created_at)}
                            </span>
                            {pendingUpdate && (
                              <>
                                <button
                                  onClick={() =>
                                    setConfirmModal({
                                      type: "accept-update",
                                      offer,
                                      update: pendingUpdate,
                                      isLoading: false,
                                    })
                                  }
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg ${BUTTON_HOVER}`}
                                >
                                  <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                                  Accept update
                                </button>
                                <button
                                  onClick={() =>
                                    setConfirmModal({
                                      type: "reject-update",
                                      offer,
                                      update: pendingUpdate,
                                      isLoading: false,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-gray-600 bg-white text-xs font-medium rounded-lg border border-gray-300 hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
                                >
                                  <FontAwesomeIcon icon={faTimes} className="w-3 h-3" />
                                  Reject
                                </button>
                              </>
                            )}
                            {canTakeAction && !pendingUpdate && (
                              <>
                                <button
                                  onClick={() => handleAccept(offer)}
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg ${BUTTON_HOVER}`}
                                >
                                  <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleReject(offer)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-gray-600 bg-white text-xs font-medium rounded-lg border border-gray-300 hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
                                >
                                  <FontAwesomeIcon icon={faTimes} className="w-3 h-3" />
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {hasAcceptedOffer && acceptedOffer?.vendor_id === Number(vendorUserId) && (
              <div className="px-4 py-3 bg-emerald-50 border-t border-emerald-100">
                <p className="text-sm text-emerald-700">
                  Offer has been accepted. Customer will now confirm an assessment time.
                </p>
              </div>
            )}
          </div>
        );
      })}

      {offers.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <p className="text-gray-500">No offers received yet</p>
        </div>
      )}
    </div>
  );
};

export default OffersTabClient;
