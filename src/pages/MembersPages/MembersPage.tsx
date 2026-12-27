import { useAuth } from "../../access/GlobalAuthProvider";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  Grid,
  ListItem,
  ListItemText,
  Typography,
  Tooltip,
  IconButton,
  Pagination,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  TextField,
  CircularProgress,
  InputAdornment,
  Divider,
} from "@mui/material";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import { useUrlPagination } from "../../components/Table/useUrlPagination";
import EditMemberModal from "../../components/Modals/EditMemberModal";
import DeleteMembersModal from "../../components/Modals/DeleteMembersModal";
import AddButton from "../../components/Buttons/AddButton";
import { membersHooks } from "../../hooks";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { MemberTypes } from "../../config";
import MemberOrdering from "../../components/Members/members-filters/MemberOrdering";
import { useForm } from "react-hook-form";
import {
  VerifiedUser,
  AccountCircle,
  HourglassBottom,
  TableRows,
  CreditCard,
  Add,
  Search,
  Refresh,
  Clear,
  PersonOff,
} from "@mui/icons-material";
import RequestModal from "../../components/Modals/RequestModal";
import { useNavigate, useSearchParams } from "react-router-dom";
import stringAvatar from "../../dashboard/utils/avatarColor";
import { RequestTypeEnum } from "../../openapi";
import MemberFiltering from "../../components/Members/members-filters/MemberFiltering";
import { useTranslation } from "react-i18next";

