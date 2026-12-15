"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RotateCcw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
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
import type {
  ProductOrderRecord,
  ProductOrderStatus,
} from "../lib/company-schema";
import { formatInr, formatShortDate } from "../lib/formatters";
import { updateProductOrderStatusAction } from "../server/company-actions";

type OrdersManagerProps = {
  initialOrders: ProductOrderRecord[];
  errorMessage?: string;
};

type OrderFilter = "all" | ProductOrderStatus;

const ORDER_FILTERS: { value: OrderFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending_review", label: "Pending review" },
  { value: "paid", label: "Paid" },
  { value: "awaiting_payment", label: "Awaiting UPI" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_BADGE_MAP: Record<
  ProductOrderStatus,
  { label: string; className: string }
> = {
  pending_review: {
    label: "Pending review",
    className:
      "border-amber-600/30 bg-amber-600/10 text-amber-700 dark:text-amber-300",
  },
  paid: {
    label: "Paid",
    className:
      "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300",
  },
  awaiting_payment: {
    label: "Awaiting payment",
    className: "border-border bg-muted/40 text-muted-foreground",
  },
  rejected: {
    label: "Rejected",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

export function OrdersManager({
  initialOrders,
  errorMessage,
}: OrdersManagerProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  const visibleOrders = filteredOrders.slice(0, 8);

  function handleStatusChange(orderId: string, nextStatus: ProductOrderStatus) {
    setActiveOrderId(orderId);
    startTransition(async () => {
      const result = await updateProductOrderStatusAction({
        orderId,
        status: nextStatus,
      });

      setActiveOrderId(null);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: result.data.status,
                verified_at:
                  result.data.status === "paid"
                    ? new Date().toISOString()
                    : null,
              }
            : order,
        ),
      );

      const label =
        nextStatus === "paid"
          ? "Order marked as paid."
          : nextStatus === "rejected"
            ? "Order marked as rejected."
            : "Order moved back to review.";
      toast.success(label);
    });
  }

  return (
    <Card
      className="border border-dashed border-border shadow-none"
      id="orders"
    >
      <CardHeader className="border-b border-dashed border-border">
        <div className="flex items-center gap-2">
          <ShoppingBag
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <CardTitle>Product orders &amp; payment review</CardTitle>
        </div>
        <CardDescription>
          Verify customer UPI payment references from Creator&apos;s World
          checkout.
        </CardDescription>
        <CardAction>
          <Badge variant="outline">{orders.length} total</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMessage ? (
          <div className="rounded-xl border border-dashed border-destructive/40 bg-destructive/5 p-4 text-xs text-destructive">
            Unable to load product orders: {errorMessage}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5">
              {ORDER_FILTERS.map((item) => {
                const count =
                  item.value === "all"
                    ? orders.length
                    : orders.filter((order) => order.status === item.value)
                        .length;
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

            {visibleOrders.length === 0 ? (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center">
                <Clock3
                  aria-hidden="true"
                  className="mb-2 size-5 text-muted-foreground"
                />
                <p className="text-sm font-medium">No matching orders</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Product orders from your storefront will show up here for
                  verification.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-dashed divide-border rounded-xl border border-dashed border-border">
                {visibleOrders.map((order) => {
                  const statusMeta = STATUS_BADGE_MAP[order.status];
                  const isUpdating = isPending && activeOrderId === order.id;

                  return (
                    <div
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      key={order.id}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium">
                            {order.product_title}
                          </p>
                          <Badge
                            className={`h-6 px-2.5 text-xs ${statusMeta.className}`}
                            variant="outline"
                          >
                            {statusMeta.label}
                          </Badge>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.customer_email}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-mono font-medium text-foreground">
                            {formatInr(order.amount_inr)}
                          </span>
                          <span>
                            Ref:{" "}
                            <span className="font-mono text-foreground">
                              {order.payment_reference ?? "Not submitted"}
                            </span>
                          </span>
                          <span>{formatShortDate(order.created_at)}</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {order.status === "pending_review" ||
                        order.status === "awaiting_payment" ? (
                          <>
                            <Button
                              disabled={isUpdating}
                              onClick={() =>
                                handleStatusChange(order.id, "paid")
                              }
                              size="xs"
                              type="button"
                              variant="default"
                            >
                              {isUpdating ? (
                                <LoaderCircle
                                  aria-hidden="true"
                                  className="animate-spin"
                                />
                              ) : (
                                <CheckCircle2 aria-hidden="true" />
                              )}
                              Verify
                            </Button>
                            <Button
                              disabled={isUpdating}
                              onClick={() =>
                                handleStatusChange(order.id, "rejected")
                              }
                              size="xs"
                              type="button"
                              variant="outline"
                            >
                              <XCircle aria-hidden="true" />
                              Reject
                            </Button>
                          </>
                        ) : (
                          <Button
                            disabled={isUpdating}
                            onClick={() =>
                              handleStatusChange(order.id, "pending_review")
                            }
                            size="xs"
                            type="button"
                            variant="outline"
                          >
                            {isUpdating ? (
                              <LoaderCircle
                                aria-hidden="true"
                                className="animate-spin"
                              />
                            ) : (
                              <RotateCcw aria-hidden="true" />
                            )}
                            Reopen review
                          </Button>
                        )}
                      </div>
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
