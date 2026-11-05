import { Link } from 'react-router-dom'
export type PopularDatasetItem = { dataset_id: string; title: string; created_at: string; note?: string }

type PopularDatasetsTableProps = {
  data: PopularDatasetItem[]
}

export function PopularDatasetsTable({ data }: PopularDatasetsTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-primary text-primary-foreground">
            <th className="w-20 px-4 py-2.5 text-left font-medium">순위</th>
            <th className="px-4 py-2.5 text-left font-medium">제목</th>
            <th className="w-32 px-4 py-2.5 text-right font-medium">아이템</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={item.dataset_id} className="border-t hover:bg-secondary/40">
              <td className="px-4 py-3 text-muted-foreground">{index + 1}</td>
              <td className="px-4 py-3">
                <Link
                  to={`/catalog/${encodeURIComponent(item.dataset_id)}`}
                  className="text-[#4A6B8A] hover:text-primary hover:underline"
                >
                  {item.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground">
                {item.note ?? item.created_at}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
