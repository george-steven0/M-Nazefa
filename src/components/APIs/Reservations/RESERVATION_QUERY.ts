import type {
  APIParams,
  APIResponse,
  calendarReservationProps,
  dailyCollectionsFilterParams,
  dailyCollectionsReportProps,
  dailyReportFilterParams,
  dailyReservationReportProps,
  revenueFilterParams,
  revenueReportProps,
  holdReservationProps,
  reservationDetailsData,
  reservationFormProps,
  SingleAPIResponse,
  //   SingleAPIResponse,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

type getReservationsParams = APIParams & {
  status?: string;
  date?: string;
};

// Shared by GetDailyReservationReport and its PDF sibling — both take the
// same three filter headers. "dateFilter" rather than "date": browsers
// forbid scripts from setting a header called "Date" and silently drop it.
const buildReportHeaders = (params?: dailyReportFilterParams) => ({
  ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
  ...(params?.status ? { status: params.status } : {}),
  ...(params?.area ? { area: params.area } : {}),
  ...(params?.dateFilter ? { dateFilter: params.dateFilter } : {}),
});

const buildCollectionsHeaders = (params?: dailyCollectionsFilterParams) => ({
  ...(params?.dateFilter ? { dateFilter: params.dateFilter } : {}),
  ...(params?.status ? { status: params.status } : {}),
  ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
});

// The revenue report takes a range; "fromDate"/"toDate" rather than "date" for the same reason
// as above — a header called "Date" is dropped by the browser.
const buildRevenueHeaders = (params?: revenueFilterParams) => ({
  ...(params?.fromDate ? { fromDate: params.fromDate } : {}),
  ...(params?.toDate ? { toDate: params.toDate } : {}),
  ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
});

const reservationQuery = API.injectEndpoints({
  endpoints: (builder) => ({
    getAllReservations: builder.query<
      APIResponse<reservationFormProps>,
      getReservationsParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationList",
        method: "GET",
        // Named "dateFilter" rather than "date": browsers forbid scripts from
        // setting a header called "Date" and silently drop it.
        headers: {
          searchKey: params?.search ?? "",
          ...(params?.status ? { status: params.status } : {}),
          ...(params?.date ? { dateFilter: params.date } : {}),
        },
      }),
      providesTags: ["reservations"],
    }),

    getReservationsCalendar: builder.query<
      APIResponse<calendarReservationProps>,
      void
    >({
      query: () => ({
        url: "/Reservation/GetReservationsCalendar",
        method: "GET",
      }),
      providesTags: ["reservations"],
    }),

    getReservationById: builder.query<
      SingleAPIResponse<reservationDetailsData>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/Reservation/GetReservationById`,
        method: "GET",
        headers: {
          ReservationId: id,
        },
      }),
      providesTags: (_result, _error, { id }) => [{ type: "reservations", id }],
    }),

    getHoldReservation: builder.query<APIResponse<holdReservationProps>, void>({
      query: () => ({
        url: `/Reservation/GetHoldReservationList`,
        method: "GET",
      }),
      providesTags: ["holdReservation"],
    }),

    addHoldReservation: builder.mutation<
      SingleAPIResponse<holdReservationProps>,
      holdReservationProps
    >({
      query: (data: holdReservationProps) => ({
        url: "/Reservation/HoldReservation",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["holdReservation"],
    }),

    addReservation: builder.mutation<
      APIResponse<reservationFormProps>,
      reservationFormProps
    >({
      query: (data: reservationFormProps) => ({
        url: "/Reservation/AddReservation",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["reservations", "dashboardMetrics", "customerWallet"],
    }),

    updateReservation: builder.mutation<
      APIResponse<reservationFormProps>,
      reservationFormProps
    >({
      query: (data: reservationFormProps) => ({
        url: "/Reservation/EditReservation",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["reservations", "dashboardMetrics", "customerWallet"],
    }),

    // The only way to cancel (admins). Returns workers and refunds what was paid to the wallet.
    cancelReservation: builder.mutation<
      SingleAPIResponse<number>,
      { reservationId: number; cancelReason?: string | null }
    >({
      query: (data) => ({
        url: "/Reservation/CancelReservation",
        method: "POST",
        body: data,
      }),
      // Cancelling refunds everything paid to the customer's wallet
      invalidatesTags: ["reservations", "customerWallet", "dashboardMetrics"],
    }),

    // Free reservations (amount 0) can't be confirmed by a payment; admins confirm them by hand
    confirmFreeReservation: builder.mutation<
      SingleAPIResponse<number>,
      { reservationId: number }
    >({
      query: (data) => ({
        url: "/Reservation/ConfirmFreeReservation",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["reservations", "dashboardMetrics"],
    }),

    assignWorkerToReservation: builder.mutation<
      APIResponse<reservationFormProps>,
      { reservationId: string; workerIds: string[] }
    >({
      query: (data: { reservationId: string; workerIds: string[] }) => ({
        url: "/Reservation/AssignWorkers",
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { reservationId }) => [
        { type: "reservations", id: reservationId },
      ],
    }),

    getDailyReservationReport: builder.query<
      SingleAPIResponse<dailyReservationReportProps>,
      dailyReportFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetDailyReservationReport",
        method: "GET",
        headers: buildReportHeaders(params ?? undefined),
      }),
      providesTags: ["reservations"],
    }),

    // Daily collections report (admins only): reservations of one day with total / paid / remaining and payments
    getReservationDailyCollectionsReport: builder.query<
      SingleAPIResponse<dailyCollectionsReportProps>,
      dailyCollectionsFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationDailyCollectionsReport",
        method: "GET",
        headers: buildCollectionsHeaders(params ?? undefined),
      }),
      // Payment and reservation changes invalidate "reservations"
      providesTags: ["reservations"],
    }),

    // Collections report as a file; same filters as the screen, so the download matches the table
    getReservationDailyCollectionsReportPdf: builder.query<
      Blob,
      dailyCollectionsFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationDailyCollectionsReportPdf",
        method: "GET",
        headers: buildCollectionsHeaders(params ?? undefined),
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    getReservationDailyCollectionsReportExcel: builder.query<
      Blob,
      dailyCollectionsFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationDailyCollectionsReportExcel",
        method: "GET",
        headers: buildCollectionsHeaders(params ?? undefined),
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    // Revenue report (تقرير الإيرادات): a date range, one block per day
    getReservationDailyRevenueReport: builder.query<
      SingleAPIResponse<revenueReportProps>,
      revenueFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationDailyRevenueReport",
        method: "GET",
        headers: buildRevenueHeaders(params ?? undefined),
      }),
      providesTags: ["reservations"],
    }),

    getReservationDailyRevenueReportPdf: builder.query<
      Blob,
      revenueFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationDailyRevenueReportPdf",
        method: "GET",
        headers: buildRevenueHeaders(params ?? undefined),
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    getReservationDailyRevenueReportExcel: builder.query<
      Blob,
      revenueFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetReservationDailyRevenueReportExcel",
        method: "GET",
        headers: buildRevenueHeaders(params ?? undefined),
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    getDailyReservationReportPdf: builder.query<
      Blob,
      dailyReportFilterParams | void
    >({
      query: (params) => ({
        url: "/Reservation/GetDailyReservationReportPdf",
        method: "GET",
        headers: buildReportHeaders(params ?? undefined),
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),
  }), //builder braces
});

export const {
  useGetAllReservationsQuery,
  useGetReservationsCalendarQuery,
  useAddReservationMutation,
  useGetReservationByIdQuery,
  useGetHoldReservationQuery,
  useAddHoldReservationMutation,
  useAssignWorkerToReservationMutation,
  useCancelReservationMutation,
  useConfirmFreeReservationMutation,
  useUpdateReservationMutation,
  useGetDailyReservationReportQuery,
  useGetReservationDailyCollectionsReportQuery,
  useLazyGetDailyReservationReportPdfQuery,
  useLazyGetReservationDailyCollectionsReportPdfQuery,
  useLazyGetReservationDailyCollectionsReportExcelQuery,
  useGetReservationDailyRevenueReportQuery,
  useLazyGetReservationDailyRevenueReportPdfQuery,
  useLazyGetReservationDailyRevenueReportExcelQuery,
} = reservationQuery;
