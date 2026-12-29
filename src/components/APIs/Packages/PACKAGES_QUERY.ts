import type {
  APIResponse,
  extraServiceProps,
  packageCard,
  packageFormProps,
  seedersProps,
  SingleAPIResponse,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

const packagesQuery = API.injectEndpoints({
  endpoints: (builder) => ({
    getAllPackages: builder.query<APIResponse<packageCard>, void>({
      query: () => ({
        url: "/Package/GetAllPackages",
        method: "GET",
      }),
      providesTags: ["packages"],
    }),
    getPackageById: builder.query<
      SingleAPIResponse<packageCard>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/Package/GetPackage`,
        method: "GET",
        headers: {
          id: id,
        },
      }),
      providesTags: ["packages"],
    }),
    addPackage: builder.mutation<SingleAPIResponse<packageFormProps>, FormData>(
      {
        query: (data) => ({
          url: `/Package/AddPackage`,
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["packages", "services"],
      },
    ),
    editPackage: builder.mutation<
      SingleAPIResponse<packageFormProps>,
      FormData
    >({
      query: (data) => ({
        url: `/Package/EditPackage`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["packages", "services"],
    }),

    togglePackage: builder.mutation<
      SingleAPIResponse<packageFormProps>,
      { packageId: string | number; isActive: boolean }
    >({
      query: (data) => ({
        url: `/Package/DeactivatePackage`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["packages", "services"],
    }),

    deletePackage: builder.mutation<
      SingleAPIResponse<packageFormProps>,
      { id: string | number }
    >({
      query: ({ id }) => ({
        url: `/Package/DeletePackage`,
        method: "POST",
        headers: {
          id: String(id),
        },
      }),
      invalidatesTags: ["packages", "services"],
    }),

    copyPackage: builder.mutation<
      SingleAPIResponse<packageFormProps>,
      { id: string | number }
    >({
      query: ({ id }) => ({
        url: `/Package/AddNewPackageCopy`,
        method: "POST",
        body:{
            packageId: String(id),
        }
      }),
      invalidatesTags: ["packages", "services"],
    }),

    addPackageType: builder.mutation<
      SingleAPIResponse<packageFormProps>,
      seedersProps
    >({
      query: (data) => ({
        url: `/Package/AddPackageType`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["packageTypes"],
    }),

    editPackageType: builder.mutation<
      SingleAPIResponse<packageFormProps>,
      seedersProps
    >({
      query: (data) => ({
        url: `/Package/EditPackageType`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["packageTypes"],
    }),

    getAllPackagesExtraService: builder.query<
      APIResponse<extraServiceProps>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/Package/GetAllPackagesExtraService`,
        method: "GET",
        headers: {
          PackageId: id,
        },
      }),
      // providesTags: ["extraServices"],
    }),
  }), //End of endpoints
});

export const {
  useGetAllPackagesQuery,
  useAddPackageMutation,
  useEditPackageMutation,
  useTogglePackageMutation,
  useDeletePackageMutation,
  useCopyPackageMutation,
  useGetPackageByIdQuery,
  useAddPackageTypeMutation,
  useEditPackageTypeMutation,
  useGetAllPackagesExtraServiceQuery,
} = packagesQuery;