export default function MembersPage() {
  const { userRole } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<string>("");
  const [debouncedQuery, setDebouncedQuery] = useState<string>("");
  const [searchParams, setSearchParams] = useSearchParams();
  const paramPage = searchParams.get("page") ?? "1";
  const paramPageSize = searchParams.get("page_size") ?? "10";

  const changePage = (number: string) => {
    setSearchParams((prev) => {
      prev.set("page", number);
      return prev;
    });
  };

  const [currentView, setCurrentView] = useState(() => {
    return localStorage.getItem("membersView") ?? "table";
  });
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(
    currentView === "table" ? 10 : 12,
  );

  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    if (currentView === "card" && paramPage) {
      newParams.delete("page_size");
      setSearchParams(newParams);
      setPage(Number(paramPage));
      // setPageSize(Number(paramPageSize));-
    }
  }, [paramPage, paramPageSize, currentView]);

  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    changePage(value.toString());
  };

  const prevViewRef = useRef("");

  useEffect(() => {
    localStorage.setItem("membersView", currentView);

    if (currentView === "table") {
      setPageSize(10);
    } else {
      setPageSize(12);
    }

    // Only run if previous value exists AND changed
    if (prevViewRef.current && prevViewRef.current !== currentView) {
      changePage("1");
    }

    // update previous value
    prevViewRef.current = currentView;
  }, [currentView]);

  // Declared after the view effect above, so the address wins over its default.
  const { onPageChange, onPageSizeChange } = useUrlPagination({
    enabled: currentView === "table",
    setPage,
    setPageSize,
  });

  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [actionedMember, setActionedMember] = useState<string>("");
  const [selectedUsers, setSelectedUsers] = useState<string>("");

  const handleModalOpen = (id: string) => {
    setIsRequestModalOpen(true);
    setActionedMember(id);
  };

  const handleModalClose = () => {
    setIsRequestModalOpen(false);
  };

  const getColumnMaping = () => {
    const columnMapping = [
      { key: "full_name", label: t("members.list.name") },
      { key: "gender", label: t("members.list.gender") },
    ];
    if (userRole === "main_admin" || userRole === "superuser") {
      columnMapping.push({ key: "username", label: t("members.list.club") });
    } else {
      columnMapping.push(
        { key: "age", label: t("members.list.age") },
        { key: "member_type", label: t("members.list.type") },
        { key: "verified", label: t("members.list.verified") },
      );
    }
    columnMapping.push({
      key: "updated_by",
      label: t("members.list.lastUpdated"),
    });
    return columnMapping;
  };

  const columnMaping = getColumnMaping();

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1);
      setDebouncedQuery(query);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const {
    control: filtersControl,
    watch: filtersWatch,
    setValue: filtersSetValue,
    reset: filtersReset,
    resetField: filtersResetField,
    formState: { dirtyFields: filtersDirtyFields },
  } = useForm({
    defaultValues: {
      quotesLegible: false,
      quotesOverdue: false,
      isCoach: false,
      isStudent: false,
      isAthlete: false,
      isMasculino: false,
      isFeminino: false,
      isValidated: false,
    },
  });

  const {
    control: orderControl,
    watch: orderWatch,
    reset: orderReset,
    formState: { errors: orderErrors, dirtyFields: orderDirtyFields },
  } = useForm({
    defaultValues: {
      first_name: "first_name",
      gender: "",
      member_type: "",
      birth_date: "",
    },
  });

  const filtersChangedCount = Object.keys(filtersDirtyFields).length;
  const orderChangedCount = Object.keys(orderDirtyFields).length;

  const [orderFields, setOrderFields] = useState([
    {
      key: "first_name",
      label: "members.list.firstName",
      options: ["first_name", "-first_name"],
    },
    {
      key: "gender",
      label: "members.list.gender",
      options: ["gender", "-gender"],
    },
    {
      key: "member_type",
      label: "members.list.type",
      options: ["member_type", "-member_type"],
    },
    {
      key: "birth_date",
      label: "members.list.age",
      options: ["birth_date", "-birth_date"],
    },
  ]);

  const ordering = orderFields
    .map((f: any) => orderWatch(f.key))
    .filter(Boolean)
    .join(",");

  const memberTypeFiltering = [
    { value: "isStudent", label: "student" },
    { value: "isAthlete", label: "athlete" },
    { value: "isCoach", label: "coach" },
  ]
    .filter((item: any) => filtersWatch(item.value))
    .map((item: any) => item.label)
    .join(",");

  const selectedGender =
    filtersWatch("isMasculino") && filtersWatch("isFeminino")
      ? undefined
      : filtersWatch("isMasculino")
        ? "Masculino"
        : filtersWatch("isFeminino")
          ? "Feminino"
          : undefined;

  const {
    data: membersData,
    isLoading: isMembersDataLoading,
    error: membersError,
    refetch: refetchMembersData,
  } = membersHooks.useFetchMembersData(
    page,
    pageSize,
    ordering,
    memberTypeFiltering,
    selectedGender,
    filtersWatch("quotesLegible") ? filtersWatch("quotesLegible") : undefined,
    filtersWatch("quotesOverdue") ? "unpaid" : undefined,
    filtersWatch("isValidated") ? true : undefined,
    selectedUsers === "" ? undefined : selectedUsers,
    debouncedQuery,
  );

  const memberRows = useMemo(() => {
    return membersData?.results.map((person) => ({
      id: person.id,
      full_name: person.full_name,
      gender: person.gender === "Masculino" ? "M" : "F",
      username: person.club?.username,
      member_type: (
        <Grid container spacing={1} justifyContent={"center"}>
          {person.member_types?.map((types: any, index: any) => (
            <Chip
              variant="outlined"
              color={
                types.member_type === "coach"
                  ? "secondary"
                  : types.member_type === "student"
                    ? "info"
                    : "warning"
              }
              key={index}
              size="small"
              label={
                MemberTypes.find((item) => item.value === types.member_type)
                  ? t(`members.types.${types.member_type}`, {
                      defaultValue: MemberTypes.find(
                        (item) => item.value === types.member_type,
                      )?.label,
                    })
                  : undefined
              }
            ></Chip>
          ))}
        </Grid>
      ),
      age: person.age,
      verified: person.is_validated ? (
        <Tooltip arrow title={t("members.list.verified")}>
          <Grid container flexDirection={"column"} alignItems={"center"}>
            <VerifiedUser color="disabled" />
          </Grid>
        </Tooltip>
      ) : person.request_status === null ||
        person.request_status !== "pending" ? (
        <Tooltip arrow title={t("members.profile.askVerification")}>
          <span>
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                handleModalOpen(person.id);
              }}
            >
              <AccountCircle color="primary" />
            </IconButton>
          </span>
        </Tooltip>
      ) : (
        <Tooltip arrow title={t("members.list.pending")}>
          <Grid container flexDirection={"column"} alignItems={"center"}>
            <HourglassBottom color="primary" />
          </Grid>
        </Tooltip>
      ),
      can_update_sensitive:
        userRole === "main_admin" ? true : !person.is_validated,
      past_month_payment_status: person.past_month_payment_status,
      updated_by: person.updated_by?.username ?? (
        <Typography color="textDisabled">N/A</Typography>
      ),
    }));
  }, [membersData, userRole, t]);

  const canAddMembers = ["main_admin", "subed_club"].includes(userRole);
  const canChangeRows = ["main_admin", "subed_club"].includes(userRole);
  const canSelectRows = ["main_admin", "superuser", "subed_club"].includes(
    userRole,
  );

  type MemberRow = NonNullable<typeof memberRows>[number];
  const [editedMemberId, setEditedMemberId] = useState<string>("");
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [membersToDelete, setMembersToDelete] = useState<string[]>([]);

  const actions = useTableActions<MemberRow>();
  // Verified members are protected from everyone but the main admin.
  const isLocked = (member: MemberRow) => !member.can_update_sensitive;
  const rowActions = [
    actions.view((member) =>
      navigate(`/members/${member.id}/?section=personal_info`),
    ),
    ...(canChangeRows
      ? [
          actions.edit(
            (member) => {
              setEditedMemberId(member.id);
              setIsEditModalOpen(true);
            },
            { disabled: isLocked },
          ),
          actions.remove((member) => setMembersToDelete([member.id]), {
            disabled: isLocked,
          }),
        ]
      : []),
  ];

  return (
    <>
      <PageInfoCard
        description={t(
          userRole === "main_admin"
            ? "members.list.adminDescription"
            : "members.list.clubDescription",
          { platform: import.meta.env.VITE_DISPLAY_BUTTON_SIGLA },
        )}
        title={t("members.list.title")}
      ></PageInfoCard>
      <Grid size={12} m={{ xs: 1, sm: 2, md: 4 }}>
        {membersError ? null : (
          <Grid
            size={12}
            container
            spacing={{ xs: 1, sm: 1.5 }}
            pb={1}
            sx={{ borderBottom: 1, borderColor: "divider" }}
            alignItems="center"
          >
            {canAddMembers ? (
              <Grid size={{ xs: 12, sm: 3 }}>
                <Grid
                  sx={{
                    display: { xs: "none", sm: "flex" },
                  }}
                >
                  <AddButton
                    borderless
                    label={t("members.list.add")}
                    to="new_member/"
                  ></AddButton>
                </Grid>
                <Grid
                  sx={{
                    display: { xs: "flex", sm: "none" },
                  }}
                >
                  <Tooltip placement="top" title={t("members.list.add")}>
                    <IconButton
                      onClick={() => navigate("new_member/")}
                      sx={{
                        border: 1,
                        borderRadius: 3,
                        bgcolor: "#2e7d32",
                        "&:hover": { bgcolor: "#2e7d32" },
                      }}
                      color="success"
                      aria-label={t("members.list.add")}
                    >
                      <Add sx={{ color: "white" }}></Add>
                    </IconButton>
                  </Tooltip>
                </Grid>
              </Grid>
            ) : null}
            <Grid
              size={{ xs: 12, sm: canAddMembers ? 9 : 12 }}
              container
              spacing={1}
              alignItems="center"
              justifyContent="flex-end"
            >
              <Grid size={{ xs: 12, md: 4 }} sx={{ minWidth: 0 }}>
                <TextField
                  fullWidth
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("members.list.searchPlaceholder")}
                  variant="outlined"
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      height: 36,
                      borderRadius: 3,
                    },
                    "& .MuiInputBase-input::placeholder": {
                      fontSize: "0.7rem",
                    },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: isMembersDataLoading ? (
                        <CircularProgress size={16} />
                      ) : query === "" ? null : (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setQuery("")}
                            edge="end"
                            aria-label={t("members.list.clearSearch")}
                          >
                            <Clear color="error"></Clear>
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Grid>
              <Grid
                size={{ xs: 12, md: 8 }}
                container
                spacing={1}
                alignItems="center"
                justifyContent={{ xs: "space-between", md: "flex-end" }}
              >
                <Grid container spacing={1} alignItems="center">
                  <MemberOrdering
                    isLoading={isMembersDataLoading}
                    control={orderControl}
                    reset={orderReset}
                    errors={orderErrors}
                    changedCount={orderChangedCount}
                    orderFields={orderFields}
                    setOrderFields={setOrderFields}
                  ></MemberOrdering>
                  <MemberFiltering
                    isLoading={isMembersDataLoading}
                    control={filtersControl}
                    setValue={filtersSetValue}
                    reset={filtersReset}
                    resetField={filtersResetField}
                    changedCount={filtersChangedCount}
                    setSelectedUsers={setSelectedUsers}
                    setPage={setPage}
                  ></MemberFiltering>
                </Grid>
                <Grid alignItems="center" container spacing={1}>
                  <Tooltip placement="top" title={t("members.list.tableView")}>
                    <span>
                      <Button
                        aria-label={t("members.list.tableView")}
                        aria-pressed={currentView === "table"}
                        sx={{
                          width: 38,
                          minWidth: 38,
                          height: 36,
                          p: 0,
                          color:
                            currentView === "table"
                              ? "common.white"
                              : "primary.main",
                          bgcolor:
                            currentView === "table"
                              ? "primary.main"
                              : "transparent",
                          borderColor: "primary.main",
                          "&:hover": {
                            bgcolor:
                              currentView === "table"
                                ? "primary.dark"
                                : "action.hover",
                          },
                        }}
                        variant="outlined"
                        onClick={() => setCurrentView("table")}
                      >
                        <TableRows fontSize="small" />
                      </Button>
                    </span>
                  </Tooltip>
                  <Tooltip placement="top" title={t("members.list.cardView")}>
                    <span>
                      <Button
                        aria-label={t("members.list.cardView")}
                        aria-pressed={currentView === "card"}
                        sx={{
                          width: 38,
                          minWidth: 38,
                          height: 36,
                          p: 0,
                          color:
                            currentView === "card"
                              ? "common.white"
                              : "primary.main",
                          bgcolor:
                            currentView === "card"
                              ? "primary.main"
                              : "transparent",
                          borderColor: "primary.main",
                          "&:hover": {
                            bgcolor:
                              currentView === "card"
                                ? "primary.dark"
                                : "action.hover",
                          },
                        }}
                        variant="outlined"
                        onClick={() => setCurrentView("card")}
                      >
                        <CreditCard fontSize="small" />
                      </Button>
                    </span>
                  </Tooltip>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        )}
        {currentView === "card" &&
        !isMembersDataLoading &&
        membersData !== undefined &&
        membersData?.count !== 0 ? (
          <Typography variant="subtitle1" m={3} mb={2} sx={{ color: "gray" }}>
            {t("members.list.memberCount", { count: membersData?.count })}
          </Typography>
        ) : null}
        {membersError ? (
          <Grid my={3} container justifyContent="center" size={12}>
            <ListItem sx={{ textAlign: "center" }}>
              <ListItemText primary={t("members.list.error")}></ListItemText>
            </ListItem>
            <Button
              startIcon={<Refresh />}
              disabled={isMembersDataLoading}
              onClick={() => refetchMembersData()}
            >
              {t("members.list.retry")}
            </Button>
          </Grid>
        ) : currentView === "table" ? (
          <Grid mt={3}>
            <DataTable
              rows={memberRows ?? []}
              columns={columnMaping}
              actions={rowActions}
              onDeleteSelected={
                canSelectRows
                  ? (members) =>
                      setMembersToDelete(members.map((member) => member.id))
                  : undefined
              }
              isSelectable={(member) => !isLocked(member)}
              isRowHighlighted={(member) =>
                member.past_month_payment_status === "unpaid"
              }
              loading={isMembersDataLoading}
              pagination={{
                page,
                pageSize,
                count: membersData?.count ?? 0,
                onPageChange,
                onPageSizeChange,
              }}
            />
          </Grid>
        ) : (
          <Grid container spacing={3}>
            {memberRows?.length === 0 ? (
              <Card
                variant="outlined"
                sx={{ borderColor: "divider", width: "100%", mt: 2 }}
              >
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: 1,
                    py: 3,
                  }}
                >
                  <PersonOff color="disabled" />
                  <Typography variant="body2" color="textDisabled">
                    {t("members.list.noResults")}
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              memberRows?.map((person: any) => (
                <Grid
                  key={person.id}
                  size={{ xl: 3, lg: 4, md: 6, xs: 12 }}
                  sx={{ display: "flex" }}
                >
                  <Tooltip title={t("members.list.view")} placement="top">
                    <Card
                      onClick={() => {
                        navigate(`/members/${person.id}/`);
                      }}
                      sx={{
                        width: "100%",
                        height: "100%",
                        cursor: "pointer",
                        border: "1px solid",
                        borderColor:
                          person.past_month_payment_status === "unpaid"
                            ? "warning.main"
                            : "divider",
                        backgroundColor:
                          person.past_month_payment_status === "unpaid"
                            ? "rgba(255, 165, 0, 0.08)"
                            : "background.paper",
                        transition:
                          "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
                        "&:hover": {
                          transform: "translateY(-3px)",
                          boxShadow: 4,
                          borderColor:
                            person.past_month_payment_status === "unpaid"
                              ? "warning.dark"
                              : "primary.main",
                          cursor: "pointer",
                        },
                      }}
                    >
                      <CardContent
                        sx={{
                          p: 2.5,
                          "&:last-child": {
                            pb: 2.5,
                          },
                        }}
                      >
                        <Grid
                          container
                          direction={"column"}
                          size={12}
                          spacing={2.5}
                        >
                          <Grid
                            container
                            alignItems={"center"}
                            spacing={2}
                            wrap="nowrap"
                          >
                            <Avatar {...stringAvatar(person.full_name, 56)} />
                            <Grid size={9} sx={{ minWidth: 0 }}>
                              <Typography
                                variant="subtitle1"
                                fontWeight={700}
                                sx={{ overflowWrap: "anywhere" }}
                              >
                                {person.full_name}
                              </Typography>
                              {["main_admin", "superuser"].includes(userRole) &&
                              person.username ? (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ overflowWrap: "anywhere" }}
                                >
                                  {person.username}
                                </Typography>
                              ) : null}
                            </Grid>
                            {userRole === "main_admin" ? null : (
                              <Grid
                                container
                                justifyContent="center"
                                alignItems="center"
                                sx={{ flexShrink: 0 }}
                              >
                                {person.verified}
                              </Grid>
                            )}
                          </Grid>
                          <Divider />
                          <Grid
                            container
                            alignItems="center"
                            spacing={1}
                            sx={{ minHeight: 32 }}
                          >
                            {userRole === "main_admin" ? null : (
                              <Chip
                                variant="outlined"
                                size="small"
                                label={t("members.list.age", {
                                  count: person.age,
                                })}
                              />
                            )}
                            <Chip
                              variant="outlined"
                              size="small"
                              label={t(
                                `members.genders.${person.gender === "M" ? "Masculino" : "Feminino"}`,
                              )}
                            />
                            {person.past_month_payment_status === "unpaid" ? (
                              <Chip
                                color="warning"
                                size="small"
                                label={t("members.list.overdue")}
                              />
                            ) : null}
                          </Grid>
                          {userRole === "main_admin" ? null : (
                            <Grid container alignItems="center" size={12}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                component="div"
                                sx={{ mb: 0.5 }}
                              >
                                {t("members.list.memberTypesLabel")}
                              </Typography>
                              {person.member_type}
                            </Grid>
                          )}
                        </Grid>
                      </CardContent>
                    </Card>
                  </Tooltip>
                </Grid>
              ))
            )}
          </Grid>
        )}
      </Grid>
      {membersData?.count === 0 ||
      isMembersDataLoading ||
      membersError ||
      currentView === "table" ? null : (
        <Grid size={12} mt={5} container justifyContent={"center"}>
          <Pagination
            count={Math.ceil((membersData?.count ?? 0) / 12)}
            page={page}
            onChange={handleChange}
            color="primary"
          />
        </Grid>
      )}
      <RequestModal
        id={actionedMember}
        isOpen={isRequestModalOpen}
        handleClose={handleModalClose}
        requestType={RequestTypeEnum.VERIFY}
      ></RequestModal>
      <EditMemberModal
        isModalOpen={isEditModalOpen}
        handleModalClose={() => setIsEditModalOpen(false)}
        id={editedMemberId}
      ></EditMemberModal>
      <DeleteMembersModal
        ids={membersToDelete}
        onClose={() => setMembersToDelete([])}
      ></DeleteMembersModal>
    </>
  );
}
