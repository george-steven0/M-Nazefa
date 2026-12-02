import { useMemo, useState } from "react";
import { Button, Popconfirm, Table, Tag, Tooltip, type TableProps } from "antd";
import { useTranslation } from "react-i18next";
import { BiEdit, BiPlus } from "react-icons/bi";
import { AiOutlineDelete } from "react-icons/ai";
import { toast } from "react-toastify";
import Title from "../../components/Common/Title/title";
import {
  useDeleteUnitScenarioMutation,
  useGetAllUnitScenariosQuery,
} from "../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import type { unitScenarioProps } from "../../components/Utilities/Types/types";
import { handleApiError } from "../../components/Utilities/helper";
import { useAppSelector } from "../../components/APIs/store";
import UnitScenarioForm from "./Components/unitScenarioForm";

type treeRow = unitScenarioProps & { children?: treeRow[] };

type modalState =
  | { type: "add"; parentId: number | null }
  | { type: "edit"; data: unitScenarioProps }
  | null;

/** Unit details tree: the questions asked in a reservation and the answers that pick its packages */
export default function UnitScenarios() {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state?.lang);
  const { data, isLoading, isFetching } = useGetAllUnitScenariosQuery();
  const [deleteUnitScenario] = useDeleteUnitScenarioMutation();
  const [modal, setModal] = useState<modalState>(null);

  const all = useMemo(() => data?.data ?? [], [data]);

  // Flat depth-first list → nested rows for the tree table
  const rows = useMemo(() => {
    const byParent = new Map<number | null, treeRow[]>();
    all.forEach((item) => {
      const key = item.parentId ?? null;
      byParent.set(key, [...(byParent.get(key) ?? []), { ...item }]);
    });
    const build = (parentId: number | null): treeRow[] =>
      (byParent.get(parentId) ?? []).map((row) => {
        const children = build(row.id ?? -1);
        return children.length ? { ...row, children } : row;
      });
    return build(null);
  }, [all]);

  const handleDelete = async (id: number) => {
    try {
      await deleteUnitScenario({ id }).unwrap();
      toast.success(t("UNIT_SCENARIO_DELETED_SUCCESS"));
    } catch (error) {
      handleApiError(error, t("SOMETHING_WENT_WRONG"));
    }
  };

  const columns: TableProps<treeRow>["columns"] = [
    {
      key: "name",
      title: t("NAME"),
      render: (_, row) => (
        <span className={row.isActive ? "" : "text-gray-400 line-through"}>
          {lang === "ar" ? row.arName || row.name : row.name}
        </span>
      ),
    },
    {
      key: "question",
      title: t("UNIT_SCENARIO_QUESTION"),
      render: (_, row) =>
        row.isLeaf ? (
          <Tag color="green">{t("UNIT_SCENARIO_LEAF")}</Tag>
        ) : (
          <span>{(lang === "ar" ? row.arQuestion || row.question : row.question) || t("NA")}</span>
        ),
    },
    {
      key: "service",
      title: t("SERVICE"),
      render: (_, row) =>
        row.parentId ? null : (
          <span>
            {(lang === "ar" ? row.serviceArName || row.serviceName : row.serviceName) ||
              t("ALL_SERVICES")}
          </span>
        ),
    },
    {
      key: "packages",
      title: t("PACKAGES"),
      render: (_, row) => (row.isLeaf ? <span>{row.packagesCount ?? 0}</span> : null),
    },
    {
      key: "flags",
      title: t("UNIT_SCENARIO_MARKS"),
      render: (_, row) => (
        <div className="flex gap-1">
          {row.marksRodents && <Tag color="volcano">{t("RODENTS")}</Tag>}
          {row.marksInsects && <Tag color="orange">{t("INSECTS")}</Tag>}
        </div>
      ),
    },
    {
      key: "actions",
      title: t("ACTIONS"),
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Tooltip title={t("ADD_SUB_ITEM")}>
            <Button
              shape="circle"
              className="hover:bg-green-600 hover:text-white hover:border-transparent size-9 [&>span]:flex [&>span]:items-center"
              icon={<BiPlus size={18} />}
              disabled={(row.packagesCount ?? 0) > 0}
              onClick={() => setModal({ type: "add", parentId: row.id ?? null })}
            />
          </Tooltip>
          <Button
            shape="circle"
            className="hover:bg-mainColor/60 hover:text-white hover:border-transparent size-9 [&>span]:flex [&>span]:items-center"
            icon={<BiEdit size={18} />}
            onClick={() => {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { children, ...item } = row;
              setModal({ type: "edit", data: item });
            }}
          />
          <Popconfirm
            title={t("DELETE")}
            description={t("UNIT_SCENARIO_DELETE_CONFIRM")}
            okText={t("DELETE")}
            cancelText={t("CANCEL")}
            okButtonProps={{ danger: true }}
            onConfirm={() => row.id && handleDelete(row.id)}
          >
            <Button
              shape="circle"
              className="hover:bg-mainRed hover:text-white hover:border-transparent size-9 [&>span]:flex [&>span]:items-center"
              icon={<AiOutlineDelete size={18} />}
            />
          </Popconfirm>
        </div>
      ),
    },
  ];

  const addRootButton = () => (
    <Button
      onClick={() => setModal({ type: "add", parentId: null })}
      className="bg-mainColor px-4 text-white py-5 capitalize text-sm"
    >
      {t("ADD_UNIT_SCENARIO")}
    </Button>
  );

  return (
    <div className="unit-scenarios-page-wrapper">
      <section>
        <Title title={t("UNIT_SCENARIOS")} component={addRootButton} />
        <p className="text-sm text-gray-500 mt-2">{t("UNIT_SCENARIOS_HINT")}</p>
      </section>

      <section className="mt-8">
        <Table<treeRow>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={isLoading || isFetching}
          pagination={false}
          expandable={{ defaultExpandAllRows: true }}
          key={rows.length}
        />
      </section>

      <UnitScenarioForm
        open={modal !== null}
        close={() => setModal(null)}
        t={t}
        type={modal?.type ?? "add"}
        data={modal?.type === "edit" ? modal.data : undefined}
        parentId={modal?.type === "add" ? modal.parentId : null}
        all={all}
      />
    </div>
  );
}
