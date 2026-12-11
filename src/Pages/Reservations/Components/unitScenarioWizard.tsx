import { Button, Radio, Skeleton, Tag } from "antd";
import type { TFunction } from "i18next";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGetUnitScenarioTreeQuery } from "../../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import type {
  unitAnswerProps,
  unitScenarioTreeNode,
} from "../../../components/Utilities/Types/types";

type Props = {
  t: TFunction;
  lang: string | null;
  serviceTypeId?: string | number | null;
  /** Path stored on the reservation being edited (root first) */
  initialAnswers?: unitAnswerProps[] | null;
  /** Called with the chosen leaf, or null while the answers are incomplete */
  onChange: (leaf: unitScenarioTreeNode | null) => void;
  /** Shown until the last question is answered */
  incompleteHint?: string;
};

/**
 * Asks the unit-details questions one by one, in tree order: each answer decides the next
 * question. Reaching the last level picks the unit scenario that filters the packages.
 */
export default function UnitScenarioWizard({
  t,
  lang,
  serviceTypeId,
  initialAnswers,
  onChange,
  incompleteHint,
}: Props) {
  const { data, isLoading, isFetching } = useGetUnitScenarioTreeQuery(
    serviceTypeId != null ? { serviceId: serviceTypeId } : undefined,
  );
  const roots = useMemo(() => data?.data ?? [], [data]);

  // Ids chosen so far, root first
  const [path, setPath] = useState<number[]>([]);
  const seeded = useRef(false);

  const label = (node: { name: string; arName?: string | null }) =>
    lang === "ar" ? node.arName || node.name : node.name;
  const question = (node: { question?: string | null; arQuestion?: string | null }) =>
    (lang === "ar" ? node.arQuestion || node.question : node.question) ||
    t("UNIT_SCENARIO_CHOOSE");

  // Walks the tree along `ids`, stopping at the first id that is not there (deleted / inactive)
  const resolve = (ids: number[]) => {
    const nodes: unitScenarioTreeNode[] = [];
    let level = roots;
    for (const id of ids) {
      const node = level.find((n) => n.id === id);
      if (!node) break;
      nodes.push(node);
      level = node.children;
    }
    return nodes;
  };

  // A single tree starts at its root; several trees ask which one first
  useEffect(() => {
    if (!data) return;
    if (!seeded.current && initialAnswers?.length) {
      seeded.current = true;
      const restored = resolve(initialAnswers.map((a) => a.id)).map((n) => n.id);
      if (restored.length) {
        setPath(restored);
        return;
      }
    }
    seeded.current = true;
    setPath((current) => {
      const valid = resolve(current).map((n) => n.id);
      if (valid.length) return valid;
      return roots.length === 1 ? [roots[0].id] : [];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const chosen = resolve(path);
  const last = chosen[chosen.length - 1];
  const leaf = last && last.isLeaf ? last : null;

  const leafId = leaf?.id ?? null;
  useEffect(() => {
    // A mark anywhere on the path applies (e.g. "has rodents" set on a parent)
    onChange(
      leaf
        ? {
            ...leaf,
            marksRodents: chosen.some((n) => n.marksRodents),
            marksInsects: chosen.some((n) => n.marksInsects),
          }
        : null,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leafId]);

  const choose = (level: number, id: number) =>
    setPath([...chosen.slice(0, level).map((n) => n.id), id]);

  const reset = () => setPath(roots.length === 1 ? [roots[0].id] : []);

  if (isLoading || isFetching) return <Skeleton active paragraph={{ rows: 2 }} />;
  if (!roots.length) return null;

  // Each question: the root picker (when several trees), then one per chosen non-leaf node
  const steps: { level: number; title: string; options: unitScenarioTreeNode[] }[] = [];
  if (roots.length > 1)
    steps.push({ level: 0, title: t("UNIT_SCENARIO_CHOOSE"), options: roots });
  chosen.forEach((node, i) => {
    if (!node.isLeaf)
      steps.push({ level: i + 1, title: question(node), options: node.children });
  });

  return (
    <div className="unit-scenario-wizard col-span-full flex flex-col gap-4 rounded-lg border border-[#C4C4C4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-lg font-semibold text-[#1D1B1B]">
          {t("UNIT_DETAILS")}
        </span>
        {chosen.length > (roots.length === 1 ? 1 : 0) && (
          <Button size="small" onClick={reset}>
            {t("RESET")}
          </Button>
        )}
      </div>

      {steps.map((step) => (
        <div key={`${step.level}-${chosen[step.level - 1]?.id ?? "root"}`}>
          <label className="block mb-2 font-medium">{step.title}</label>
          <Radio.Group
            optionType="button"
            buttonStyle="solid"
            value={chosen[step.level]?.id}
            onChange={(e) => choose(step.level, e.target.value)}
            options={step.options.map((option) => ({
              value: option.id,
              label: label(option),
            }))}
          />
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {leaf ? (
          <>
            <Tag color="green">{t("UNIT_SCENARIO_SELECTED")}</Tag>
            <span>{chosen.map(label).join(" › ")}</span>
            {chosen.some((n) => n.marksRodents) && (
              <Tag color="volcano">{t("RODENTS")}</Tag>
            )}
            {chosen.some((n) => n.marksInsects) && (
              <Tag color="orange">{t("INSECTS")}</Tag>
            )}
          </>
        ) : (
          <Tag color="gold" className="whitespace-normal">{incompleteHint ?? t("UNIT_SCENARIO_ANSWER_ALL")}</Tag>
        )}
      </div>
    </div>
  );
}
