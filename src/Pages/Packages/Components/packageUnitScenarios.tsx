import { Checkbox, InputNumber, Select } from "antd";
import type { TFunction } from "i18next";
import { Link } from "react-router-dom";
import { useGetUnitScenarioLeavesQuery } from "../../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import type { packageUnitScenarioProps } from "../../../components/Utilities/Types/types";

type Props = {
  t: TFunction;
  lang: string | null;
  value: packageUnitScenarioProps[];
  onChange: (value: packageUnitScenarioProps[]) => void;
};

/**
 * Which unit scenarios (last level of the unit details) the package is offered for,
 * and the price rule of each: a fixed price (empty = the package price) or a price
 * typed by staff in the reservation.
 */
export default function PackageUnitScenarios({ t, lang, value, onChange }: Props) {
  const { data: leaves, isLoading, isFetching } = useGetUnitScenarioLeavesQuery();

  const labelOf = (id: number) => {
    const leaf = leaves?.data?.find((item) => item.id === id);
    const stored = value.find((item) => item.unitScenarioId === id);
    return lang === "ar"
      ? leaf?.arPath || leaf?.path || stored?.arPath || stored?.path || `#${id}`
      : leaf?.path || stored?.path || `#${id}`;
  };

  const handleSelect = (ids: number[]) => {
    onChange(
      ids.map(
        (id) =>
          value.find((item) => item.unitScenarioId === id) ?? {
            unitScenarioId: id,
            price: null,
            isPriceCustomizable: false,
          },
      ),
    );
  };

  const patch = (id: number, change: Partial<packageUnitScenarioProps>) =>
    onChange(
      value.map((item) =>
        item.unitScenarioId === id ? { ...item, ...change } : item,
      ),
    );

  return (
    <div className="col-span-full">
      <label className="capitalize font-medium block mb-1">
        {t("UNIT_SCENARIOS")}
      </label>
      <p className="text-xs text-gray-400 mb-2">
        {t("PACKAGE_UNIT_SCENARIOS_HINT")}{" "}
        <Link to="/unit_scenarios" target="_blank" className="text-mainColor">
          {t("MANAGE_UNIT_SCENARIOS")}
        </Link>
      </p>

      <Select
        mode="multiple"
        variant="filled"
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder={t("SELECT_UNIT_SCENARIOS")}
        className="w-full border border-[#C4C4C4] rounded-md min-h-10"
        loading={isLoading || isFetching}
        value={value.map((item) => item.unitScenarioId)}
        onChange={handleSelect}
        options={leaves?.data?.map((leaf) => ({
          value: leaf.id,
          label: lang === "ar" ? leaf.arPath || leaf.path : leaf.path,
        }))}
      />

      {value.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          {value.map((item) => (
            <div
              key={item.unitScenarioId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C4C4C4] px-3 py-2"
            >
              <span className="font-medium min-w-0 grow">
                {labelOf(item.unitScenarioId)}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex flex-col">
                  <span className="text-[11px] text-gray-400">{t("PRICE")}</span>
                  <InputNumber
                    min={0}
                    value={item.price ?? null}
                    placeholder={t("PACKAGE_PRICE")}
                    onChange={(price) =>
                      patch(item.unitScenarioId, { price: price ?? null })
                    }
                    className="w-[110px]"
                  />
                </div>
                <Checkbox
                  checked={item.isPriceCustomizable}
                  onChange={(e) =>
                    patch(item.unitScenarioId, {
                      isPriceCustomizable: e.target.checked,
                    })
                  }
                >
                  {t("PRICE_CUSTOMIZABLE")}
                </Checkbox>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
