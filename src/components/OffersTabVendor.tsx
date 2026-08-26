import React, { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faStar, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";
import {
  useDeleteOfferMutation,
  useUpdateOfferMutation,
} from "../features/api/issueOffersApi";
import {
  useCreateOfferUpdateMutation,
  useGetOfferUpdatesByIssueIdQuery,
  useUpdateOfferUpdateMutation,
} from "../features/api/issueOfferUpdatesApi";
import {
  ISSUE_OFFER_STATUS_LABELS,
  IssueOffer,
  IssueOfferStatus,
  IssueOfferUpdate,
  OfferUpdateStatus,
} from "../types";
import { useGetVendorByVendorUserIdQuery } from "../features/api/vendorsApi";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import { BUTTON_HOVER } from "../styles/shared";
import {
  getLatestPendingOfferUpdate,
  isWonOfferStatus,
  toOfferUpdateWrite,
  toRestoreAcceptedOfferBody,
} from "../utils/offerStatus";

interface OffersTabVendorProps {
  offers: IssueOffer[];
  vendorId?: number | string;
  onOpenOfferModal: (editingOffer?: IssueOffer) => void;
  onOfferAccepted?: (offer: IssueOffer) => void;
}

const OffersTabVendor: React.FC<OffersTabVendorProps> = ({
  offers,
  vendorId,
  onOpenOfferModal,
  onOfferAccepted,
}) => {
  const [deleteOffer] = useDeleteOfferMutation();
  const [updateOffer] = useUpdateOfferMutation();
  const [createOfferUpdate] = useCreateOfferUpdateMutation();
  const [updateOfferUpdate] = useUpdateOfferUpdateMutation();

  const issueId = offers[0]?.issue_id;
  const { data: offerUpdates = [] } = useGetOfferUpdatesByIssueIdQuery(issueId, {
    skip: !issueId,
  });

  const [confirmModal, setConfirmModal] = useState<{
    type: "withdraw" | "accept" | "withdraw-update" | null;
    offer: IssueOffer | null;
    update: IssueOfferUpdate | null;
    isLoading: boolean;
  }>({ type: null, offer: null, update: null, isLoading: false });

  const [requestModal, setRequestModal] = useState<{
    offer: IssueOffer | null;
    price: string;
    reason: string;
    error: string;
    isLoading: boolean;
  }>({ offer: null, price: "", reason: "", error: "", isLoading: false });

  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const { data: currentVendor } = useGetVendorByVendorUserIdQuery(userId, {
    skip: !userId,
  });

  const formattedOffers = offers
    .filter((b) => String(b.vendor_id) === String(currentVendor?.vendor_user_id))
    .sort(
      (a, b) =>
        new Date(b.created_at + "Z").getTime() -
        new Date(a.created_at + "Z").getTime()
    );

  const confirmWithdraw = async () => {
    if (!confirmModal.offer) return;

    setConfirmModal((prev) => ({ ...prev, isLoading: true }));
    try {
      await deleteOffer({
        id: confirmModal.offer.id,
        issue_id: confirmModal.offer.issue_id,
      });
      setConfirmModal({ type: null, offer: null, update: null, isLoading: false });
    } catch (err) {
      console.error("Failed to withdraw offer", err);
      setConfirmModal((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const confirmAcceptCounter = async () => {
    if (!confirmModal.offer) return;

    setConfirmModal((prev) => ({ ...prev, isLoading: true }));
    try {
      await updateOffer({
        id: confirmModal.offer.id,
        issue_id: confirmModal.offer.issue_id,
        vendor_id: confirmModal.offer.vendor_id,
        price: confirmModal.offer.price,
        status: "accepted",
        user_last_viewed: new Date().toISOString(),
        comment_vendor: confirmModal.offer.comment_vendor || "",
        comment_client: confirmModal.offer.comment_client || "",
      }).unwrap();

      if (onOfferAccepted) onOfferAccepted(confirmModal.offer);
      setConfirmModal({ type: null, offer: null, update: null, isLoading: false });
    } catch (err) {
      console.error("Failed to accept counter offer", err);
      setConfirmModal((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const confirmWithdrawUpdate = async () => {
    if (!confirmModal.update) return;

    setConfirmModal((prev) => ({ ...prev, isLoading: true }));
    try {
      await updateOfferUpdate({
        id: confirmModal.update.id,
        body: toOfferUpdateWrite(confirmModal.update, OfferUpdateStatus.WITHDRAWN),
      }).unwrap();
      if (confirmModal.offer) {
        await updateOffer(toRestoreAcceptedOfferBody(confirmModal.offer)).unwrap();
      }
      toast.success("Price update withdrawn");
      setConfirmModal({ type: null, offer: null, update: null, isLoading: false });
    } catch (err) {
      console.error("Failed to withdraw offer update", err);
      toast.error("Could not withdraw the price update. Please try again.");
      setConfirmModal((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const submitOfferUpdate = async () => {
    if (!requestModal.offer) return;
    const value = parseFloat(requestModal.price);
    if (isNaN(value) || value <= 0) {
      setRequestModal((prev) => ({
        ...prev,
        error: "Enter a valid amount greater than zero.",
      }));
      return;
    }
    const reason = requestModal.reason.trim();
    if (!reason) {
      setRequestModal((prev) => ({
        ...prev,
        error: "Please explain why the price needs to change.",
      }));
      return;
    }

    setRequestModal((prev) => ({ ...prev, isLoading: true, error: "" }));
    try {
      await createOfferUpdate({
        offer_id: requestModal.offer.id,
        price: value,
        reason,
        status: OfferUpdateStatus.PENDING,
      }).unwrap();
      toast.success("Price update requested");
      setRequestModal({
        offer: null,
        price: "",
        reason: "",
        error: "",
        isLoading: false,
      });
    } catch (err) {
      console.error("Failed to request offer update", err);
      toast.error("Could not request a price update. Please try again.");
      setRequestModal((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const hasAcceptedOffer = useMemo(() => {
    return offers.some((offer) => isWonOfferStatus(offer.status));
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

  const closeConfirm = () => {
    if (confirmModal.isLoading) return;
    setConfirmModal({ type: null, offer: null, update: null, isLoading: false });
  };

  if (!vendorId)
    return <p className="text-gray-500">Unable to load your offer.</p>;

  return (
    <div className="space-y-6">
      {confirmModal.type && confirmModal.offer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={closeConfirm} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            <div
              className={`px-6 py-4 ${
                confirmModal.type === "accept" ? "bg-emerald-50" : "bg-red-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    confirmModal.type === "accept" ? "bg-emerald-100" : "bg-red-100"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className={`w-5 h-5 ${
                      confirmModal.type === "accept" ? "text-emerald-600" : "text-red-600"
                    }`}
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {confirmModal.type === "withdraw"
                    ? "Withdraw quote?"
                    : confirmModal.type === "withdraw-update"
                    ? "Withdraw price update?"
                    : "Accept counter offer?"}
                </h3>
              </div>
            </div>

            <div className="px-6 py-4">
              {confirmModal.type === "withdraw" ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Are you sure you want to withdraw your quote of{" "}
                    <span className="font-semibold text-gray-900">
                      ${formatPrice(Number(confirmModal.offer.price))}
                    </span>
                    ?
                  </p>
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-gray-500">
                      This action cannot be undone. You'll need to submit a new quote if you change your mind.
                    </p>
                  </div>
                </div>
              ) : confirmModal.type === "withdraw-update" ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Withdraw your requested price of{" "}
                    <span className="font-semibold text-gray-900">
                      ${formatPrice(Number(confirmModal.update?.price ?? confirmModal.offer.price))}
                    </span>
                    ? The original accepted quote stays in place.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Accept the counter offer of{" "}
                    <span className="font-semibold text-gray-900">
                      ${formatPrice(Number(confirmModal.offer.price))}
                    </span>
                    ?
                  </p>
                  <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
                    <p className="text-xs text-emerald-700">
                      By accepting, you agree to complete this job at the counter offer price.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
              <button
                onClick={closeConfirm}
                disabled={confirmModal.isLoading}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={
                  confirmModal.type === "withdraw"
                    ? confirmWithdraw
                    : confirmModal.type === "withdraw-update"
                    ? confirmWithdrawUpdate
                    : confirmAcceptCounter
                }
                disabled={confirmModal.isLoading}
                className={`flex-1 px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 ${
                  confirmModal.type === "accept"
                    ? "bg-emerald-500 hover:bg-emerald-600"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {confirmModal.isLoading
                  ? "Processing..."
                  : confirmModal.type === "withdraw"
                  ? "Yes, Withdraw quote"
                  : confirmModal.type === "withdraw-update"
                  ? "Yes, Withdraw update"
                  : "Yes, Accept"}
              </button>
            </div>
          </div>
        </div>
      )}

      {requestModal.offer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() =>
              !requestModal.isLoading &&
              setRequestModal({
                offer: null,
                price: "",
                reason: "",
                error: "",
                isLoading: false,
              })
            }
          />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            <div className="px-6 py-4 bg-amber-50">
              <h3 className="text-lg font-semibold text-gray-900">Request a price update</h3>
              <p className="text-sm text-gray-600 mt-1">
                Current accepted quote:{" "}
                <span className="font-semibold text-gray-900">
                  ${formatPrice(Number(requestModal.offer.price))}
                </span>
              </p>
            </div>
            <div className="px-6 py-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New amount
                </label>
                <input
                  type="number"
                  min="1"
                  value={requestModal.price}
                  disabled={requestModal.isLoading}
                  onChange={(e) =>
                    setRequestModal((prev) => ({
                      ...prev,
                      price: e.target.value,
                      error: "",
                    }))
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Enter the updated price"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason
                </label>
                <textarea
                  value={requestModal.reason}
                  disabled={requestModal.isLoading}
                  onChange={(e) =>
                    setRequestModal((prev) => ({
                      ...prev,
                      reason: e.target.value,
                      error: "",
                    }))
                  }
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Explain what changed (scope, materials, site conditions…)"
                />
              </div>
              {requestModal.error && (
                <p className="text-sm text-red-600">{requestModal.error}</p>
              )}
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
              <button
                onClick={() =>
                  setRequestModal({
                    offer: null,
                    price: "",
                    reason: "",
                    error: "",
                    isLoading: false,
                  })
                }
                disabled={requestModal.isLoading}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={submitOfferUpdate}
                disabled={requestModal.isLoading}
                className={`flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg ${BUTTON_HOVER} disabled:opacity-50`}
              >
                {requestModal.isLoading ? "Sending..." : "Request update"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
              {currentVendor?.profile_image_url && currentVendor.profile_image_url !== "None" ? (
                <img
                  src={currentVendor.profile_image_url}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gold text-white font-semibold">
                  {currentVendor?.company_name?.charAt(0) || "V"}
                </div>
              )}
            </div>
            <div>
              <div className="font-semibold text-gray-900">
                {currentVendor?.company_name || "Your Company"}
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <FontAwesomeIcon icon={faStar} className="text-gold w-3 h-3" />
                <span>
                  {currentVendor?.rating ? parseFloat(currentVendor.rating).toFixed(1) : "5.0"}
                </span>
              </div>
            </div>
          </div>
          {formattedOffers.length === 0 && !hasAcceptedOffer && (
            <button
              onClick={() => onOpenOfferModal()}
              className={`px-4 py-2 bg-gold text-white text-sm font-medium rounded-lg ${BUTTON_HOVER} flex items-center gap-2`}
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              Quote
            </button>
          )}
        </div>

        {formattedOffers.length > 0 ? (
          <>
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
                  {formattedOffers.map((offer) => {
                    const isCounter = offer.comment_client?.toLowerCase().includes("counter");
                    const canEdit = offer.status === IssueOfferStatus.RECEIVED && !hasAcceptedOffer;
                    const pendingUpdate = getLatestPendingOfferUpdate(offerUpdates, offer.id);
                    const canRequestUpdate =
                      offer.status === IssueOfferStatus.ACCEPTED && !pendingUpdate;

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
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-sm text-gray-500">
                              {formatDate(offer.created_at)}
                            </span>
                            {canEdit && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => onOpenOfferModal(offer)}
                                  className={`px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-lg ${BUTTON_HOVER}`}
                                >
                                  Edit quote
                                </button>
                                <button
                                  onClick={() =>
                                    setConfirmModal({
                                      type: "withdraw",
                                      offer,
                                      update: null,
                                      isLoading: false,
                                    })
                                  }
                                  className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
                                >
                                  Withdraw
                                </button>
                              </div>
                            )}
                            {canRequestUpdate && (
                              <button
                                onClick={() =>
                                  setRequestModal({
                                    offer,
                                    price: String(offer.price ?? ""),
                                    reason: "",
                                    error: "",
                                    isLoading: false,
                                  })
                                }
                                className={`px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-lg ${BUTTON_HOVER}`}
                              >
                                Request update
                              </button>
                            )}
                            {pendingUpdate && (
                              <button
                                onClick={() =>
                                  setConfirmModal({
                                    type: "withdraw-update",
                                    offer,
                                    update: pendingUpdate,
                                    isLoading: false,
                                  })
                                }
                                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
                              >
                                Withdraw update
                              </button>
                            )}
                            {isCounter && offer.status === IssueOfferStatus.RECEIVED && (
                              <button
                                onClick={() =>
                                  setConfirmModal({
                                    type: "accept",
                                    offer,
                                    update: null,
                                    isLoading: false,
                                  })
                                }
                                className={`px-3 py-1.5 text-xs font-medium bg-gold text-white rounded-lg ${BUTTON_HOVER}`}
                              >
                                Accept
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {hasAcceptedOffer && (
              <div className="px-4 py-3 bg-emerald-50 border-t border-emerald-100">
                <p className="text-sm text-emerald-700">
                  Offer has been accepted. Customer will now confirm an assessment time.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">
              You haven't submitted a quote yet. Click <strong>"Quote"</strong> above to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OffersTabVendor;
