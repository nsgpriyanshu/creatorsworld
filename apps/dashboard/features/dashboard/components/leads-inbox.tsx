"use client";

import { useState, useTransition } from "react";
import { Inbox, LoaderCircle, Mail, MapPin } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { toast } from "@repo/ui/components/ui/sonner";
import {
  LEAD_STATUSES,
  type LeadRecord,
  type LeadStatus,
} from "../lib/company-schema";
import { formatShortDate } from "../lib/formatters";
import { updateLeadStatusAction } from "../server/company-actions";

type LeadsInboxProps = {
  initialLeads: LeadRecord[];
  errorMessage?: string;
};

type LeadFilter = "all" | LeadStatus;

const LEAD_FILTERS: { value: LeadFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "archived", label: "Archived" },
];

const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  archived: "Archived",
};

const LEAD_BADGE_STYLE: Record<LeadStatus, string> = {
  new: "border-sky-600/30 bg-sky-600/10 text-sky-700 dark:text-sky-300",
  contacted:
    "border-amber-600/30 bg-amber-600/10 text-amber-700 dark:text-amber-300",
  qualified:
    "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
  archived: "border-border bg-muted/40 text-muted-foreground",
};

export function LeadsInbox({ initialLeads, errorMessage }: LeadsInboxProps) {
  const [leads, setLeads] = useState(initialLeads);
  const [filter, setFilter] = useState<LeadFilter>("all");
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredLeads =
    filter === "all" ? leads : leads.filter((lead) => lead.status === filter);

  const visibleLeads = filteredLeads.slice(0, 6);

  function handleLeadStatusChange(leadId: string, status: LeadStatus) {
    setActiveLeadId(leadId);
    startTransition(async () => {
      const result = await updateLeadStatusAction({ leadId, status });
      setActiveLeadId(null);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setLeads((current) =>
        current.map((lead) =>
          lead.id === leadId ? { ...lead, status: result.data.status } : lead,
        ),
      );
      toast.success(`Lead moved to ${LEAD_STATUS_LABEL[result.data.status]}.`);
    });
  }

  return (
    <Card className="border border-dashed border-border shadow-none" id="leads">
      <CardHeader className="border-b border-dashed border-border">
        <div className="flex items-center gap-2">
          <Inbox aria-hidden="true" className="size-4 text-muted-foreground" />
          <CardTitle>Leads &amp; contact inquiries</CardTitle>
        </div>
        <CardDescription>
          Triage inbound client requests from your website contact form.
        </CardDescription>
        <CardAction>
          <Badge variant="outline">{leads.length} total</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMessage ? (
          <div className="rounded-xl border border-dashed border-destructive/40 bg-destructive/5 p-4 text-xs text-destructive">
            Unable to load contact inquiries: {errorMessage}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5">
              {LEAD_FILTERS.map((item) => {
                const count =
                  item.value === "all"
                    ? leads.length
                    : leads.filter((lead) => lead.status === item.value).length;
                const active = filter === item.value;

                return (
                  <Button
                    key={item.value}
                    onClick={() => setFilter(item.value)}
                    size="xs"
                    type="button"
                    variant={active ? "default" : "outline"}
                  >
                    {item.label}
                    <span className="font-mono text-[11px] opacity-75">
                      {count}
                    </span>
                  </Button>
                );
              })}
            </div>

            {visibleLeads.length === 0 ? (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center">
                <Mail
                  aria-hidden="true"
                  className="mb-2 size-5 text-muted-foreground"
                />
                <p className="text-sm font-medium">No matching leads</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Submissions from your public contact form will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-dashed divide-border rounded-xl border border-dashed border-border">
                {visibleLeads.map((lead) => {
                  const fullName =
                    `${lead.first_name} ${lead.last_name}`.trim();
                  const isUpdating = isPending && activeLeadId === lead.id;

                  return (
                    <div className="space-y-2.5 p-4" key={lead.id}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium">{fullName}</p>
                            <Badge
                              className={`h-6 px-2.5 text-xs ${LEAD_BADGE_STYLE[lead.status]}`}
                              variant="outline"
                            >
                              {LEAD_STATUS_LABEL[lead.status]}
                            </Badge>
                            {lead.plan && (
                              <Badge
                                className="h-6 px-2.5 text-xs"
                                variant="outline"
                              >
                                {lead.plan}
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <a
                              className="underline-offset-4 hover:text-foreground hover:underline"
                              href={`mailto:${lead.email}`}
                            >
                              {lead.email}
                            </a>
                            <span className="inline-flex items-center gap-1">
                              <MapPin aria-hidden="true" className="size-3" />
                              {lead.country}
                            </span>
                            {lead.company_size && (
                              <span>Team: {lead.company_size}</span>
                            )}
                            <span>{formatShortDate(lead.created_at)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isUpdating && (
                            <LoaderCircle
                              aria-hidden="true"
                              className="size-3.5 animate-spin text-muted-foreground"
                            />
                          )}
                          <select
                            aria-label={`Status for ${fullName}`}
                            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                            disabled={isUpdating}
                            onChange={(event) => {
                              const nextStatus = LEAD_STATUSES.find(
                                (candidate) => candidate === event.target.value,
                              );
                              if (nextStatus) {
                                handleLeadStatusChange(lead.id, nextStatus);
                              }
                            }}
                            value={lead.status}
                          >
                            {LEAD_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {LEAD_STATUS_LABEL[status]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {lead.message}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
