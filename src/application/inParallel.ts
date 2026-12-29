/** 順に取り出しながら、同時に `limit` 個まで進める。`work` が失敗したら、残りを待たずに失敗する。 */
export async function inParallel<T>(
  items: Iterable<T>,
  limit: number,
  work: (item: T) => Promise<void>,
): Promise<void> {
  const queue = [...items];
  const next = async (): Promise<void> => {
    if (queue.length === 0) return;
    await work(queue.shift() as T);
    await next();
  };
  await Promise.all(Array.from({ length: limit }, next));
}
