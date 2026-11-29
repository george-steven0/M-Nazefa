import type {
  saveStoreRequestProps,
  SingleAPIResponse,
  storeDayProps,
  storeRequestProps,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

const reservationStore = API.injectEndpoints({
  endpoints: (builder) => ({
    // طلبات المخزن: the store's working list for one day. "dateFilter" rather than "date":
    // browsers forbid scripts from setting a header called "Date" and silently drop it.
    getStoreDay: builder.query<
      SingleAPIResponse<storeDayProps>,
      { dateFilter?: string; searchKey?: string } | void
    >({
      query: (params) => ({
        url: "/ReservationStore/GetStoreDay",
        method: "GET",
        headers: {
          ...(params?.dateFilter ? { dateFilter: params.dateFilter } : {}),
          ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
        },
      }),
      // The booked packages and the assigned crew decide what is required
      providesTags: ["storeRequests", "reservations"],
    }),

    getStoreRequest: builder.query<SingleAPIResponse<storeRequestProps>, { reservationId: number }>({
      query: ({ reservationId }) => ({
        url: "/ReservationStore/GetStoreRequest",
        method: "GET",
        headers: { reservationId: String(reservationId) },
      }),
      providesTags: (_result, _error, { reservationId }) => [
        { type: "storeRequests", id: reservationId },
      ],
    }),

    // The day's requests as a file, a page per reservation
    getStoreDayPdf: builder.query<Blob, { dateFilter?: string; searchKey?: string } | void>({
      query: (params) => ({
        url: "/ReservationStore/GetStoreDayPdf",
        method: "GET",
        headers: {
          ...(params?.dateFilter ? { dateFilter: params.dateFilter } : {}),
          ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
        },
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    getStoreDayExcel: builder.query<Blob, { dateFilter?: string; searchKey?: string } | void>({
      query: (params) => ({
        url: "/ReservationStore/GetStoreDayExcel",
        method: "GET",
        headers: {
          ...(params?.dateFilter ? { dateFilter: params.dateFilter } : {}),
          ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
        },
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    // One reservation's request, for handing to its crew
    getStoreRequestPdf: builder.query<Blob, { reservationId: number }>({
      query: ({ reservationId }) => ({
        url: "/ReservationStore/GetStoreRequestPdf",
        method: "GET",
        headers: { reservationId: String(reservationId) },
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    getStoreRequestExcel: builder.query<Blob, { reservationId: number }>({
      query: ({ reservationId }) => ({
        url: "/ReservationStore/GetStoreRequestExcel",
        method: "GET",
        headers: { reservationId: String(reservationId) },
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    saveStoreRequest: builder.mutation<SingleAPIResponse<number>, saveStoreRequestProps>({
      query: (data) => ({
        url: "/ReservationStore/SaveStoreRequest",
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { reservationId }) => [
        { type: "storeRequests", id: reservationId },
        "storeRequests",
      ],
    }),
  }),
});

export const {
  useGetStoreDayQuery,
  useGetStoreRequestQuery,
  useSaveStoreRequestMutation,
  useLazyGetStoreDayPdfQuery,
  useLazyGetStoreDayExcelQuery,
  useLazyGetStoreRequestPdfQuery,
  useLazyGetStoreRequestExcelQuery,
} = reservationStore;
