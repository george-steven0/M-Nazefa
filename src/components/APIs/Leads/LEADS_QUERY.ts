import type {
  APIResponse,
  leadFilterProps,
  leadFormProps,
  leadProps,
  SingleAPIResponse,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

const leadsQuery = API.injectEndpoints({
  endpoints: (builder) => ({
    getAllLeads: builder.query<APIResponse<leadProps>, leadFilterProps>({
      query: ({ page, size, search, isConverted }) => ({
        url: "/Lead/GetAllLeads",
        method: "GET",
        headers: {
          CurrentPage: String(page),
          NumberOfItemsPerPage: String(size),
          // Headers can't carry Arabic text
          ...(search ? { SearchTerm: encodeURIComponent(search) } : {}),
          ...(isConverted === undefined ? {} : { IsConverted: String(isConverted) }),
        },
      }),
      providesTags: ["leads"],
    }),

    getLeadById: builder.query<SingleAPIResponse<leadProps>, { id: string }>({
      query: ({ id }) => ({ url: "/Lead/GetLeadById", method: "GET", headers: { id } }),
      providesTags: ["leads"],
    }),

    addLead: builder.mutation<SingleAPIResponse<number>, leadFormProps>({
      query: (data) => ({ url: "/Lead/AddLead", method: "POST", body: data }),
      invalidatesTags: ["leads"],
    }),

    editLead: builder.mutation<SingleAPIResponse<number>, leadFormProps>({
      query: (data) => ({ url: "/Lead/EditLead", method: "POST", body: data }),
      invalidatesTags: ["leads"],
    }),

    deleteLead: builder.mutation<SingleAPIResponse<number>, { id: number }>({
      query: ({ id }) => ({ url: "/Lead/DeleteLead", method: "POST", headers: { id: String(id) } }),
      invalidatesTags: ["leads"],
    }),
  }),
});

export const {
  useGetAllLeadsQuery,
  useGetLeadByIdQuery,
  useAddLeadMutation,
  useEditLeadMutation,
  useDeleteLeadMutation,
} = leadsQuery;
