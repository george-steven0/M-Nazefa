import { useCallback, useEffect, useState } from "react";
import { useWatch, type Control } from "react-hook-form";
import type {
  reservationDetailsData,
  reservationFormProps,
} from "../../../components/Utilities/Types/types";
import {
  findBookedPackage,
  getPackagePrice,
  withBookedExtras,
} from "./reservationTotals";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  useGetAllPackagesExtraServiceQuery,
  useGetPackageByIdQuery,
} from "../../../components/APIs/Packages/PACKAGES_QUERY";
import { useAppSelector } from "../../../components/APIs/store";
import { Divider, Skeleton, Tag } from "antd";
import { useTranslation } from "react-i18next";

// ─── Per-Package Summary Row ─────────────────────────────────────────────────

type PackageSummaryRowProps = {
  index: number;
  control: Control<reservationFormProps>;
  onUpdateRow: (
    index: number,
    data: { total: number; workers: number },
  ) => void;
  /** Edit mode: what the reservation already has */
  bookedPackages?: reservationDetailsData["getPackageDtoList"];
};

function PackageSummaryRow({
  index,
  control,
  onUpdateRow,
  bookedPackages,
}: PackageSummaryRowProps) {
  const { lang } = useAppSelector((state) => state?.lang);
  const { t } = useTranslation();

  const packageId = useWatch({
    control,
    name: `addReservationPackagesDtos.${index}.packageId` as const,
  });

  const selectedExtraServices = useWatch({
    control,
    name: `addReservationPackagesDtos.${index}.reservationPackageExtraServices` as const,
  });

  // The amount the reservation will send: the package price, or the unit-scenario /
  // staff-typed price when the unit details set one
  const packageAmount = useWatch({
    control,
    name: `addReservationPackagesDtos.${index}.packageAmount` as const,
  });

  const { data: packageById, isLoading: packageLoading } =
    useGetPackageByIdQuery(
      packageId ? { id: packageId.toString() } : skipToken,
    );

  const { data: extraServices, isLoading: extraServicesLoading } =
    useGetAllPackagesExtraServiceQuery(
      packageId ? { id: packageId.toString() } : skipToken,
    );

  const pkg = packageById?.data;

  // ── Discount calculation ──────────────────────────────────────────────────
  const basePrice = !pkg
    ? 0
    : packageAmount !== "" && packageAmount != null
      ? Number(packageAmount) || 0
      : Number(pkg.price) || 0;
  const { discountAmount, priceAfterDiscount, discountPercent } =
    getPackagePrice(
      basePrice,
      pkg,
      findBookedPackage(bookedPackages, packageId),
    );

  // ── Selected extra services ────────────────────────────────────────────────
  // Each selection is pushed as its own array entry, so the same extra
  // service can appear more than once — quantity is how many times its id
  // occurs.
  const quantityByExtraServiceId = new Map<string | number, number>();
  (selectedExtraServices ?? []).forEach((s) => {
    if (!s?.packageExtraServiceId) return;
    const id = s.packageExtraServiceId;
    quantityByExtraServiceId.set(id, (quantityByExtraServiceId.get(id) || 0) + 1);
  });

  const checkedExtras = withBookedExtras(
    extraServices?.data,
    bookedPackages,
    packageId,
  )
    .filter((es) => quantityByExtraServiceId.has(es.id as string | number))
    .map((es) => ({
      ...es,
      quantity: quantityByExtraServiceId.get(es.id as string | number) || 0,
    }));

  const extraServicesTotal = checkedExtras.reduce(
    (sum, es) => sum + (Number(es.price) || 0) * es.quantity,
    0,
  );

  const rowTotal = pkg ? priceAfterDiscount + extraServicesTotal : 0;

  // Extra workers required by the checked extra services.
  const extraServicesWorkers = checkedExtras.reduce(
    (sum, es) => sum + (Number(es.numberOfWorkers) || 0) * es.quantity,
    0,
  );

  // Number of workers this package needs (drives the transportation cost):
  // the package's base workers + workers required by its checked extra services.
  const workers = pkg
    ? (Number(pkg.numberOfWorkers) || 0) + extraServicesWorkers
    : 0;

  useEffect(() => {
    onUpdateRow(index, { total: rowTotal, workers });
  }, [index, rowTotal, workers, onUpdateRow]);

  if (!packageId) return null;

  if (packageLoading || extraServicesLoading) {
    return <Skeleton active paragraph={{ rows: 2 }} />;
  }

  if (!pkg) return null;

  const packageName =
    lang === "ar"
      ? (pkg as { arTitle?: string }).arTitle || pkg.title
      : pkg.title;

  return (
    <div className="flex flex-col gap-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
      {/* Package name + base price */}
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[#1D1B1B] capitalize">
          {packageName}
        </span>
        <span className="text-gray-700 font-medium">
          {basePrice.toLocaleString()} {t("EGP")}
        </span>
      </div>

      {/* Discount row */}
      {discountAmount > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">
            {t("DISCOUNT")}{" "}
            <Tag color="volcano" className="ms-1">
              {discountPercent != null
                ? `${discountPercent}%`
                : `${discountAmount.toLocaleString()} ${t("EGP")}`}
            </Tag>
          </span>
          <span className="text-red-500">
            - {discountAmount.toLocaleString()} {t("EGP")}
          </span>
        </div>
      )}

      {/* Price after discount */}
      {discountAmount > 0 && (
        <div className="flex items-center justify-between text-sm font-medium">
          <span className="text-gray-600">{t("PRICE_AFTER_DISCOUNT")}</span>
          <span className="text-green-700">
            {priceAfterDiscount.toLocaleString()} {t("EGP")}
          </span>
        </div>
      )}

      {/* Checked extra services */}
      {checkedExtras.length > 0 && (
        <div className="flex flex-col gap-1 mt-1">
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
            {t("EXTRA_SERVICE_DETAILS")}
          </span>
          {checkedExtras.map((es) => (
            <div
              key={es.id}
              className="flex items-center justify-between text-sm ps-2"
            >
              <span className="text-gray-600 capitalize">
                {lang === "ar" ? es.arName : es.name}
                {es.quantity > 1 && (
                  <span className="ms-1 text-xs text-gray-400">
                    x{es.quantity}
                  </span>
                )}
              </span>
              <span className="text-gray-700 flex items-center gap-2">
                <span>
                  + {(Number(es.price) * es.quantity).toLocaleString()}{" "}
                  {t("EGP")}
                </span>
                {Number(es.numberOfWorkers) > 0 && (
                  <span className="text-xs text-gray-500">
                    (+{Number(es.numberOfWorkers) * es.quantity} {t("WORKERS")})
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Workers (counted towards the transportation cost) */}
      {workers > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">{t("NO_WORKERS")}</span>
          <span className="text-gray-700">{workers}</span>
        </div>
      )}

      {/* Row total */}
      <Divider className="my-1" />
      <div className="flex items-center justify-between font-semibold text-[#1D1B1B]">
        <span>{t("SUBTOTAL")}</span>
        <span>
          {rowTotal.toLocaleString()} {t("EGP")}
        </span>
      </div>
    </div>
  );
}

// ─── Main Summary Component ───────────────────────────────────────────────────

type ReservationSummaryProps = {
  control: Control<reservationFormProps>;
  onTotalChange?: (total: number) => void;
  /** Customer has a membership: its % is applied by the system, so the final price may be lower */
  hasMembership?: boolean;
  /** Edit mode: what the reservation already has */
  bookedPackages?: reservationDetailsData["getPackageDtoList"];
};

export default function ReservationSummary({
  control,
  onTotalChange,
  hasMembership,
  bookedPackages,
}: ReservationSummaryProps) {
  const { t } = useTranslation();
  const [rows, setRows] = useState<
    Record<number, { total: number; workers: number }>
  >({});

  const packages = useWatch({
    control,
    name: "addReservationPackagesDtos",
  });

  const fee = useWatch({
    control,
    name: "fee",
  });

  const transportationFee = Number(fee) || 0;

  const discountType = useWatch({ control, name: "discountType" });
  const discountValueRaw = useWatch({ control, name: "discountValue" });
  const extraTools = useWatch({ control, name: "extraTools" });

  // Tools / supplies added while booking: each line's price is for the whole line
  const extraToolsTotal = (extraTools ?? []).reduce(
    (sum, line) => sum + (Number(line?.price) || 0),
    0,
  );

  const handleUpdateRow = useCallback(
    (index: number, data: { total: number; workers: number }) => {
      setRows((prev) => {
        const existing = prev[index];
        if (
          existing &&
          existing.total === data.total &&
          existing.workers === data.workers
        ) {
          return prev;
        }
        return { ...prev, [index]: data };
      });
    },
    [],
  );

  const hasAnyPackage = packages?.some((p) => p?.packageId);

  // Sum of each package's (price after discount + extra services)
  const packagesTotal =
    packages?.reduce((sum, pkg, index) => {
      if (!pkg?.packageId) return sum;
      return sum + (rows[index]?.total || 0);
    }, 0) || 0;

  // Sum of every package's number of workers
  const totalWorkers =
    packages?.reduce((sum, pkg, index) => {
      if (!pkg?.packageId) return sum;
      return sum + (rows[index]?.workers || 0);
    }, 0) || 0;

  // Transportation is charged per worker: total workers × fee
  const transportationTotal = totalWorkers * transportationFee;
  const grandTotal = packagesTotal + transportationTotal + extraToolsTotal;

  // Preview of the reservation discount (same rule as the backend, which recalculates it)
  const discountValue = Number(discountValueRaw) || 0;
  const discountAmount =
    discountType === "Percentage"
      ? Math.round(grandTotal * discountValue) / 100
      : discountType === "Fixed"
        ? Math.min(discountValue, grandTotal)
        : 0;
  const finalTotal = grandTotal - discountAmount;

  // Report the computed total up so the form can submit it.
  useEffect(() => {
    onTotalChange?.(grandTotal);
  }, [grandTotal, onTotalChange]);

  if (!hasAnyPackage) return null;

  return (
    <div className="col-span-full mt-2">
      <div className="rounded-xl border border-[#e5e7eb] shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-mainColor px-5 py-3">
          <h3 className="text-white font-semibold text-lg capitalize">
            {t("RESERVATION_SUMMARY")}
          </h3>
        </div>

        {/* Package rows */}
        <div className="p-4 flex flex-col gap-3">
          {packages?.map((pkg, index) =>
            pkg?.packageId ? (
              <PackageSummaryRow
                key={index}
                index={index}
                control={control}
                onUpdateRow={handleUpdateRow}
                bookedPackages={bookedPackages}
              />
            ) : null,
          )}

          {/* Transportation fee = total workers × fee */}
          {transportationFee > 0 && totalWorkers > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
              <span className="font-medium capitalize text-[#1D1B1B]">
                {t("TRANSPORTATION_FEES")}
                <span className="ms-2 text-xs font-normal normal-case text-gray-500">
                  ({totalWorkers} {t("WORKERS")} ×{" "}
                  {transportationFee.toLocaleString()} {t("EGP")})
                </span>
              </span>
              <span className="text-gray-700">
                + {transportationTotal.toLocaleString()} {t("EGP")}
              </span>
            </div>
          )}

          {/* Tools / supplies added while booking */}
          {extraToolsTotal > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
              <span className="font-medium capitalize text-[#1D1B1B]">
                {t("RESERVATION_EXTRA_TOOLS")}
              </span>
              <span className="text-gray-700">
                + {extraToolsTotal.toLocaleString()} {t("EGP")}
              </span>
            </div>
          )}

          {/* Grand total */}
          <div className="flex items-center justify-between bg-mainColor/10 rounded-lg px-4 py-3 mt-1">
            <span className="font-bold text-mainColor text-lg capitalize">
              {t("TOTAL_AMOUNT")}
            </span>
            <span className="font-bold text-mainColor text-xl">
              {grandTotal.toLocaleString()} {t("EGP")}
            </span>
          </div>

          {/* Reservation discount -> final price */}
          {discountAmount > 0 && (
            <>
              <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3">
                <span className="font-medium capitalize text-green-700">
                  {t("DISCOUNT")}{" "}
                  <span className="text-xs font-normal">
                    (
                    {discountType === "Percentage"
                      ? `${discountValue}%`
                      : `${discountValue.toLocaleString()} ${t("EGP")}`}
                    )
                  </span>
                </span>
                <span className="text-green-700">
                  - {discountAmount.toLocaleString()} {t("EGP")}
                </span>
              </div>
              <div className="flex items-center justify-between bg-mainColor rounded-lg px-4 py-3">
                <span className="font-bold text-white text-lg capitalize">
                  {t("FINAL_AMOUNT")}
                </span>
                <span className="font-bold text-white text-xl">
                  {finalTotal.toLocaleString()} {t("EGP")}
                </span>
              </div>
            </>
          )}

          {hasMembership && (
            <p className="text-xs text-gray-500">
              {t("MEMBERSHIP_DISCOUNT_BY_SYSTEM")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
