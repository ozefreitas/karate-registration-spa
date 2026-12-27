import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { alpha, styled, useTheme } from "@mui/material/styles";
import {
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableFooter,
  TablePagination,
  Paper,
  tableCellClasses,
  tableRowClasses,
  Tooltip,
  Typography,
  IconButton,
  Stack,
  Box,
  Checkbox,
  Skeleton,
} from "@mui/material";
import {
  Edit,
  Delete,
  Visibility,
  FirstPage,
  LastPage,
  KeyboardArrowLeft,
  KeyboardArrowRight,
} from "@mui/icons-material";
import EditMemberModal from "../Modals/EditMemberModal";
import DeleteMemberModal from "../Modals/DeleteMemberModal";
import EditIndividualModal from "../Modals/EditIndividualModal";
import ChooseEditModal from "../TeamModal/ChooseEditModal";
import EditMemberActivePaymentModal from "../Modals/EditMemberActivePaymentModal";
import EditPaymentPlanModal from "../Modals/EditPaymentPlanModal";
import CategoryInfoModal from "../Categories/CategoryInfoModal";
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

function TablePaginationActions(props: Readonly<TablePaginationActionsProps>) {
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

function getNestedValue(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

export default function AllUseTable(
  props: Readonly<{
    type:
      | "Atletas"
      | "Equipas"
      | "Individuais"
      | "Modalidades"
      | "Categorias"
      | "CategoriasReadOnly"
      | "EventCategories"
      | "Treinadores"
      | "Pagamentos"
      | "PagamentosAnuais"
      | "Plano";
    discipline?: any;
    data: any;
    loading?: boolean;
    count: number;
    columnsHeaders: any;
    actions: boolean;
    selection?: boolean;
    notWatchable?: boolean;
    editable?: boolean;
    deletable?: boolean;
    page?: number;
    setPage?: any;
    pageSize?: any;
    setPageSize?: any;
    userRole: string;
    selectedDisciplineForCategory?: any;
    setDisciplineCategories?: any;
    overideInternalPage?: boolean;
    disallowEdit?: boolean;
    disallowDelete?: boolean;
    selectedIds?: string[];
    onSelectionChange?: (selected: string[]) => void;
  }>,
) {
  const { t } = useTranslation();
  const { id: eventId } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramPage = searchParams.get("page") ?? "1";
  const paramPageSize =
    props.type === "CategoriasReadOnly"
      ? "-1"
      : (searchParams.get("page_size") ?? "10");

  useEffect(() => {
    if (!props.setPage || !props.setPageSize) return;

    props.setPage(Number(paramPage));
    props.setPageSize(Number(paramPageSize));
  }, [paramPage, paramPageSize, props.setPage, props.setPageSize]);

  const changePage = (number: string) => {
    setSearchParams((prev) => {
      prev.set("page", number);
      return prev;
    });
  };

  const changePageSize = (number: string) => {
    setSearchParams((prev) => {
      prev.set("page_size", number);
      return prev;
    });
  };

  const navigate = useNavigate();
  const [internalPage, setInternalPage] = useState<number>(0);
  const [internalPageSize, setInternalPageSize] = useState<number>(
    props.overideInternalPage ? -1 : 10,
  );
  // const [selected, setSelected] = useState<string[]>([]);
  const [internalSelected, setInternalSelected] = useState<string[]>(
    props.selectedIds ?? [],
  );

  useEffect(() => {
    if (props.selectedIds) setInternalSelected(props.selectedIds);
  }, [props.selectedIds]);

  const selected = props.selectedIds ?? internalSelected;

  const setSelected = (newSelected: string[]) => {
    setInternalSelected(newSelected);
    props.onSelectionChange?.(newSelected);
  };

  const handleSelectionDelete = () => {
    handleDeleteAllModalOpen();
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState<boolean>(false);
  const [isEditConfirmModalOpen, setIsEditConfirmModalOpen] =
    useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] =
    useState<boolean>(false);
  const [isChooseModalOpen, setIsChooseModalOpen] = useState<boolean>(false);
  const [isTeamMemberEditModalOpen, setIsTeamMemberEditModalOpen] =
    useState<boolean>(false);
  const [actionedRow, setActionedRow] = useState<string>("");
  const [chosenMember, setChosenMember] = useState<string>("");
  const [isCategoryInfoModalOpen, setIsCategoryInfoModalOpen] =
    useState<boolean>(false);

  const handleChangePage = (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number,
  ) => {
    if (props.setPage) {
      props.setPage(newPage + 1);
      changePage((newPage + 1).toString());
      // changePageSize(props.pageSize.toString());
    } else {
      setInternalPage(newPage);
    }
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const newSize = Number.parseInt(event.target.value, 10);
    if (props.setPage && props.setPageSize) {
      props.setPageSize(newSize);
      changePageSize(newSize.toString());
      props.setPage(1);
    } else {
      setInternalPageSize(newSize);
      setInternalPage(0);
    }
  };

  const handleEditModalOpen = () => {
    setIsEditModalOpen(true);
  };

  const handleEditModalClose = () => {
    setIsEditModalOpen(false);
  };

  const handlePaymentModalOpen = (
    event: React.MouseEvent<HTMLElement>,
    paymentId: string,
  ) => {
    event.stopPropagation();
    setActionedRow(paymentId);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentModalClose = () => {
    setIsPaymentModalOpen(false);
  };

  const handlePaymentPlanModalOpen = (
    event: React.MouseEvent<HTMLElement>,
    paymentId: string,
  ) => {
    event.stopPropagation();
    setActionedRow(paymentId);
    setIsPlanModalOpen(true);
  };

  const handlePaymentPlanModalClose = () => {
    setIsPlanModalOpen(false);
  };

  const handleEditConfirmModalClose = () => {
    setIsEditConfirmModalOpen(false);
  };

  const handleDeleteModalOpen = () => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteModalClose = () => {
    setIsDeleteModalOpen(false);
  };

  const handleDeleteAllModalOpen = () => {
    setIsDeleteAllModalOpen(true);
  };

  const handleDeleteAllModalClose = () => {
    setIsDeleteAllModalOpen(false);
  };

  const handleChooseModalClose = () => {
    setIsChooseModalOpen(false);
  };

  const handleTeamMemberEditModalOpen = () => {
    setIsTeamMemberEditModalOpen(true);
  };

  const handleTeamMemberEditModalClose = () => {
    setIsTeamMemberEditModalOpen(false);
  };

  const handleCategoryInfoModalOpen = (event: any) => {
    event.stopPropagation();
    setIsCategoryInfoModalOpen(true);
  };

  const handleCategoryInfoModalClose = () => {
    setIsCategoryInfoModalOpen(false);
  };

  const handleRowEdit = (
    event: React.MouseEvent<HTMLElement>,
    memberId: string,
  ) => {
    event.stopPropagation();
    setActionedRow(memberId);
    setIsEditModalOpen(true);
  };

  const handleRowEditFromIndiv = (
    event: React.MouseEvent<HTMLElement>,
    id: string,
  ) => {
    event.stopPropagation();
    setActionedRow(id);
    setIsEditConfirmModalOpen(true);
  };

  const handleRowEditFromTeam = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setIsChooseModalOpen(true);
  };

  const handleRowDelete = (
    event: React.MouseEvent<HTMLElement>,
    id: string,
  ) => {
    event.stopPropagation();
    setActionedRow(id.toString());
    setIsDeleteModalOpen(true);
  };

  const handleCategoryRemove = (
    event: React.MouseEvent<HTMLElement>,
    id: string,
  ) => {
    event.stopPropagation();
    props.setDisciplineCategories((prev: any[]) => {
      const existingDisicpline = prev.findIndex(
        (item) => item.discipline === props.selectedDisciplineForCategory,
      );

      const categories = prev[existingDisicpline].categories;
      const updatedCategories = categories.filter((cat: any) => cat !== id);

      const updatedDiscipline = [...prev];
      updatedDiscipline[existingDisicpline] = {
        ...updatedDiscipline[existingDisicpline],
        categories: updatedCategories,
      };
      return updatedDiscipline;
    });
  };

  const StyledTableCell = styled(TableCell)<{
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

  const StyledTableRow = styled(TableRow)<{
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

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = props.data?.map((row: any) => row.row_key ?? row.id);
      setSelected(newSelected);
      props.onSelectionChange?.(newSelected);
      return;
    }
    setSelected([]);
    props.onSelectionChange?.([]);
  };

  const handleRowClick = (event: React.MouseEvent<unknown>, id: string) => {
    event.stopPropagation();
    const selectedIndex = selected.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
    props.onSelectionChange?.(newSelected);
  };

  useEffect(() => {
    props.onSelectionChange?.(selected);
  }, [selected]);

  const paginatedData = useMemo(() => {
    if (props.page === undefined && props.pageSize === undefined) {
      if (internalPageSize === -1) {
        return props.data;
      }
      const start = internalPage * internalPageSize;
      const end = start + internalPageSize;
      return props.data?.slice(start, end);
    } else return props.data;
  }, [props.data, props.page, props.pageSize, internalPage, internalPageSize]);

  const paginationObj = () => {
    const ola: any[] = [5, 10, 25, 100];
    if (["CategoriasReadOnly", "Pagamentos"].includes(props.type)) {
      ola.push({ label: t("table.all"), value: -1 });
    }
    return ola;
  };
  const paginationObjToAdd = paginationObj();

  return (
    <>
      {props.loading ? (
        <Grid
          container
          m={{ xs: 0.5, sm: 2 }}
          sx={{ width: "auto", minWidth: 0 }}
        >
          <TableContainer
            component={Paper}
            sx={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}
          >
            <Table
              size="small"
              aria-label={t("table.loading")}
              sx={{ minWidth: { xs: 600, sm: "100%" } }}
            >
              <TableHead>
                <StyledTableRow header>
                  {props.selection ? <StyledTableCell selection /> : null}
                  {props.columnsHeaders.map((_header: any, index: number) => (
                    <StyledTableCell key={index}>
                      <Skeleton variant="text" />
                    </StyledTableCell>
                  ))}
                  {props.actions ? <StyledTableCell /> : null}
                </StyledTableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: 5 }).map((_, rowIndex) => (
                  <StyledTableRow key={rowIndex} header>
                    {props.selection ? (
                      <StyledTableCell selection>
                        <Skeleton
                          variant="rectangular"
                          width={24}
                          height={24}
                        />
                      </StyledTableCell>
                    ) : null}
                    {props.columnsHeaders.map((_: any, columnIndex: number) => (
                      <StyledTableCell key={columnIndex}>
                        <Skeleton variant="text" />
                      </StyledTableCell>
                    ))}
                    {props.actions ? (
                      <StyledTableCell>
                        <Skeleton variant="circular" width={28} height={28} />
                      </StyledTableCell>
                    ) : null}
                  </StyledTableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      ) : props.data?.length === 0 ? (
        <Grid
          container
          m={{ xs: 0.5, sm: 2 }}
          sx={{ width: "auto", minWidth: 0 }}
        >
          <TableContainer
            component={Paper}
            sx={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}
          >
            <Table
              size="small"
              aria-label={t("table.label")}
              sx={{ minWidth: { xs: 600, sm: "100%" } }}
            >
              <TableHead>
                <StyledTableRow header>
                  {props.selection ? <StyledTableCell selection /> : null}
                  {props.columnsHeaders.map((header: any, index: number) => (
                    <StyledTableCell key={index}>
                      {header.label}
                    </StyledTableCell>
                  ))}
                  {props.actions ? (
                    <StyledTableCell>{t("table.actions")}</StyledTableCell>
                  ) : null}
                </StyledTableRow>
              </TableHead>
              <TableBody>
                <StyledTableRow header>
                  <StyledTableCell
                    colSpan={
                      props.columnsHeaders.length +
                      (props.selection ? 1 : 0) +
                      (props.actions ? 1 : 0)
                    }
                  >
                    <Typography p={1} variant="subtitle1" color="textDisabled">
                      {t("table.noRecords")}
                    </Typography>
                  </StyledTableCell>
                </StyledTableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      ) : (
        <Grid container size={12} sx={{ width: "100%", minWidth: 0 }}>
          <TableContainer
            component={Paper}
            sx={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}
          >
            <Table
              size="small"
              aria-label={t("table.label")}
              sx={{ minWidth: { xs: 600, sm: "100%" } }}
            >
              <TableHead>
                <StyledTableRow header>
                  {props.selection ? (
                    <StyledTableCell selection>
                      <label>
                        <Checkbox
                          size="small"
                          color="primary"
                          indeterminate={
                            selected.length > 0 &&
                            selected.length < props.data?.length
                          }
                          checked={
                            props.data?.length > 0 &&
                            selected.length === props.data?.length
                          }
                          onChange={handleSelectAllClick}
                          slotProps={{
                            input: { "aria-label": t("table.selectAll") },
                          }}
                        />
                      </label>
                    </StyledTableCell>
                  ) : null}
                  {props.columnsHeaders.map((header: any, index: any) => (
                    <StyledTableCell key={index}>
                      {header.label}
                    </StyledTableCell>
                  ))}
                  {props.actions ? (
                    <StyledTableCell>{t("table.actions")}</StyledTableCell>
                  ) : null}
                </StyledTableRow>
              </TableHead>
              <TableBody>
                {paginatedData?.map((row: any) => {
                  const selectionId = row.row_key ?? row.id;
                  const isItemSelected = selected.includes(selectionId);
                  return (
                    <StyledTableRow
                      hover
                      warning={
                        getNestedValue(row, "past_month_payment_status") ===
                        "unpaid"
                      }
                      selected={isItemSelected}
                      onClick={(event) => {
                        if (props.selection) {
                          handleRowClick(event, selectionId);
                        }
                      }}
                      key={row.row_key ?? row.id}
                    >
                      {props.selection ? (
                        <StyledTableCell selection>
                          <Checkbox
                            size="small"
                            color="primary"
                            checked={isItemSelected}
                            slotProps={{
                              input: { "aria-label": t("table.selectRow") },
                            }}
                          />
                        </StyledTableCell>
                      ) : null}
                      {props.columnsHeaders.map((header: any, index: any) => (
                        <StyledTableCell key={index} component="th" scope="row">
                          {getNestedValue(row, header.key)}
                        </StyledTableCell>
                      ))}
                      {props.actions ? (
                        <StyledTableCell align="center">
                          <Stack
                            direction={{
                              xs: "row",
                            }}
                            sx={{
                              gap: { xs: 0.5, sm: 1, md: 2 },
                              justifyContent: "center",
                            }}
                          >
                            {props.notWatchable ? null : (
                              <Tooltip arrow title={t("table.view")}>
                                <span>
                                  <IconButton
                                    size="small"
                                    sx={{ p: { xs: 0.5, sm: 1 } }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (props.type === "Equipas") {
                                        navigate(
                                          `/teams/${row.id}/?event=${eventId}`,
                                        );
                                      } else if (
                                        props.type === "Categorias" ||
                                        props.type === "CategoriasReadOnly" ||
                                        props.type === "EventCategories"
                                      ) {
                                        setActionedRow(row.id.toString());
                                        handleCategoryInfoModalOpen(e);
                                      } else {
                                        navigate(
                                          `/members/${row.id}/?section=personal_info`,
                                        );
                                      }
                                    }}
                                  >
                                    <Visibility
                                      color="primary"
                                      fontSize="small"
                                    ></Visibility>
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                            {(props.userRole === "main_admin" &&
                              props.editable) ||
                            (props.userRole === "subed_club" &&
                              props.editable) ? (
                              <Tooltip arrow title={t("table.edit")}>
                                <span>
                                  <IconButton
                                    size="small"
                                    sx={{ p: { xs: 0.5, sm: 1 } }}
                                    disabled={
                                      row.can_update_sensitive !== undefined
                                        ? props.disallowEdit &&
                                          row.can_update_sensitive
                                          ? false
                                          : true
                                        : false
                                    }
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (props.type == "Individuais") {
                                        handleRowEditFromIndiv(e, row.id);
                                      } else if (props.type == "Equipas") {
                                        handleRowEditFromTeam(e);
                                      } else if (props.type == "Pagamentos") {
                                        handlePaymentModalOpen(e, row.id);
                                      } else if (props.type === "Plano") {
                                        handlePaymentPlanModalOpen(e, row.id);
                                      } else {
                                        handleRowEdit(e, row.id);
                                      }
                                    }}
                                  >
                                    <Edit
                                      fontSize="small"
                                      color={
                                        row.can_update_sensitive === undefined
                                          ? "warning"
                                          : props.disallowEdit &&
                                              row.can_update_sensitive
                                            ? "warning"
                                            : "disabled"
                                      }
                                    ></Edit>
                                  </IconButton>
                                </span>
                              </Tooltip>
                            ) : null}
                            {props.deletable &&
                            (props.userRole === "main_admin" ||
                              props.userRole === "subed_club" ||
                              props.type === "Modalidades" ||
                              props.type === "Individuais") ? (
                              <Tooltip arrow title={t("table.remove")}>
                                <span>
                                  <IconButton
                                    size="small"
                                    sx={{ p: { xs: 0.5, sm: 1 } }}
                                    disabled={
                                      row.can_update_sensitive !== undefined
                                        ? props.disallowEdit &&
                                          row.can_update_sensitive
                                          ? false
                                          : true
                                        : false
                                    }
                                    onClick={(e) => {
                                      if (
                                        props.selectedDisciplineForCategory ===
                                        undefined
                                      ) {
                                        handleRowDelete(e, row.id);
                                      } else {
                                        handleCategoryRemove(e, row.id);
                                      }
                                    }}
                                  >
                                    <Delete
                                      fontSize="small"
                                      color={
                                        row.can_update_sensitive === undefined
                                          ? "error"
                                          : props.disallowEdit &&
                                              row.can_update_sensitive
                                            ? "error"
                                            : "disabled"
                                      }
                                    ></Delete>
                                  </IconButton>
                                </span>
                              </Tooltip>
                            ) : null}
                          </Stack>
                          {props.type === "Equipas" ? (
                            <ChooseEditModal
                              isModalOpen={isChooseModalOpen}
                              handleModalClose={handleChooseModalClose}
                              isEditModalOpen={isTeamMemberEditModalOpen}
                              handleEditModalClose={
                                handleTeamMemberEditModalClose
                              }
                              handleEditModalOpen={
                                handleTeamMemberEditModalOpen
                              }
                              id={row.id}
                              chosenMember={chosenMember}
                              setChosenMember={setChosenMember}
                            ></ChooseEditModal>
                          ) : null}
                        </StyledTableCell>
                      ) : null}
                    </StyledTableRow>
                  );
                })}
              </TableBody>
              <TableFooter>
                <TableRow>
                  {props.selection && !props.disallowDelete ? (
                    <StyledTableCell selection>
                      <Tooltip arrow title={t("table.removeSelected")}>
                        <span>
                          <IconButton
                            size="small"
                            sx={{ p: { xs: 0.5, sm: 1 } }}
                            disabled={selected.length === 0}
                            onClick={() => {
                              handleSelectionDelete();
                            }}
                          >
                            <Delete
                              fontSize="small"
                              color={
                                selected.length === 0 ? "disabled" : "error"
                              }
                            ></Delete>
                          </IconButton>
                        </span>
                      </Tooltip>
                    </StyledTableCell>
                  ) : (
                    <StyledTableCell></StyledTableCell>
                  )}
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
                        {
                          fontSize: { xs: "0.6rem", sm: "0.7rem" },
                        },
                      "& .MuiTablePagination-select": {
                        fontSize: { xs: "0.6rem", sm: "0.7rem" },
                      },
                    }}
                    rowsPerPageOptions={paginationObjToAdd}
                    count={props.count}
                    rowsPerPage={
                      props.pageSize ? props.pageSize : internalPageSize
                    }
                    page={props.page ? props.page - 1 : internalPage}
                    slotProps={{
                      select: {
                        inputProps: {
                          "aria-label": t("table.rowsPerPage"),
                        },
                        native: true,
                      },
                    }}
                    labelRowsPerPage={t("table.rowsPerPage")}
                    labelDisplayedRows={({ from, to, count }) =>
                      t(
                        count === -1
                          ? "table.displayedRowsUnknown"
                          : "table.displayedRows",
                        { from, to, count },
                      )
                    }
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    ActionsComponent={TablePaginationActions}
                  />
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
          {props.type === "Equipas" ||
          props.type === "CategoriasReadOnly" ||
          props.type === "Categorias" ||
          props.type === "EventCategories" ||
          props.type === "Plano" ? null : (
            <>
              <EditMemberModal
                isModalOpen={isEditModalOpen}
                handleModalClose={handleEditModalClose}
                id={actionedRow}
              ></EditMemberModal>
              <EditIndividualModal
                isModalOpen={isEditConfirmModalOpen}
                handleModalClose={handleEditConfirmModalClose}
                handleEditModalOpen={handleEditModalOpen}
                id={actionedRow}
              ></EditIndividualModal>
            </>
          )}
          {selected.length > 0 ? (
            <DeleteMemberModal
              isModalOpen={isDeleteAllModalOpen}
              handleModalClose={handleDeleteAllModalClose}
              handleModalOpen={handleDeleteAllModalOpen}
              from={props.type}
              id={
                props.data?.length === selected.length
                  ? undefined
                  : [
                      ...new Set(
                        selected
                          .map(
                            (selectionId) =>
                              props.data?.find(
                                (row: any) =>
                                  (row.row_key ?? row.id) === selectionId,
                              )?.id,
                          )
                          .filter(Boolean),
                      ),
                    ]
              }
              setSelected={setSelected}
              discipline={props.discipline}
            ></DeleteMemberModal>
          ) : (
            <DeleteMemberModal
              isModalOpen={isDeleteModalOpen}
              handleModalClose={handleDeleteModalClose}
              handleModalOpen={handleDeleteModalOpen}
              from={props.type}
              id={actionedRow}
              setSelected={setSelected}
              discipline={props.discipline}
            ></DeleteMemberModal>
          )}
        </Grid>
      )}
      {props.type === "Categorias" ||
      props.type === "CategoriasReadOnly" ||
      props.type === "EventCategories" ? (
        <CategoryInfoModal
          isModalOpen={isCategoryInfoModalOpen}
          handleModalClose={handleCategoryInfoModalClose}
          categoryId={actionedRow}
        ></CategoryInfoModal>
      ) : null}
      {props.type === "Pagamentos" ? (
        <EditMemberActivePaymentModal
          isOpen={isPaymentModalOpen}
          handleClose={handlePaymentModalClose}
          paymentId={actionedRow}
        ></EditMemberActivePaymentModal>
      ) : null}
      {props.type === "Plano" ? (
        <EditPaymentPlanModal
          handleModalClose={handlePaymentPlanModalClose}
          isModalOpen={isPlanModalOpen}
          id={actionedRow}
        ></EditPaymentPlanModal>
      ) : null}
    </>
  );
}
