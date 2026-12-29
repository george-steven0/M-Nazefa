import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import TajawalRegular from "../../../assets/fonts/Tajawal-Regular.ttf";
import TajawalBold from "../../../assets/fonts/Tajawal-Bold.ttf";
import dayjs from "dayjs";
import { egyptNow } from "../../../components/Utilities/helper";
import { useTranslation } from "react-i18next";
import type {
  clientFormPropsType,
  reservationDetailsData,
} from "../../../components/Utilities/Types/types";

import { getPackagePrice, getReservationTotals } from "./reservationTotals";

type pdfAddress = NonNullable<clientFormPropsType["address"]>[number];

// Tajawal covers both Arabic and Latin, so mixed / RTL text renders and is
// shaped correctly. Helvetica has no Arabic glyphs, which was causing the
// overlapping / garbled text in fields like landmark & description.
Font.register({
  family: "Tajawal",
  fonts: [
    { src: TajawalRegular, fontWeight: "normal" },
    { src: TajawalBold, fontWeight: "bold" },
  ],
});

// Keep each word intact (prevents mis-positioned glyphs on wrap).
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Tajawal",
    fontSize: 11,
    color: "#374151",
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 2,
    borderBottomColor: "#f97316",
    paddingBottom: 15,
    marginBottom: 20,
  },
  headerText: {
    flexDirection: "column",
  },
  headerTitle: {
    fontSize: 24,
    color: "#1a365d",
    fontFamily: "Tajawal",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Tajawal",
    fontWeight: "bold",
    color: "#1a365d",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 4,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    marginBottom: 8,
  },
  col: {
    flex: 1,
  },
  label: {
    fontSize: 9,
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  value: {
    fontSize: 11,
    color: "#111827",
    fontFamily: "Tajawal",
    fontWeight: "bold",
  },
  card: {
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    marginRight: 10,
  },
  cardNoMargin: {
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 8,
  },
  flexRow: {
    flexDirection: "row",
  },
  packagesSection: {
    marginTop: 10,
  },
  packageCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#ffffff",
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 8,
    marginBottom: 8,
  },
  packageTitle: {
    fontSize: 13,
    fontFamily: "Tajawal",
    fontWeight: "bold",
    color: "#1a365d",
  },
  packageAmount: {
    fontSize: 13,
    fontFamily: "Tajawal",
    fontWeight: "bold",
    color: "#f97316",
  },
  extraServiceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  extraServiceText: {
    fontSize: 10,
    color: "#4b5563",
  },
  summaryContainer: {
    marginTop: 20,
    alignItems: "flex-end",
  },
  summaryBox: {
    width: 250,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    overflow: "hidden",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    backgroundColor: "#f9fafb",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  summaryTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#1a365d",
  },
  summaryTotalText: {
    color: "#ffffff",
    fontFamily: "Tajawal",
    fontWeight: "bold",
    fontSize: 14,
  },
  summaryText: {
    color: "#374151",
    fontFamily: "Tajawal",
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    color: "#9ca3af",
    fontSize: 9,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 10,
  },
  workersWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  workerChip: {
    flexDirection: "column",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    backgroundColor: "#f9fafb",
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
    minWidth: 120,
  },
  workerLabel: {
    fontSize: 8,
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  workerName: {
    fontSize: 11,
    color: "#111827",
    fontFamily: "Tajawal",
    fontWeight: "bold",
  },
  ruleItem: {
    flexDirection: "row",
    marginBottom: 3,
  },
  ruleBullet: {
    fontSize: 10,
    color: "#f97316",
    marginRight: 6,
    lineHeight: 1.4,
  },
  ruleText: {
    fontSize: 9,
    color: "#4b5563",
    flex: 1,
    lineHeight: 1.4,
  },
});

