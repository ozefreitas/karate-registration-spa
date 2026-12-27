import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

/** Keeps a server-paginated table's page and page size in the address bar. */
export function useUrlPagination(
  props: Readonly<{
    enabled: boolean;
    setPage: (page: number) => void;
    setPageSize: (pageSize: number) => void;
  }>,
) {
  const { enabled, setPage, setPageSize } = props;
  const [searchParams, setSearchParams] = useSearchParams();
  const paramPage = searchParams.get("page") ?? "1";
  const paramPageSize = searchParams.get("page_size") ?? "10";

  useEffect(() => {
    if (!enabled) return;
    setPage(Number(paramPage));
    setPageSize(Number(paramPageSize));
  }, [enabled, paramPage, paramPageSize, setPage, setPageSize]);

  const onPageChange = (page: number) => {
    setPage(page);
    setSearchParams((prev) => {
      prev.set("page", String(page));
      return prev;
    });
  };

  const onPageSizeChange = (pageSize: number) => {
    setPageSize(pageSize);
    setPage(1);
    setSearchParams((prev) => {
      prev.set("page_size", String(pageSize));
      prev.set("page", "1");
      return prev;
    });
  };

  return { onPageChange, onPageSizeChange };
}
