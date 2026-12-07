import React, { useEffect, useState } from "react";
import {
  approveRestaurent,
  rejectRestaurent,
  getAllApplications,
} from "../api/dashboard";
import { useAuth } from "../context/AuthContext";
import RiderPanel from "./RiderPanel ";
import {
  Badge,
  Button,
  EmptyState,
  ErrorBanner,
  InfoRow,
  Loading,
  PageShell,
  RejectDialog,
  ReviewCard,
  Tabs,
} from "../components/ui";

const ENTITY_TABS = [
  { key: "restaurants", label: "Restaurants" },
  { key: "riders", label: "Riders" },
];

const RESTAURANT_STATUS = [
  "UNDER_REVIEW",
  "REJECTED",
  "APPROVED_PENDING_PAYMENT",
  "LIVE",
];

const STATUS_LABEL = {
  UNDER_REVIEW: "Under Review",
  REJECTED: "Rejected",
  APPROVED_PENDING_PAYMENT: "Approved · Pending Payment",
  LIVE: "Live",
};

const STATUS_TONE = {
  UNDER_REVIEW: "warning",
  REJECTED: "destructive",
  APPROVED_PENDING_PAYMENT: "info",
  LIVE: "success",
};

const Dashboard = () => {
  const { account } = useAuth();

  const [entity, setEntity] = useState(ENTITY_TABS[0].key);
  const [applications, setApplications] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(RESTAURANT_STATUS[0]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  // Application currently being rejected (the backend requires a reason).
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllApplications(selectedStatus);

      if (Array.isArray(result)) {
        setApplications(result);
      } else if (result && Array.isArray(result.data)) {
        setApplications(result.data);
      } else {
        setApplications([]);
      }
    } catch (e) {
      setError(e.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [selectedStatus]);

  const handleApprove = async (applicationId) => {
    if (!applicationId) {
      setError("Application id is missing.");
      return;
    }
    try {
      setActionLoading(applicationId);
      setError("");
      await approveRestaurent(applicationId);

      await fetchApplications();
    } catch (e) {
      setError(e.message || "Failed to approve application");
    } finally {
      setActionLoading(null);
    }
  };

  const openRejectDialog = (app) => {
    setRejectTarget(app);
    setRejectReason("");
  };

  const closeRejectDialog = () => {
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleReject = async () => {
    const applicationId = rejectTarget?.id;
    const reason = rejectReason.trim();
    if (!applicationId) {
      setError("Application id is missing.");
      return;
    }
    if (!reason) {
      return;
    }
    try {
      setActionLoading(applicationId);
      setError("");
      await rejectRestaurent(applicationId, reason);

      closeRejectDialog();
      await fetchApplications();
    } catch (e) {
      setError(e.message || "Failed to reject application");
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = applications.filter((app) => app.status === selectedStatus);

  return (
    <PageShell
      eyebrow={entity === "riders" ? "Rider verification" : "Restaurant onboarding"}
      title={`Welcome, ${account?.name || "Admin"}`}
      actions={
        entity === "restaurants" && (
          <Button variant="outline" onClick={fetchApplications} disabled={loading}>
            ⟳ Refresh
          </Button>
        )
      }
    >
      {/* Entity tabs — which queue the admin is working */}
      <div className="mb-5 inline-flex rounded-xl border bg-card p-1">
        {ENTITY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setEntity(tab.key)}
            className={`rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
              entity === tab.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {entity === "riders" ? (
        <RiderPanel />
      ) : (
        <>
          <Tabs
            options={RESTAURANT_STATUS.map((key) => ({ key, label: STATUS_LABEL[key] }))}
            value={selectedStatus}
            onChange={setSelectedStatus}
          />

          {loading ? (
            <Loading label="Loading applications…" />
          ) : (
            <>
              <p className="mt-3 mb-5 text-sm text-muted-foreground">
                {filtered.length} application{filtered.length === 1 ? "" : "s"} · {STATUS_LABEL[selectedStatus]}
              </p>

              <ErrorBanner>{error}</ErrorBanner>

              {filtered.length === 0 ? (
                <EmptyState>No applications currently sit in "{STATUS_LABEL[selectedStatus]}".</EmptyState>
              ) : (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4">
                  {filtered.map((app) => {
                    const pending = !["LIVE", "APPROVED_PENDING_PAYMENT", "REJECTED"].includes(app.status);
                    return (
                      <ReviewCard
                        key={app.id}
                        title={app.restaurantName}
                        badge={<Badge tone={STATUS_TONE[app.status]}>{STATUS_LABEL[app.status] || app.status}</Badge>}
                        rows={
                          <>
                            {app.ownerEmail && <InfoRow label="Owner email">{app.ownerEmail}</InfoRow>}
                            {(app.city || app.state) && (
                              <InfoRow label="Location">{[app.city, app.state].filter(Boolean).join(", ")}</InfoRow>
                            )}
                            {typeof app.attemptNumber !== "undefined" && (
                              <InfoRow label="Attempt">#{app.attemptNumber}</InfoRow>
                            )}
                          </>
                        }
                        rejectionReason={app.rejectionReason}
                        processing={actionLoading === app.id}
                        onApprove={pending ? () => handleApprove(app.id) : undefined}
                        onReject={() => openRejectDialog(app)}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}

          {rejectTarget && (
            <RejectDialog
              name={rejectTarget.restaurantName}
              audience="owner"
              placeholder="e.g. FSSAI licence number is invalid"
              value={rejectReason}
              onChange={setRejectReason}
              onCancel={closeRejectDialog}
              onConfirm={handleReject}
              submitting={actionLoading === rejectTarget.id}
              confirmLabel="Reject application"
            />
          )}
        </>
      )}
    </PageShell>
  );
};

export default Dashboard;