// Imports
import { useTranslations } from "next-intl";
import { Unit } from "./types";
//---------------------

type Props = {
  unit: Unit;
  onChange: (unit: Unit) => void;
};

const units: Unit[] = ["C", "F"];

export default function UnitToggle({ unit, onChange }: Props) {
  const t = useTranslations("portfolio.projects.meteo");

  return (
    <fieldset className="mb-4 ml-auto flex w-fit overflow-hidden rounded-md border border-slate-300 dark:border-slate-700">
      <legend className="sr-only">{t("unitLabel")}</legend>
      {units.map((u) => (
        <button
          key={u}
          type="button"
          onClick={() => onChange(u)}
          aria-pressed={unit === u}
          className={
            unit === u
              ? "bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
              : "px-3 py-1 text-xs font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          }
        >
          °{u}
        </button>
      ))}
    </fieldset>
  );
}
