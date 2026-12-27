import { useState } from "react";
import {
  Checkbox,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import {
  StyledTableCell,
  StyledTableRow,
  TablePaginationActions,
  getNestedValue,
} from "./tableParts";
import { RowAction } from "./useTableActions";

const ALL_ROWS = -1;

/**
 * Keeps the page here, for lists the caller already holds in full. A server
 * paginated list passes `pagination` instead and `rows` is just that page.
 */
function useLocalPagination(count: number, initialPageSize: number) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  // Deleting the last rows of the last page must not leave it empty.
  const lastPage =
    pageSize === ALL_ROWS ? 1 : Math.max(1, Math.ceil(count / pageSize));

  return {
    page: Math.min(page, lastPage),
    pageSize,
    count,
    onPageChange: setPage,
    onPageSizeChange: (size: number) => {
      setPageSize(size);
      setPage(1);
    },
  };
}

/**
 * Shows one page of rows. It knows nothing about what the rows are: the page
 * using it decides which actions exist and owns any window they open.
 */
export default function DataTable<Row extends { id: string | number }>(
  props: Readonly<{
    rows: Row[];
    columns: { key: string; label: string }[];
    actions?: RowAction<Row>[];
    /** Passing this adds checkboxes and a "remove selected" button. */
    onDeleteSelected?: (rows: Row[]) => void;
    /** Rows it returns false for cannot be ticked. All rows can by default. */
    isSelectable?: (row: Row) => boolean;
    /**
     * Adds checkboxes for choosing rows, with the caller holding the choice.
     * Unlike removal, it keeps ticks across pages and "select all" takes the
     * whole list.
     */
    picker?: {
      selectedIds: Row["id"][];
      onChange: (ids: Row["id"][]) => void;
    };
    isRowHighlighted?: (row: Row) => boolean;
    loading?: boolean;
    /** Offers an "All" page size and starts on it. Only for whole lists. */
    showAllRows?: boolean;
    /** Leave out when `rows` is the whole list. */
    pagination?: {
      page: number;
      pageSize: number;
      count: number;
      onPageChange: (page: number) => void;
      onPageSizeChange: (pageSize: number) => void;
    };
  }>,
) {
  const { t } = useTranslation();
  const { columns, loading, onDeleteSelected, picker } = props;
  const local = useLocalPagination(
    props.rows.length,
    props.showAllRows ? ALL_ROWS : 10,
  );
  const pagination = props.pagination ?? local;
  const rows =
    props.pagination || local.pageSize === ALL_ROWS
      ? props.rows
      : props.rows.slice(
        (local.page - 1) * local.pageSize,
        local.page * local.pageSize,
      );
  const actions = props.actions ?? [];
  const selectable = onDeleteSelected !== undefined || picker !== undefined;
  const columnCount =
    columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0);

  const [ownTickedIds, setOwnTickedIds] = useState<Row["id"][]>([]);
  const tickedIds = picker?.selectedIds ?? ownTickedIds;
  const setTickedIds = picker?.onChange ?? setOwnTickedIds;

  const canSelect = (row: Row) => props.isSelectable?.(row) ?? true;
  // For removal only rows on screen count, so nothing hidden is ever deleted
  const selectableRows = (picker ? props.rows : rows).filter(canSelect);
  const selectedRows = selectableRows.filter((row) =>
    tickedIds.includes(row.id),
  );
  const allSelected =
    selectableRows.length > 0 && selectedRows.length === selectableRows.length;

  const toggleRow = (id: Row["id"]) => {
    setTickedIds(
      tickedIds.includes(id)
        ? tickedIds.filter((other) => other !== id)
        : [...tickedIds, id],
    );
  };

  const renderBody = () => {
    if (loading) {
      return Array.from({ length: 5 }, (_, rowIndex) => (
        <StyledTableRow key={rowIndex} header>
          {Array.from({ length: columnCount }, (_, cellIndex) => (
            <StyledTableCell key={cellIndex}>
              <Skeleton variant="text" />
            </StyledTableCell>
          ))}
        </StyledTableRow>
      ));
    }

    if (rows.length === 0) {
      return (
        <StyledTableRow header>
          <StyledTableCell colSpan={columnCount}>
            <Typography p={1} variant="subtitle1" color="textDisabled">
              {t("table.noRecords")}
            </Typography>
          </StyledTableCell>
        </StyledTableRow>
      );
    }

    return rows.map((row) => {
      const tickable = selectable && canSelect(row);
      const selected = tickable && tickedIds.includes(row.id);
      return (
        <StyledTableRow
          hover
          key={row.id}
          selected={selected}
          warning={props.isRowHighlighted?.(row)}
          onClick={tickable ? () => toggleRow(row.id) : undefined}
        >
          {selectable ? (
            <StyledTableCell selection>
              <Checkbox
                size="small"
                color="primary"
                checked={selected}
                disabled={!tickable}
                slotProps={{ input: { "aria-label": t("table.selectRow") } }}
              />
            </StyledTableCell>
          ) : null}
          {columns.map((column) => (
            <StyledTableCell key={column.key} component="th" scope="row">
              {getNestedValue(row, column.key)}
            </StyledTableCell>
          ))}
          {actions.length > 0 ? (
            <StyledTableCell align="center">
              <Stack
                direction="row"
                sx={{
                  gap: { xs: 0.5, sm: 1, md: 2 },
                  justifyContent: "center",
                }}
              >
                {actions.map((action) => (
                  <Tooltip arrow key={action.key} title={action.label}>
                    <span>
                      <IconButton
                        size="small"
                        sx={{ p: { xs: 0.5, sm: 1 } }}
                        color={action.color}
                        disabled={action.disabled?.(row)}
                        onClick={(event) => {
                          event.stopPropagation();
                          action.onClick(row);
                        }}
                      >
                        {action.icon}
                      </IconButton>
                    </span>
                  </Tooltip>
                ))}
              </Stack>
            </StyledTableCell>
          ) : null}
        </StyledTableRow>
      );
    });
  };

  return (
    <Grid container size={12} sx={{ width: "100%", minWidth: 0 }}>
      <TableContainer
        component={Paper}
        sx={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}
      >
        <Table
          size="small"
          aria-label={t(loading ? "table.loading" : "table.label")}
          sx={{ minWidth: { xs: 600, sm: "100%" } }}
        >
          <TableHead>
            <StyledTableRow header>
              {selectable ? (
                <StyledTableCell selection>
                  <Checkbox
                    size="small"
                    color="primary"
                    indeterminate={selectedRows.length > 0 && !allSelected}
                    checked={allSelected}
                    disabled={selectableRows.length === 0}
                    onChange={(event) =>
                      setTickedIds(
                        event.target.checked
                          ? selectableRows.map((row) => row.id)
                          : [],
                      )
                    }
                    slotProps={{
                      input: { "aria-label": t("table.selectAll") },
                    }}
                  />
                </StyledTableCell>
              ) : null}
              {columns.map((column) => (
                <StyledTableCell key={column.key}>
                  {column.label}
                </StyledTableCell>
              ))}
              {actions.length > 0 ? (
                <StyledTableCell>{t("table.actions")}</StyledTableCell>
              ) : null}
            </StyledTableRow>
          </TableHead>
          <TableBody>{renderBody()}</TableBody>
          {loading || rows.length === 0 ? null : (
            <TableFooter>
              <TableRow>
                <StyledTableCell selection={selectable}>
                  {onDeleteSelected ? (
                    <Tooltip arrow title={t("table.removeSelected")}>
                      <span>
                        <IconButton
                          size="small"
                          sx={{ p: { xs: 0.5, sm: 1 } }}
                          color="error"
                          aria-label={t("table.removeSelected")}
                          disabled={selectedRows.length === 0}
                          onClick={() => onDeleteSelected(selectedRows)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  ) : null}
                </StyledTableCell>
                <TablePagination
                  sx={{
                    "& .MuiTablePagination-toolbar": {
                      minHeight: { xs: 40, sm: 52 },
                      px: 0.5,
                      py: { xs: 0.5, sm: 0 },
                      flexWrap: { xs: "wrap", sm: "nowrap" },
                      justifyContent: { xs: "center", sm: "flex-end" },
                      rowGap: { xs: 0.5, sm: 0 },
                    },
                    "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                      { fontSize: { xs: "0.6rem", sm: "0.7rem" } },
                    "& .MuiTablePagination-select": {
                      fontSize: { xs: "0.6rem", sm: "0.7rem" },
                    },
                  }}
                  rowsPerPageOptions={[
                    5,
                    10,
                    25,
                    100,
                    ...(props.showAllRows
                      ? [{ label: t("table.all"), value: ALL_ROWS }]
                      : []),
                  ]}
                  count={pagination.count}
                  rowsPerPage={pagination.pageSize}
                  page={pagination.page - 1}
                  slotProps={{
                    select: {
                      inputProps: { "aria-label": t("table.rowsPerPage") },
                      native: true,
                    },
                  }}
                  labelRowsPerPage={t("table.rowsPerPage")}
                  labelDisplayedRows={({ from, to, count }) =>
                    t("table.displayedRows", { from, to, count })
                  }
                  onPageChange={(_event, page) =>
                    pagination.onPageChange(page + 1)
                  }
                  onRowsPerPageChange={(event) =>
                    pagination.onPageSizeChange(Number(event.target.value))
                  }
                  ActionsComponent={TablePaginationActions}
                />
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </TableContainer>
    </Grid>
  );
}
