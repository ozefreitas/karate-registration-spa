import { alpha, styled, useTheme } from "@mui/material/styles";
import {
  Box,
  IconButton,
  TableCell,
  TableRow,
  tableCellClasses,
  tableRowClasses,
} from "@mui/material";
import {
  FirstPage,
  LastPage,
  KeyboardArrowLeft,
  KeyboardArrowRight,
} from "@mui/icons-material";
import { useTranslation } from "react-i18next";

interface TablePaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number,
  ) => void;
}

export function TablePaginationActions(
  props: Readonly<TablePaginationActionsProps>,
) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-end",
        pr: 1.5,
        gap: { xs: 0, sm: 0.5 },
      }}
    >
      <IconButton
        size="small"
        sx={{ p: { xs: 0.25, sm: 0.5 }, ml: { xs: 1, sm: 2 } }}
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label={t("table.firstPage")}
      >
        {theme.direction === "rtl" ? (
          <LastPage fontSize="small" />
        ) : (
          <FirstPage fontSize="small" />
        )}
      </IconButton>
      <IconButton
        size="small"
        sx={{ p: { xs: 0.25, sm: 0.5 } }}
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label={t("table.previousPage")}
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowRight fontSize="small" />
        ) : (
          <KeyboardArrowLeft fontSize="small" />
        )}
      </IconButton>
      <IconButton
        size="small"
        sx={{ p: { xs: 0.25, sm: 0.5 } }}
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label={t("table.nextPage")}
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowLeft fontSize="small" />
        ) : (
          <KeyboardArrowRight fontSize="small" />
        )}
      </IconButton>
      <IconButton
        size="small"
        sx={{ p: { xs: 0.25, sm: 0.5 } }}
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label={t("table.lastPage")}
      >
        {theme.direction === "rtl" ? (
          <FirstPage fontSize="small" />
        ) : (
          <LastPage fontSize="small" />
        )}
      </IconButton>
    </Box>
  );
}

export function getNestedValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

export const StyledTableCell = styled(TableCell)<{
  selection?: boolean;
}>(({ theme, selection }) => ({
  textAlign: "center",
  paddingLeft: 8,
  paddingRight: 8,
  [`&.${tableCellClasses.head}`]: {
    fontSize: 12,
    paddingTop: selection ? 0 : 10,
    paddingBottom: selection ? 0 : 10,
    color: theme.palette.text.primary,
    fontWeight: 700,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12,
    paddingTop: 5,
    paddingBottom: 5,
  },
  [theme.breakpoints.down("sm")]: {
    [`&.${tableCellClasses.head}`]: {
      fontSize: 11,
      padding: selection ? 0 : "6px",
      whiteSpace: "nowrap",
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 10.5,
      padding: "4px 6px",
    },
  },
  [theme.breakpoints.between("sm", "md")]: {
    [`&.${tableCellClasses.head}`]: {
      fontSize: 12,
      paddingTop: selection ? 0 : 8,
      paddingBottom: selection ? 0 : 8,
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 11,
      paddingTop: 4,
      paddingBottom: 4,
    },
  },
}));

export const StyledTableRow = styled(TableRow)<{
  header?: boolean;
  warning?: boolean;
}>(({ theme, header, warning }) => ({
  [`&.${tableRowClasses.head}`]: {
    backgroundColor: alpha(
      theme.palette.error.main,
      theme.palette.mode === "dark" ? 0.2 : 0.07,
    ),
    "& > .MuiTableCell-root": {
      borderBottom: `2px solid ${alpha(
        theme.palette.error.main,
        theme.palette.mode === "dark" ? 0.42 : 0.2,
      )}`,
      color: theme.palette.text.primary,
    },
  },
  textAlign: "center",
  cursor: header ? "default" : "pointer",
  backgroundColor: warning ? "rgba(255, 165, 0, 0.10)" : undefined,
  borderLeft: warning ? "4px solid rgba(255, 165, 0, 0.7)" : undefined,
  borderRight: warning ? "4px solid rgba(255, 165, 0, 0.7)" : undefined,

  animation: warning ? "rowWarningPulse 1.5s ease-in-out infinite" : "none",

  "@keyframes rowWarningPulse": {
    "0%": {
      backgroundColor: "rgba(255, 165, 0, 0.08)",
      borderLeftColor: "rgba(255, 165, 0, 0.45)",
    },
    "50%": {
      backgroundColor: "rgba(255, 165, 0, 0.18)",
      borderLeftColor: "rgba(255, 165, 0, 0.95)",
    },
    "100%": {
      backgroundColor: "rgba(255, 165, 0, 0.08)",
      borderLeftColor: "rgba(255, 165, 0, 0.45)",
    },
  },
}));
