import type {
  extraServiceProps,
  reservationDetailsData,
} from "../../../components/Utilities/Types/types";

type bookedPackages = reservationDetailsData["getPackageDtoList"];

/** The booked row of a package (same rule as the API: the first one when it was booked twice) */
export const findBookedPackage = (
  booked: bookedPackages | undefined,
  packageId: string | number | undefined,
) =>
  (booked ?? []).find(
    (pkg) => String(pkg.getPackageDto?.id) === String(packageId),
  );

/**
 * Price of a package row. A booked package keeps the discount it was booked with: it is read from
 * the saved total, because the package's own discount may have changed since.
 */
export const getPackagePrice = (
  basePrice: number,
  pkg: { discount?: unknown; isPercentage?: unknown } | undefined,
  booked?: bookedPackages[number],
) => {
  const discount = Number(pkg?.discount) || 0;
  const isPercentage =
    pkg?.isPercentage === true || pkg?.isPercentage === "true";
  const currentDiscount = Math.min(
    basePrice,
    isPercentage ? (basePrice * discount) / 100 : discount,
  );

  let discountAmount = currentDiscount;
  if (booked?.totalAmount != null && Number(booked.packageAmount) === basePrice) {
    const net =
      Number(booked.totalAmount) -
      (booked.reservationPackageExtraServices ?? []).reduce(
        (sum, extra) => sum + (Number(extra.price) || 0),
        0,
      );
    if (net >= 0 && net <= basePrice) discountAmount = basePrice - net;
  }

  return {
    discountAmount,
    priceAfterDiscount: basePrice - discountAmount,
    /** Only when the discount really is the package's current percentage */
    discountPercent:
      isPercentage && Math.abs(discountAmount - currentDiscount) < 0.01
        ? discount
        : null,
  };
};

/**
 * The extra services a reservation row can show: the ones the package offers now, plus the booked
 * ones it no longer offers (saving a package replaces its extra services). Without them the booked
 * extra worker, its price and its transportation would disappear when the reservation is edited.
 * Whatever was booked keeps its booked price.
 */
export const withBookedExtras = (
  offered: extraServiceProps[] | undefined,
  booked: bookedPackages | undefined,
  packageId: string | number | undefined,
): (extraServiceProps & { isRetired?: boolean })[] => {
  const bookedExtras =
    findBookedPackage(booked, packageId)?.reservationPackageExtraServices ?? [];
  const result: (extraServiceProps & { isRetired?: boolean })[] = (
    offered ?? []
  ).map((item) => {
    const bookedExtra = bookedExtras.find(
      (extra) => String(extra.id) === String(item.id),
    );
    return bookedExtra ? { ...item, price: bookedExtra.price } : item;
  });
  bookedExtras.forEach((extra) => {
    if (result.some((item) => String(item.id) === String(extra.id))) return;
    result.push({
      // ids are numbers at runtime; the form compares them with the stored ones
      id: extra.id as unknown as string,
      name: extra.service,
      arName: extra.arName || extra.service,
      price: extra.price,
      numberOfWorkers: extra.numberOfWorkers ?? 0,
      isRetired: true,
    });
  });
  return result;
};

/**
 * Totals of a saved reservation, for the details page and its PDF. The total is the saved one;
 * the lines are rebuilt from today's data, so whatever they don't explain (membership discount,
 * a transportation fee changed after booking) is returned as an adjustment.
 */
export const getReservationTotals = (reservation: reservationDetailsData) => {
  let packagesTotal = 0;
  let totalWorkers = 0;

  (reservation.getPackageDtoList ?? []).forEach((pkg) => {
    const count = Number(pkg.count) || 1;
    const extras = pkg.reservationPackageExtraServices ?? [];
    const basePrice = Number(pkg.packageAmount ?? pkg.getPackageDto?.price) || 0;

    packagesTotal +=
      (getPackagePrice(basePrice, pkg.getPackageDto, pkg).priceAfterDiscount +
        extras.reduce((sum, extra) => sum + (Number(extra.price) || 0), 0)) *
      count;
    // Same rule as the API: package workers x count + the workers of its extra services
    totalWorkers +=
      (Number(pkg.getPackageDto?.numberOfWorkers) || 0) * count +
      extras.reduce((sum, extra) => sum + (Number(extra.numberOfWorkers) || 0), 0);
  });

  const transportationFee =
    Number(reservation.getTransportationFeesDetails?.fee) || 0;
  const transportationTotal = totalWorkers * transportationFee;
  const extraToolsTotal = (reservation.extraTools ?? []).reduce(
    (sum, line) => sum + (Number(line.price) || 0),
    0,
  );
  const linesTotal = packagesTotal + transportationTotal + extraToolsTotal;
  const total =
    (Number(reservation.reservationAmount) || 0) +
    (Number(reservation.discountAmount) || 0);

  return {
    totalWorkers,
    transportationFee,
    transportationTotal,
    extraToolsTotal,
    total,
    adjustment: Math.round((total - linesTotal) * 100) / 100,
  };
};
