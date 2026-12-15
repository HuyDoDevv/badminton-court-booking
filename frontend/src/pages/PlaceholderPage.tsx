import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

interface PlaceholderPageProps {
  title: string;
  taskId: string;
  description: string;
}

export function PlaceholderPage({
  title,
  taskId,
  description,
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-7">
      <div className="rounded-[14px] border border-line bg-white p-8">
        <span className="rounded bg-court-100 px-2 py-0.5 font-mono text-xs font-semibold text-court-800">
          Sắp triển khai ở {taskId}
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-ink">
          {title}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-ink-3">{description}</p>
        <div className="mt-5 flex gap-2.5">
          <Link to="/design-system">
            <Button variant="primary" size="sm">
              Xem Design System (FE-01)
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
