import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { cashFor, cashRows, type Entry, sum, yen } from "@/domain/circle";
import { type Day, dayLabel } from "@/domain/event";

interface Props {
  entries: Entry[];
  day: Day;
}

/** その日の合計。押すと、1 件ずつおつりの出ないように払うための、お札と硬貨の枚数が出る。 */
export function TotalButton({ entries, day }: Props) {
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
        合計 {yen(total)}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <PopoverTitle>用意するお金</PopoverTitle>
        {allTotal === 0 ? (
          <p className="text-muted-foreground">
            サークルの「金額」に入れると、合計と、必要なお札・硬貨の枚数が出ます。
          </p>
        ) : (
          <>
            <table className="w-full tabular-nums [&_td]:py-0.5 [&_td]:text-end [&_th]:py-0.5 [&_th]:font-normal">
              {several && (
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th scope="col">
                      <span className="sr-only">種類</span>
                    </th>
                    <th scope="col" className="text-end">
                      {dayLabel(day)}
                    </th>
                    <th scope="col" className="text-end">
                      全日
                    </th>
                  </tr>
                </thead>
              )}
              <tbody>
                {rows.map((row) => (
                  <tr key={row.value}>
                    <th scope="row" className="text-start">
                      {row.label}
                    </th>
                    <td className="font-bold">{row.own}枚</td>
                    {several && <td>{row.count}枚</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t">
                <tr>
                  <th scope="row" className="text-start">
                    合計
                  </th>
                  <td className="font-bold">{yen(total)}</td>
                  {several && <td>{yen(allTotal)}</td>}
                </tr>
              </tfoot>
            </table>
            <p className="text-xs text-muted-foreground">
              1 件ずつ、おつりの出ない枚数です。{dayLabel(day)}は {own.length}件中{" "}
              {amounts.filter((amount) => amount > 0).length}件に金額が入っています。
            </p>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
