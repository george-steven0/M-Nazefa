import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Image, Skeleton, Tag } from "antd";
import { useTranslation } from "react-i18next";
import {
  useGetPackageByIdQuery,
  useTogglePackageMutation,
} from "../../../components/APIs/Packages/PACKAGES_QUERY";
import { skipToken } from "@reduxjs/toolkit/query";
import { useAppSelector } from "../../../components/APIs/store";
import def from "../../../assets/imgs/logo-cropped.svg";
import type { APIErrorProps } from "../../../components/Utilities/Types/types";
import { toast } from "react-toastify";
import { FaPoundSign } from "react-icons/fa";
import { LuPackageOpen } from "react-icons/lu";
import {
  MdOutlineAddHome,
  MdOutlineCleaningServices,
  MdOutlineDiscount,
} from "react-icons/md";
import { HiOutlineUserGroup } from "react-icons/hi2";
import { isAdmin, isSuperAdmin } from "../../../Utilities/utilities";

const ViewPackage = () => {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state.lang);
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [togglePackage, { isLoading: isDeactivateLoading }] =
    useTogglePackageMutation();

  const {
    data: packageById,
    isLoading,
    isFetching,
  } = useGetPackageByIdQuery(id ? { id } : skipToken);
  // console.log(packageById?.data);

  const navigate = useNavigate();

  const handleTogglePackage = async (status: boolean) => {
    const data = {
      packageId: id ? id : "",
      isActive: status,
    };

    try {
      await togglePackage(data).unwrap();
      toast.success(t("PACKAGE_STATUS_UPDATED_SUCCESS"));
    } catch (error) {
      const err = error as APIErrorProps;
      console.error(err);
      toast.error(t("PACKAGE_STATUS_FAILED"));
    }
  };

  const handleNavigateButton = () => {
    const handleNavigate = () => {
      navigate(`/packages/edit-package?id=${id}`);
    };
    return (
      (isAdmin() || isSuperAdmin()) && (
        <div className="flex flex-col gap-1">
          <Button
            onClick={handleNavigate}
            className="bg-mainColor text-white py-5 min-w-[160px] capitalize"
          >
            {t("EDIT_PACKAGE")}
          </Button>
          <Button
            loading={isDeactivateLoading}
            onClick={() => handleTogglePackage(!packageById?.data?.isActive)}
            className={`flex items-center gap-2 font-medium transition-colors duration-500 ${packageById?.data?.isActive ? "bg-mainRed/70 hover:bg-mainRed" : "bg-green-700/70 hover:bg-green-700"} border-none text-white py-5 min-w-[160px] capitalize`}
          >
            {packageById?.data?.isActive ? (
              <span>{t("DEACTIVATE")}</span>
            ) : (
              <span>{t("ACTIVATE")}</span>
            )}
          </Button>
        </div>
      )
    );
  };

  return (
    <div className="view-package-wrapper">
      {isLoading || isFetching ? (
        <Skeleton active paragraph={{ rows: 15 }} />
      ) : (
        <>
          <header className="view-package-title flex flex-col md:flex-row justify-between items-center md:items-start gap-4 relative">
            <section className="flex flex-col sm:flex-row items-center sm:items-start gap-4 w-full md:w-auto">
              <div className="shrink-0">
                <Image
                  className="w-[140px] h-[140px] sm:w-40 sm:h-40 md:w-[200px] md:h-[200px] object-cover rounded-lg"
                  src={packageById?.data?.logo || def}
                  alt="package logo"
                />
              </div>

              <div className="flex flex-col justify-between items-center sm:items-start w-full">
                <h1 className="flex flex-wrap items-start justify-center sm:justify-start gap-3 font-semibold text-center sm:text-start text-mainColor capitalize">
                  <div className="flex flex-col gap-1 items-center sm:items-start">
                    <span className="text-xl sm:text-2xl lg:text-4xl wrap-break-word">
                      {lang === "ar"
                        ? packageById?.data?.arTitle
                        : packageById?.data?.title}
                    </span>

                    <span className="text-sm text-gray-400">
                      {lang === "ar"
                        ? packageById?.data?.subTitlearSubTitle
                        : packageById?.data?.subTitle}
                    </span>
                  </div>

                  <span>
                    <Tag
                      className={`mt-2 capitalize rounded-full flex items-center px-3 ${packageById?.data?.isActive ? "bg-green-500/20 text-green-700 border-green-500" : "bg-red-500/20 text-red-700 border-red-500"}`}
                    >
                      {packageById?.data?.isActive ? t("ACTIVE") : t("INACTIVE")}
                    </Tag>
                  </span>
                </h1>
              </div>
            </section>

            <div className="w-full md:w-auto [&_button]:w-full md:[&_button]:w-auto">
              {handleNavigateButton()}
            </div>
          </header>

          <section className="mt-2 text-left text-[#555]">
            <p>{packageById?.data?.description || t("NA")}</p>
          </section>

          <hr className="my-10 text-gray-200" />

          <section className="package-details-wrapper md:max-w-[90%] mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-5 [&>div]:text-center [&>div]:flex [&>div]:flex-col [&>div]:gap-2 [&>div]:items-center [&>div>p]:font-semibold [&>div>p]:text-xl capitalize">
              <div className="package-type-wrapper w-full bg-[#EDF2F5] text-mainColor py-3 rounded-md p-2">
                <label>{t("PACKAGE_TYPE")}:</label>
                <p className="flex items-center gap-2">
                  <span>
                    <LuPackageOpen size={25} />
                  </span>
                  <span className="text-base">
                    {lang === "ar"
                      ? packageById?.data?.packageTypeArName
                      : packageById?.data?.packageTypeName || t("NA")}
                  </span>
                </p>
              </div>

              <div className="rooms-wrapper w-full bg-green-600/40 text-mainColor p-2 rounded-md">
                <label>{t("ROOMS")}:</label>
                <p className="flex items-center gap-2">
                  <span>
                    <MdOutlineAddHome size={25} />
                  </span>
                  <span>{packageById?.data?.numberOfRooms || t("NA")}</span>
                </p>
              </div>

              <div className="workers-wrapper w-full bg-blue-500/40 text-mainColor p-2 rounded-md">
                <label>{t("WORKERS")}:</label>
                <p className="flex items-center gap-2">
                  <span>
                    <HiOutlineUserGroup size={25} />
                  </span>
                  <span>{packageById?.data?.numberOfWorkers || t("NA")}</span>
                </p>
              </div>

              <div className="discount-wrapper w-full bg-amber-400 text-white p-2 rounded-md">
                <label>{t("DISCOUNT")}:</label>
                <div className="flex items-center gap-1">
                  <span>
                    <MdOutlineDiscount />
                  </span>
                  <p className="flex items-center gap-1">
                    <span>{packageById?.data?.discount || 0}</span>
                    <span>{packageById?.data?.isPercentage ? "%" : "L.E"}</span>
                  </p>
                </div>
              </div>

              <div className="price-wrapper w-full bg-blue-500 text-white p-2 rounded-md">
                <label>{t("PRICE")}:</label>
                <p className="flex items-center gap-1">
                  <span>
                    <FaPoundSign />
                  </span>
                  <span>{packageById?.data?.price || t("NA")}</span>
                </p>
              </div>
            </div>
          </section>

          <hr className="my-10 text-gray-200" />

          <section className="cleaning-extra-wrapper">
            <div className="flex flex-col lg:flex-row items-start justify-between gap-8 [&>article]:basis-full [&>article]:lg:basis-1/2">
              <article className="overflow-x-auto">
                <label className="text-lg font-semibold capitalize mb-3 block">
                  {t("CLEANING_AREA")}:
                </label>

                {packageById?.data?.cleaningAreaDetails?.length ? (
                  <div className="flex flex-col gap-3">
                    {packageById?.data?.cleaningAreaDetails?.map((item) => (
                      <div
                        key={item?.id}
                        className="group relative overflow-hidden rounded-xl border border-green-500/30 bg-green-500/5 p-4 transition-all duration-300 hover:border-green-500/60 hover:shadow-md hover:shadow-green-500/10"
                      >
                        <span className="absolute inset-y-0 start-0 w-1 bg-green-500" />
                        <div className="flex items-start gap-3 ps-2">
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-500/15 text-green-600">
                            <MdOutlineCleaningServices size={18} />
                          </span>
                          <div className="flex flex-col gap-1">
                            <span className="font-semibold capitalize text-green-800">
                              {lang === "ar" ? item?.arName : item?.name}
                            </span>
                            {item?.description ? (
                              <p className="text-sm leading-relaxed text-gray-500">
                                {item?.description}
                              </p>
                            ) : null}

                            {item?.cleaningAreaServices?.length ? (
                              <div className="mt-2 flex flex-col gap-1.5">
                                <span className="text-xs font-medium capitalize text-green-700/80">
                                  {t("CLEANING_AREA_SERVICES")}:
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {item?.cleaningAreaServices?.map((service) => (
                                    <span
                                      key={service?.id}
                                      className="rounded-full bg-green-500/15 px-2.5 py-0.5 text-xs font-medium capitalize text-green-700"
                                    >
                                      {lang === "ar"
                                        ? service?.arName
                                        : service?.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">{t("NA")}</p>
                )}
              </article>

              <article>
                <label className="text-lg font-semibold capitalize mb-2 block">
                  {t("EXTRA_SERVICES")}:
                </label>

                {packageById?.data?.extraServices?.length ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {packageById?.data?.extraServices?.map((item) => (
                      <Tag
                        key={item?.id}
                        className="capitalize rounded-full flex flex-wrap items-center gap-1 px-3 bg-blue-500/20 text-blue-700 border-blue-500"
                      >
                        <span>
                          {lang === "ar" ? item?.arName : item?.name}:
                        </span>
                        <span className="flex items-center">
                          {item?.price} <FaPoundSign />
                        </span>
                        <span className="flex items-center gap-1">
                          <HiOutlineUserGroup /> {item?.numberOfWorkers}
                        </span>
                        {item?.tools?.length ? (
                          <span className="text-xs normal-case">
                            (+{" "}
                            {item.tools
                              .map(
                                (tool) =>
                                  `${tool.quantity}${
                                    tool.quantityPerWorker
                                      ? ` + ${tool.quantityPerWorker}/${t("WORKER")}`
                                      : ""
                                  } ${
                                    (lang === "ar"
                                      ? tool.arName || tool.name
                                      : tool.name) ?? ""
                                  }`,
                              )
                              .join("، ")}
                            )
                          </span>
                        ) : null}
                      </Tag>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">{t("NA")}</p>
                )}
              </article>
            </div>
          </section>

          <hr className="my-10 text-gray-200" />

          <section className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 [&>div]:flex [&>div]:flex-col [&>div]:gap-2 [&>div]:bg-gray-300/30 [&>div]:p-4 [&>div]:rounded-md [&>div>label]:block [&>div>label]:text-lg [&>div>label]:font-semibold [&>div>label]:text-center capitalize">
            <div>
              <label>{t("RULES")}</label>
              {packageById?.data?.rules?.length ? (
                <ul className="list-disc ps-5 space-y-1 text-[#555]">
                  {packageById?.data?.rules?.map((rule, index) => (
                    <li key={index}>{rule}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-center">{t("NA")}</p>
              )}
            </div>

            <div>
              <label>{t("TOOLS")}</label>
              {packageById?.data?.tools?.length ? (
                <ul className="list-disc ps-5 space-y-1 text-[#555]">
                  {packageById?.data?.tools?.map((tool) => (
                    <li key={tool.id}>
                      {lang === "ar" ? tool.arName : tool.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center">{t("NA")}</p>
              )}
            </div>

            <div>
              <label>{t("SUPPLIES")}</label>
              {packageById?.data?.supplies?.length ? (
                <ul className="list-disc ps-5 space-y-1 text-[#555]">
                  {packageById?.data?.supplies?.map((supply) => (
                    <li key={supply.id}>
                      {lang === "ar" ? supply.arName : supply.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center">{t("NA")}</p>
              )}
            </div>

            <div>
              <label>{t("MACHINES")}</label>
              {packageById?.data?.machines?.length ? (
                <ul className="list-disc ps-5 space-y-1 text-[#555]">
                  {packageById?.data?.machines?.map((machine) => (
                    <li key={machine.id}>
                      {lang === "ar" ? machine.arName : machine.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center">{t("NA")}</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default ViewPackage;
