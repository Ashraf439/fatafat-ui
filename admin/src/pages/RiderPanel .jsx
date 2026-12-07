import React, { useEffect, useState } from "react";
import { approveRider, rejectRider, getAllRiders } from "../api/rider";
import { Badge, EmptyState, ErrorBanner, InfoRow, Loading, RejectDialog, ReviewCard, Tabs } from "../components/ui";

const RIDER_STATUS = ["PENDING_REVIEW", "APPROVED", "REJECTED"];

const STATUS_LABEL = {
  PENDING_REVIEW: "Pending Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const STATUS_TONE = {
  PENDING_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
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

  const filtered = riders.filter((r) => r.verificationStatus === selectedStatus);

  return (
    <div>
      <Tabs
        options={RIDER_STATUS.map((key) => ({ key, label: STATUS_LABEL[key] }))}
        value={selectedStatus}
        onChange={setSelectedStatus}
      />

      {loading ? (
        <Loading label="Loading riders…" />
      ) : (
        <>
          <p className="mt-3 mb-5 text-sm text-muted-foreground">
            {filtered.length} rider{filtered.length === 1 ? "" : "s"} · {STATUS_LABEL[selectedStatus]}
          </p>

          <ErrorBanner>{error}</ErrorBanner>

          {filtered.length === 0 ? (
            <EmptyState>No riders currently sit in "{STATUS_LABEL[selectedStatus]}".</EmptyState>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4">
              {filtered.map((rider) => {
                const riderId = rider.publicId;
                const pending = !["APPROVED", "REJECTED"].includes(rider.verificationStatus);
                return (
                  <ReviewCard
                    key={riderId}
                    title={rider.name}
                    badge={
                      <Badge tone={STATUS_TONE[rider.verificationStatus]}>
                        {STATUS_LABEL[rider.verificationStatus] || rider.verificationStatus}
                      </Badge>
                    }
                    rows={
                      <>
                        {rider.email && <InfoRow label="Email">{rider.email}</InfoRow>}
                        {rider.phoneNumber && <InfoRow label="Phone">{rider.phoneNumber}</InfoRow>}
                        {rider.vehicleType && (
                          <InfoRow label="Vehicle">
                            {rider.vehicleType}
                            {rider.vehicleNumber ? ` · ${rider.vehicleNumber}` : ""}
                          </InfoRow>
                        )}
                      </>
                    }
                    rejectionReason={rider.rejectionReason}
                    processing={actionLoading === riderId}
                    onApprove={pending ? () => handleApprove(riderId) : undefined}
                    onReject={() => openRejectDialog(rider)}
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      {rejectTarget && (
        <RejectDialog
          name={rejectTarget.name}
          audience="rider"
          placeholder="e.g. Vehicle registration document is unreadable"
          value={rejectReason}
          onChange={setRejectReason}
          onCancel={closeRejectDialog}
          onConfirm={handleReject}
          submitting={actionLoading === rejectTarget.publicId}
          confirmLabel="Reject rider"
        />
      )}
    </div>
  );
};

export default RiderPanel;