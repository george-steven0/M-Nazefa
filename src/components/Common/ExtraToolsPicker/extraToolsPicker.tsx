import { InputNumber, Select } from "antd";
import { useTranslation } from "react-i18next";
import { useGetToolsDDLQuery } from "../../APIs/Tools/TOOLS_QUERY";
import type { extraToolLine } from "../../Utilities/Types/types";

type extraToolsPickerProps = {
  value: extraToolLine[];
  onChange: (lines: extraToolLine[]) => void;
  lang: string | null;
  /** Extra service: quantity per worker the extra service adds */
  showPerWorker?: boolean;
  /** Reservation: price charged for the whole line */
  showPrice?: boolean;
  placeholder?: string;
};

const TYPES = ["Tools", "Supplies", "Machines"] as const;

/**
 * Picks tools / supplies / machines (one select, grouped by type) and asks how many of each.
 * Used on package extra services and on the reservation form.
 */
const ExtraToolsPicker = ({
  value,
  onChange,
  lang,
  showPerWorker,
  showPrice,
  placeholder,
}: extraToolsPickerProps) => {
  const { t } = useTranslation();
  const { data: toolsDDL, isLoading: isToolsLoading } = useGetToolsDDLQuery({ type: "Tools" });
  const { data: suppliesDDL, isLoading: isSuppliesLoading } = useGetToolsDDLQuery({ type: "Supplies" });
  const { data: machinesDDL, isLoading: isMachinesLoading } = useGetToolsDDLQuery({ type: "Machines" });

  const byType = {
    Tools: toolsDDL?.data ?? [],
    Supplies: suppliesDDL?.data ?? [],
    Machines: machinesDDL?.data ?? [],
  };
  const groupLabel = {
    Tools: t("TOOLS"),
    Supplies: t("SUPPLIES"),
    Machines: t("MACHINES"),
  };

  const nameOf = (item?: { name?: string; arName?: string }) =>
    (lang === "ar" ? item?.arName || item?.name : item?.name) ?? "";

  const findItem = (toolId: string | number) => {
    for (const type of TYPES) {
      const item = byType[type].find((tool) => String(tool.id) === String(toolId));
      if (item) return { ...item, type };
    }
    return undefined;
  };

  const lines = value ?? [];

  const handleSelect = (ids: (string | number)[]) => {
    onChange(
      ids.map(
        (id) =>
          lines.find((line) => String(line.toolId) === String(id)) ?? {
            toolId: id,
            quantity: 1,
            ...(showPerWorker ? { quantityPerWorker: 0 } : {}),
            ...(showPrice ? { price: 0 } : {}),
          },
      ),
    );
  };

  const patch = (toolId: string | number, change: Partial<extraToolLine>) =>
    onChange(
      lines.map((line) =>
        String(line.toolId) === String(toolId) ? { ...line, ...change } : line,
      ),
    );

  return (
    <div className="flex flex-col gap-2">
      <Select
        mode="multiple"
        variant="filled"
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder={placeholder ?? t("SELECT_EXTRA_TOOLS")}
        className="w-full border border-[#C4C4C4] rounded-md min-h-10"
        loading={isToolsLoading || isSuppliesLoading || isMachinesLoading}
        value={lines.map((line) => line.toolId)}
        onChange={handleSelect}
        options={TYPES.map((type) => ({
          label: groupLabel[type],
          options: byType[type].map((tool) => ({
            value: tool.id as string | number,
            label: nameOf(tool),
          })),
        }))}
      />

      {lines.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {lines.map((line) => {
            const item = findItem(line.toolId);
            return (
              <div
                key={String(line.toolId)}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#C4C4C4] bg-white px-3 py-2"
              >
                <div className="flex flex-col leading-tight min-w-0">
                  <span className="truncate font-medium">
                    {nameOf(item) || nameOf(line) || `#${line.toolId}`}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {item ? groupLabel[item.type] : line.type ?? ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col">
                    <span className="text-[11px] text-gray-400">
                      {t("PACKAGE_TOOL_QUANTITY")}
                    </span>
                    <InputNumber
                      min={showPerWorker ? 0 : 1}
                      value={line.quantity}
                      onChange={(quantity) =>
                        patch(line.toolId, { quantity: quantity ?? (showPerWorker ? 0 : 1) })
                      }
                      className="w-[72px]"
                    />
                  </div>
                  {showPerWorker && (
                    <div className="flex flex-col">
                      <span className="text-[11px] text-gray-400">
                        {t("PACKAGE_TOOL_QUANTITY_PER_WORKER")}
                      </span>
                      <InputNumber
                        min={0}
                        value={line.quantityPerWorker ?? 0}
                        onChange={(perWorker) =>
                          patch(line.toolId, { quantityPerWorker: perWorker ?? 0 })
                        }
                        className="w-[72px]"
                      />
                    </div>
                  )}
                  {showPrice && (
                    <div className="flex flex-col">
                      <span className="text-[11px] text-gray-400">{t("EXTRA_TOOL_PRICE")}</span>
                      <InputNumber
                        min={0}
                        value={line.price ?? 0}
                        onChange={(price) => patch(line.toolId, { price: price ?? 0 })}
                        className="w-[90px]"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExtraToolsPicker;