export const ReservationDetailsPdf = ({
  data,
  customer,
  address,
}: {
  data: reservationDetailsData;
  customer?: clientFormPropsType;
  address?: pdfAddress;
}) => {
  const { t } = useTranslation();
  if (!data)
    return (
      <Document>
        <Page size="A4">
          <Text>{t("NO_DATA_FOUND")}</Text>
        </Page>
      </Document>
    );

  // const phoneNumbersObj = data.phoneNumbers || [{ id: 1, phone: "N/A" }];

  const {
    totalWorkers,
    transportationFee,
    transportationTotal,
    extraToolsTotal,
    adjustment,
    total,
  } = getReservationTotals(data);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{t("RESERVATION_DETAILS")}</Text>
            <Text style={styles.headerSubtitle}>REF: #{data.id || "N/A"}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.label}>{t("DATE")}</Text>
            <Text style={styles.value}>
              {data.reservationDate
                ? dayjs(data.reservationDate).format("DD/MM/YYYY")
                : "N/A"}
            </Text>
            <Text style={[styles.label, { marginTop: 4 }]}>{t("TIME")}</Text>
            <Text style={styles.value}>
              {data.reservationDate
                ? dayjs(data.reservationDate).format("hh:mm A")
                : "N/A"}
            </Text>
          </View>
        </View>

        {/* Customer Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("CUSTOMER_INFORMATION")}</Text>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("FIRST_NAME")}</Text>
              <Text style={styles.value}>
                {customer?.firstName ||
                  data.customerName?.split(" ")[0] ||
                  "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("MIDDLE_NAME")}</Text>
              <Text style={styles.value}>{customer?.middleName || "N/A"}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("LAST_NAME")}</Text>
              <Text style={styles.value}>{customer?.lastName || "N/A"}</Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("NATIONAL_ID")}</Text>
              <Text style={styles.value}>
                {(customer?.idNumber as string) ||
                  data.customerNationalId ||
                  "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("PHONE")}</Text>
              <Text style={styles.value}>
                {customer?.phoneNumbers?.map((p) => p.phoneNumber).join(", ") ||
                  data.customerPhoneNumbers
                    ?.map((p) => p.phoneNumber)
                    .join(", ") ||
                  "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("EMAIL")}</Text>
              <Text style={styles.value}>{customer?.email || "N/A"}</Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("CUSTOMER_TYPE")}</Text>
              <Text style={styles.value}>
                {customer?.customerTypeName || "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("HAS_MEMBERSHIP")}</Text>
              <Text style={styles.value}>
                {customer?.hasMembership ? t("YES") : t("NO")}
              </Text>
            </View>
            {/* <View style={styles.col}>
              <Text style={styles.label}>Membership Number</Text>
              <Text style={styles.value}>
                {customer?.memberShipNumber || "N/A"}
              </Text>
            </View> */}
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("WHATSAPP")}</Text>
              <Text style={styles.value}>
                {(customer?.whatsAppNumber as string) || "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("OLD_CUSTOMER")}</Text>
              <Text style={styles.value}>
                {customer?.isOld ? t("YES") : t("NO")}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("NO_OF_RESERVATIONS")}</Text>
              <Text style={styles.value}>
                {(customer?.noOfReservations as string) || "0"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("LAST_RESERVATION_DATE")}</Text>
              <Text style={styles.value}>
                {customer?.lastReservationDate
                  ? dayjs(customer.lastReservationDate).format("DD/MM/YYYY")
                  : "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("CUSTOMER_FAVOURITES")}</Text>
              <Text style={styles.value}>
                {`${customer?.customerFavourites?.favoriteList?.length || 0} Fav / ${customer?.customerFavourites?.notRecommendedWorkerList?.length || 0} Not Rec`}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("GENERAL_NOTES")}</Text>
              <Text style={styles.value}>
                {customer?.generalNotes || "N/A"}
              </Text>
            </View>
          </View>
        </View>

        {/* Selected Address Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t("SELECTED_ADDRESS_DETAILS")}
          </Text>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("ADDRESS")}</Text>
              <Text style={styles.value}>
                {data.customerAddressName || "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("CITY")}</Text>
              <Text style={styles.value}>
                {data.cityName || address?.cityName?.toString() || "N/A"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("AREA")}</Text>
              <Text style={styles.value}>
                {data.areaName || address?.areaName?.toString() || "N/A"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("STREET")}</Text>
              <Text style={styles.value}>{address?.street || "N/A"}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("APARTMENT")}</Text>
              <Text style={styles.value}>{address?.apartment || "N/A"}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("FLOOR")}</Text>
              <Text style={styles.value}>
                {address?.floor?.toString() || "N/A"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("LANDMARK")}</Text>
              <Text style={styles.value}>
                {address?.landMark || address?.landmark || "N/A"}
              </Text>
            </View>
            <View style={[styles.col, { flex: 2 }]}>
              <Text style={styles.label}>{t("DESCRIPTION")}</Text>
              <Text style={styles.value}>
                {address?.fullDescription || "N/A"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("NOTES")}</Text>
              <Text style={styles.value}>{address?.notes || "N/A"}</Text>
            </View>
          </View>
        </View>

        {/* Building Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("BUILDING_DETAILS")}</Text>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("SPACE")}</Text>
              <Text style={styles.value}>{address?.space || "N/A"}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("KITCHENS")}</Text>
              <Text style={styles.value}>
                {address?.numberOfKitchens?.toString() || "0"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("BEDROOMS")}</Text>
              <Text style={styles.value}>
                {address?.numberOfBedrooms?.toString() || "0"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("BATHROOMS")}</Text>
              <Text style={styles.value}>
                {address?.numberOfBathrooms?.toString() || "0"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("NUMBER_OF_LIVING_ROOMS")}</Text>
              <Text style={styles.value}>
                {address?.numberOfLivingRooms?.toString() || "0"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("NUMBER_OF_RECEPTION_ROOMS")}</Text>
              <Text style={styles.value}>
                {address?.numberOfReceptionrooms?.toString() || "0"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("FLOORS")}</Text>
              <Text style={styles.value}>
                {address?.noOfFloors?.toString() ||
                  address?.numberOfFloors?.toString() ||
                  "0"}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("WINDOWS")}</Text>
              <Text style={styles.value}>
                {address?.numberOfWindows?.toString() || "0"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("HAS_PETS")}</Text>
              <Text style={styles.value}>
                {address?.hasPets ? t("YES") : t("NO")}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("INSECTS")}</Text>
              <Text style={styles.value}>
                {data.insects ? t("YES") : t("NO")}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("RODENTS")}</Text>
              <Text style={styles.value}>
                {data.rodents ? t("YES") : t("NO")}
              </Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("APARTMENT_CLOSING_PERIOD")}</Text>
              <Text style={styles.value}>
                {data.apartmentClosingPeriod || "N/A"}
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("GENERAL_COMMENTS")}</Text>
              <Text style={styles.value}>{data.generalComments || "N/A"}</Text>
            </View>
          </View>
        </View>

        {/* Workers — keep the whole section together so it never splits
            across a page (short enough to fit one page). */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>{t("WORKERS")}</Text>
          {data.reservationWorkers && data.reservationWorkers.length > 0 ? (
            <View style={styles.workersWrap}>
              {data.reservationWorkers.map((worker, index: number) => (
                <View key={index} style={styles.workerChip} wrap={false}>
                  <Text style={styles.workerLabel}>{t("WORKER")}</Text>
                  <Text style={styles.workerName}>
                    {worker.workerName || "N/A"}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.value}>{t("NA")}</Text>
          )}
        </View>

        {/* Packages Section */}
        <View style={styles.packagesSection} wrap>
          <Text style={styles.sectionTitle}>{t("SELECTED_PACKAGES")}</Text>

          {(data.getPackageDtoList || []).map((pkg, index: number) => {
            const packageDto = pkg.getPackageDto || {};
            const extraServices = pkg.reservationPackageExtraServices || [];
            const count = Number(pkg.count) || 1;
            const basePrice =
              Number(pkg.packageAmount ?? packageDto.price) || 0;
            const { discountAmount, priceAfterDiscount, discountPercent } =
              getPackagePrice(basePrice, packageDto, pkg);
            const extraServicesTotal = extraServices.reduce(
              (sum, es) => sum + (Number(es.price) || 0),
              0,
            );
            const calculatedTotal =
              (priceAfterDiscount + extraServicesTotal) * count;

            return (
              <View key={index} style={styles.packageCard}>
                <View style={styles.packageHeader}>
                  {/* use title directly, assuming standard font for pdf. Arabic might not render correctly without custom fonts, but keeping it simple as requested */}
                  <Text style={styles.packageTitle}>
                    {packageDto.title || t("PACKAGE")}
                  </Text>
                  <Text style={styles.packageAmount}>
                    {calculatedTotal.toLocaleString()} L.E
                  </Text>
                </View>

                <View style={styles.row}>
                  <View style={styles.col}>
                    <Text style={styles.label}>{t("BASE_PRICE")}</Text>
                    <Text style={styles.value}>
                      {basePrice} L.E {count > 1 ? `x ${count}` : ""}
                    </Text>
                  </View>
                  <View style={styles.col}>
                    <Text style={styles.label}>{t("WORKERS")}</Text>
                    <Text style={styles.value}>
                      {packageDto.numberOfWorkers || "N/A"}
                    </Text>
                  </View>
                  <View style={styles.col}>
                    <Text style={styles.label}>{t("ROOMS")}</Text>
                    <Text style={styles.value}>
                      {packageDto.numberOfRooms || "N/A"}
                    </Text>
                  </View>
                </View>

                {discountAmount > 0 && (
                  <View style={[styles.row, { marginTop: 4 }]}>
                    <View style={styles.col}>
                      <Text style={styles.label}>{t("DISCOUNT")}</Text>
                      <Text style={[styles.value, { color: "#ef4444" }]}>
                        - {discountAmount.toLocaleString()} L.E (
                        {discountPercent != null ? `${discountPercent}%` : t("FIXED")})
                      </Text>
                    </View>
                  </View>
                )}

                {extraServices.length > 0 && (
                  <View style={{ marginTop: 8 }}>
                    <Text style={styles.label}>{t("EXTRA_SERVICES")}</Text>
                    {extraServices.map((es, esIdx) => (
                      <View key={esIdx} style={styles.extraServiceItem}>
                        <Text style={styles.extraServiceText}>
                          • {es.service}
                          {Number(es.numberOfWorkers) > 0
                            ? ` (+${es.numberOfWorkers} ${t("WORKERS")})`
                            : ""}
                        </Text>
                        <Text style={styles.extraServiceText}>
                          + {Number(es.price).toLocaleString()} L.E
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {Array.isArray(packageDto.rules) &&
                  packageDto.rules.length > 0 && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={styles.label}>{t("RULES")}</Text>
                      {packageDto.rules.map((rule: string, rIdx: number) => (
                        <View key={rIdx} style={styles.ruleItem}>
                          <Text style={styles.ruleBullet}>•</Text>
                          <Text style={styles.ruleText}>{rule}</Text>
                        </View>
                      ))}
                    </View>
                  )}
              </View>
            );
          })}
        </View>

        {/* Summary Footer */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryBox}>
            {transportationFee > 0 && totalWorkers > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>
                  {t("TRANSPORTATION_FEES")} ({totalWorkers} ×{" "}
                  {transportationFee.toLocaleString()})
                </Text>
                <Text style={styles.summaryText}>
                  {transportationTotal.toLocaleString()} L.E
                </Text>
              </View>
            )}
            {(
              [
                ["RESERVATION_EXTRA_TOOLS", extraToolsTotal],
                ["RESERVATION_ADJUSTMENT", adjustment],
              ] as const
            ).map(([label, amount]) =>
              amount !== 0 ? (
                <View key={label} style={styles.summaryRow}>
                  <Text style={styles.summaryText}>{t(label)}</Text>
                  <Text style={styles.summaryText}>
                    {amount > 0 ? "" : "- "}
                    {Math.abs(amount).toLocaleString()} L.E
                  </Text>
                </View>
              ) : null,
            )}
            <View style={styles.summaryTotal}>
              <Text style={styles.summaryTotalText}>{t("TOTAL_AMOUNT")}</Text>
              <Text style={styles.summaryTotalText}>
                {total.toLocaleString()} L.E
              </Text>
            </View>
            {Number(data?.discountAmount) > 0 && (
              <>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryText}>
                    {t("DISCOUNT")} (
                    {data?.discountType === "Percentage"
                      ? `${data?.discountValue}%`
                      : `${Number(data?.discountValue).toLocaleString()} L.E`}
                    )
                  </Text>
                  <Text style={styles.summaryText}>
                    - {Number(data?.discountAmount).toLocaleString()} L.E
                  </Text>
                </View>
                <View style={styles.summaryTotal}>
                  <Text style={styles.summaryTotalText}>{t("FINAL_AMOUNT")}</Text>
                  <Text style={styles.summaryTotalText}>
                    {Number(data?.reservationAmount).toLocaleString()} L.E
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          {t("GENERATED_ON")} {egyptNow().format("DD/MM/YYYY hh:mm A")} • Madame
          Nazifa Services
        </Text>
      </Page>
    </Document>
  );
};
