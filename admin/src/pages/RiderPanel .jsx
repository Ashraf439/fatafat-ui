import React, { useEffect, useState } from "react";
import { approveRider, rejectRider, getAllRiders } from "../api/riders";

const RIDER_STATUS = ["PENDING_REVIEW", "APPROVED", "REJECTED"];

const STATUS_LABEL = {
  PENDING_REVIEW: "Pending Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const statusTone = (status) => {
  switch (status) {
    case "APPROVED":
      return "text-[#B81104] border-[#B81104]";
    case "REJECTED":
      return "text-[#7C0B03] border-[#8a8a8a]";
    default:
      return "text-[#7C0B03] border-[#F5EDA0]";
  }
};

const statusBar = (status) => {
  switch (status) {
    case "APPROVED":
      return "bg-[#B81104]";
    case "REJECTED":
      return "bg-[#8a8a8a]";
    default:
      return "bg-[#F5EDA0]";
  }
};

const RiderPanel = () => {
  const [riders, setRiders] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(RIDER_STATUS[0]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  // Rider currently being rejected (the backend requires a reason).
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const fetchRiders = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllRiders(selectedStatus);

      if (Array.isArray(result)) {
        setRiders(result);
      } else if (result && Array.isArray(result.data)) {
        setRiders(result.data);
      } else {
        setRiders([]);
      }
    } catch (e) {
      setError(e.message || "Failed to load riders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStatus]);

  const handleApprove = async (riderId) => {
    if (!riderId) {
      setError("Rider id is missing.");
      return;
    }
    try {
      setActionLoading(riderId);
      setError("");
      await approveRider(riderId);

      await fetchRiders();
    } catch (e) {
      setError(e.message || "Failed to approve rider");
    } finally {
      setActionLoading(null);
    }
  };

  const openRejectDialog = (rider) => {
    setRejectTarget(rider);
    setRejectReason("");
  };

  const closeRejectDialog = () => {
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleReject = async () => {
    const riderId = rejectTarget?.publicId;
    const reason = rejectReason.trim();
    if (!riderId) {
      setError("Rider id is missing.");
      return;
    }
    if (!reason) {
      return;
    }
    try {
      setActionLoading(riderId);
      setError("");
      await rejectRider(riderId, reason);

      closeRejectDialog();
      await fetchRiders();
    } catch (e) {
      setError(e.message || "Failed to reject rider");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center font-serif text-[#7C0B03] text-lg gap-3">
        <span className="w-4 h-4 border-2 border-[#7C0B03] border-t-transparent rounded-full animate-spin" />
        Loading riders…
      </div>
    );
  }

  const filtered = riders.filter((r) => r.verificationStatus === selectedStatus);

  return (
    <div>
      {/* Status tabs */}
      <div className="flex flex-wrap gap-2 mb-2">
        {RIDER_STATUS.map((status) => (
          <button
            key={status}
            onClick={() => setSelectedStatus(status)}
            className={`text-[13px] font-semibold border-2 border-[#B81104] rounded-full px-4.5 py-2 transition-all ${
              status === selectedStatus
                ? "bg-[#B81104] text-[#FFFACD] shadow-[0_3px_0_#7C0B03]"
                : "bg-transparent text-[#7C0B03] hover:bg-[#B81104]/10"
            }`}
          >
            {STATUS_LABEL[status]}
          </button>
        ))}
      </div>

      <p className="text-sm text-[#7C0B03]/75 mt-3 mb-6">
        {filtered.length} rider{filtered.length === 1 ? "" : "s"} · {STATUS_LABEL[selectedStatus]}
      </p>

      {error && (
        <div className="bg-[#FFFDF6] border-l-4 border-[#B81104] text-[#7C0B03] font-semibold text-sm px-4 py-3 rounded-lg mb-5">
          {error}
        </div>
      )}

      {/* Riders */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFDF6] border-2 border-dashed border-[#B81104]/25 rounded-2xl text-center text-[#7C0B03] px-5 py-16">
          <span className="block font-serif text-2xl mb-2">Nothing here yet</span>
          <span className="block text-sm opacity-70">
            No riders currently sit in "{STATUS_LABEL[selectedStatus]}".
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
          {filtered.map((rider) => {
            const riderId = rider.publicId;
            const isApproved = rider.verificationStatus === "APPROVED";
            const isRejected = rider.verificationStatus === "REJECTED";
            const isProcessing = actionLoading === riderId;

            return (
              <div
                key={riderId}
                className="relative bg-[#FFFDF6] border border-[#B81104]/20 rounded-2xl p-5 pt-6 shadow-sm hover:shadow-lg hover:shadow-[#7C0B03]/10 hover:-translate-y-1 transition-all"
              >
                <div className={`absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl ${statusBar(rider.verificationStatus)}`} />

                <div className="flex justify-between items-start gap-2.5 mb-4">
                  <h2 className="font-serif font-bold text-xl text-[#7C0B03] leading-tight">
                    {rider.name}
                  </h2>
                  <span
                    className={`font-serif font-bold text-[10.5px] uppercase tracking-wider px-2.5 py-1 rounded-md border-2 -rotate-3 whitespace-nowrap ${statusTone(
                      rider.verificationStatus
                    )}`}
                  >
                    {STATUS_LABEL[rider.verificationStatus] || rider.verificationStatus}
                  </span>
                </div>

                <div className="grid gap-2.5 mb-1">
                  {rider.email && (
                    <div className="flex justify-between gap-3 text-[13.5px] pb-2 border-b border-[#B81104]/10">
                      <span className="text-[#7C0B03]/60 font-semibold">Email</span>
                      <span className="text-[#2A1810] font-medium text-right">{rider.email}</span>
                    </div>
                  )}

                  {rider.phoneNumber && (
                    <div className="flex justify-between gap-3 text-[13.5px] pb-2 border-b border-[#B81104]/10">
                      <span className="text-[#7C0B03]/60 font-semibold">Phone</span>
                      <span className="text-[#2A1810] font-medium text-right">{rider.phoneNumber}</span>
                    </div>
                  )}

                  {rider.vehicleType && (
                    <div className="flex justify-between gap-3 text-[13.5px] pb-2 border-b border-[#B81104]/10">
                      <span className="text-[#7C0B03]/60 font-semibold">Vehicle</span>
                      <span className="text-[#2A1810] font-medium text-right">
                        {rider.vehicleType}
                        {rider.vehicleNumber ? ` · ${rider.vehicleNumber}` : ""}
                      </span>
                    </div>
                  )}
                </div>

                {rider.rejectionReason && (
                  <div className="bg-[#FFFACD] border border-[#B81104]/20 rounded-lg px-3 py-2.5 mt-3.5 text-[13px]">
                    <div className="font-bold text-[#7C0B03] text-[11px] uppercase tracking-wider mb-0.5">
                      Rejection Reason
                    </div>
                    <div>{rider.rejectionReason}</div>
                  </div>
                )}

                {!isApproved && !isRejected && (
                  <div className="flex gap-2.5 mt-4.5 pt-4 border-t border-[#B81104]/10">
                    <button
                      type="button"
                      onClick={() => handleApprove(riderId)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 font-bold text-[13.5px] bg-[#B81104] text-[#FFFACD] border-2 border-[#B81104] hover:bg-[#7C0B03] hover:border-[#7C0B03] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      {isProcessing ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-[#FFFACD] border-t-transparent rounded-full animate-spin" />
                          Processing
                        </>
                      ) : (
                        "✓ Approve"
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openRejectDialog(rider)}
                      disabled={isProcessing}
                      className="flex-1 rounded-lg px-3.5 py-2.5 font-bold text-[13.5px] bg-transparent text-[#7C0B03] border-2 border-[#B81104] hover:bg-[#B81104]/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      × Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reject dialog */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1810]/50 px-4"
          onClick={closeRejectDialog}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-rider-title"
            className="w-full max-w-md bg-[#FFFDF6] border border-[#B81104]/20 rounded-2xl shadow-xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="reject-rider-title" className="font-serif font-bold text-xl text-[#7C0B03] mb-1">
              Reject {rejectTarget.name}?
            </h2>
            <p className="text-sm text-[#7C0B03]/70 mb-4">
              The rider will see this reason and can reapply.
            </p>
            <textarea
              autoFocus
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              placeholder="e.g. Vehicle registration document is unreadable"
              className="block w-full px-3.5 py-2.5 text-[#2A1810] bg-white border-2 border-[#B81104]/20 rounded-lg focus:border-[#B81104] focus:outline-none focus:ring-4 focus:ring-[#B81104]/10"
            />
            <div className="flex gap-2.5 mt-4">
              <button
                type="button"
                onClick={closeRejectDialog}
                className="flex-1 rounded-lg px-3.5 py-2.5 font-bold text-[13.5px] text-[#7C0B03] border-2 border-[#B81104] hover:bg-[#B81104]/10 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={!rejectReason.trim() || actionLoading === rejectTarget.publicId}
                className="flex-1 rounded-lg px-3.5 py-2.5 font-bold text-[13.5px] bg-[#B81104] text-[#FFFACD] border-2 border-[#B81104] hover:bg-[#7C0B03] hover:border-[#7C0B03] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {actionLoading === rejectTarget.publicId ? "Rejecting…" : "Reject rider"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiderPanel;