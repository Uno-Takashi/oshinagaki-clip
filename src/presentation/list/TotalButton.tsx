import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { useMessages } from "@/components/useMessages";
import { cashFor, cashRows, type Entry, sum } from "@/domain/circle";
import type { Day } from "@/domain/event";

interface Props {
  entries: Entry[];
  day: Day;
}

/** その日の合計。押すと、1 件ずつおつりの出ないように払うための、お札と硬貨の枚数が出る。 */
export function TotalButton({ entries, day }: Props) {
  const t = useMessages();
  const own = entries.filter((entry) => entry.placement.day === day);
  const amounts = own.map((entry) => entry.placement.amount);
  const allAmounts = entries.map((entry) => entry.placement.amount);
  const total = sum(amounts);
  const allTotal = sum(allAmounts);
  const several = allTotal !== total;
  // 行を揃えるため、全日で要るものを両方の列に出す。
  const ownCash = cashFor(amounts);
  const rows = cashRows(cashFor(allAmounts)).map((row) => ({
    ...row,
    own: cashRows(ownCash).find(({ value }) => value === row.value)?.count ?? 0,
  }));

  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="secondary" size="sm" className="font-bold tabular-nums" />}
      >
        {t.total} {t.yen(total)}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <PopoverTitle>{t.cash.title}</PopoverTitle>
        {allTotal === 0 ? (
          <p className="text-muted-foreground">{t.cash.empty}</p>
        ) : (
          <>
            <table className="w-full tabular-nums [&_td]:py-0.5 [&_td]:text-end [&_th]:py-0.5 [&_th]:font-normal">
              {several && (
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th scope="col">
                      <span className="sr-only">{t.cash.kind}</span>
                    </th>
                    <th scope="col" className="text-end">
                      {t.day(day)}
                    </th>
                    <th scope="col" className="text-end">
                      {t.cash.allDays}
                    </th>
                  </tr>
                </thead>
              )}
              <tbody>
                {rows.map((row) => (
                  <tr key={row.value}>
                    <th scope="row" className="text-start">
                      {t.cash.names[row.value]}
                    </th>
                    <td className="font-bold">{t.cash.count(row.own)}</td>
                    {several && <td>{t.cash.count(row.count)}</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t">
                <tr>
                  <th scope="row" className="text-start">
                    {t.total}
                  </th>
                  <td className="font-bold">{t.yen(total)}</td>
                  {several && <td>{t.yen(allTotal)}</td>}
                </tr>
              </tfoot>
            </table>
            <p className="text-xs text-muted-foreground">
              {t.cash.note}{" "}
              {t.cash.filled(day, own.length, amounts.filter((amount) => amount > 0).length)}
            </p>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
