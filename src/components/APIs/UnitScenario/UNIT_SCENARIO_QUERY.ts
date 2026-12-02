import type {
  SingleAPIResponse,
  unitScenarioPackageProps,
  unitScenarioProps,
  unitScenarioTreeNode,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

// Unit details tree (category / sub category) that filters the packages of a reservation
const unitScenarioQuery = API.injectEndpoints({
  endpoints: (builder) => ({
    // Every item, active or not, depth-first (dashboard screen)
    getAllUnitScenarios: builder.query<
      SingleAPIResponse<unitScenarioProps[]>,
      void
    >({
      query: () => ({
        url: "/UnitScenario/GetAllUnitScenarios",
        method: "GET",
      }),
      providesTags: ["unitScenarios"],
    }),

    // Active trees, nested (reservation wizard)
    getUnitScenarioTree: builder.query<
      SingleAPIResponse<unitScenarioTreeNode[]>,
      { serviceId?: string | number | null } | void
    >({
      query: (arg) => ({
        url: "/UnitScenario/GetUnitScenarioTree",
        method: "GET",
        headers: {
          ...(arg && arg.serviceId != null
            ? { ServiceId: String(arg.serviceId) }
            : {}),
        },
      }),
      providesTags: ["unitScenarios"],
    }),

    // Active leaves with their full path (package form)
    getUnitScenarioLeaves: builder.query<
      SingleAPIResponse<unitScenarioProps[]>,
      void
    >({
      query: () => ({
        url: "/UnitScenario/GetUnitScenarioLeaves",
        method: "GET",
      }),
      providesTags: ["unitScenarios"],
    }),

    // Packages offered for a leaf with the price to use
    getUnitScenarioPackages: builder.query<
      SingleAPIResponse<unitScenarioPackageProps[]>,
      { unitScenarioId: string | number; serviceId?: string | number | null }
    >({
      query: ({ unitScenarioId, serviceId }) => ({
        url: "/UnitScenario/GetUnitScenarioPackages",
        method: "GET",
        headers: {
          UnitScenarioId: String(unitScenarioId),
          ...(serviceId != null ? { ServiceId: String(serviceId) } : {}),
        },
      }),
      providesTags: ["unitScenarios", "packages"],
    }),

    addUnitScenario: builder.mutation<
      SingleAPIResponse<number>,
      unitScenarioProps
    >({
      query: (data) => ({
        url: "/UnitScenario/AddUnitScenario",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["unitScenarios"],
    }),

    editUnitScenario: builder.mutation<
      SingleAPIResponse<number>,
      unitScenarioProps
    >({
      query: (data) => ({
        url: "/UnitScenario/EditUnitScenario",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["unitScenarios"],
    }),

    deleteUnitScenario: builder.mutation<
      SingleAPIResponse<number>,
      { id: string | number }
    >({
      query: ({ id }) => ({
        url: "/UnitScenario/DeleteUnitScenario",
        method: "POST",
        headers: { id: String(id) },
      }),
      invalidatesTags: ["unitScenarios", "packages"],
    }),
  }),
});

export const {
  useGetAllUnitScenariosQuery,
  useGetUnitScenarioTreeQuery,
  useGetUnitScenarioLeavesQuery,
  useGetUnitScenarioPackagesQuery,
  useAddUnitScenarioMutation,
  useEditUnitScenarioMutation,
  useDeleteUnitScenarioMutation,
} = unitScenarioQuery;
