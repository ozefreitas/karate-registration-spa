import {
  Card,
  CardContent,
  Tabs,
  Tooltip,
  Tab,
  Grid,
  TextField,
  MenuItem,
  Button,
  Typography,
  FormHelperText,
  IconButton,
  Chip,
  Popover,
  Paper,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
} from "@mui/material";
import {
  Delete,
  ContentCopy,
  Close,
  Check,
  Block,
  ThumbUp,
  PictureAsPdf,
  Visibility,
} from "@mui/icons-material";
import { useEffect, useState, useMemo } from "react";
import { adminHooks, membersHooks, authHooks } from "../../hooks";
import { useSnackbar } from "notistack";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { useNavigate, useSearchParams } from "react-router-dom";
import AllUseTable from "../../components/Table/AllUseTable";
import { formatDateTime } from "../../utils/utils";
import ActionValidationModal from "../../components/Modals/ActionValidationModal";
import FormCard from "../../dashboard/FormCard";
import { useAuth } from "../../access/GlobalAuthProvider";
import InfoBaseModal from "../../components/base-modals/InfoBaseModal";
import type { Users } from "../../openapi";
import FormAccordion from "../../dashboard/FormAccordion";
import { Trans, useTranslation } from "react-i18next";

export default function MainSettingsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const baseURL = import.meta.env.VITE_FRONTEND_URL || "http://localhost:5173";
  const { enqueueSnackbar } = useSnackbar();
  const [clickedUsername, setClickedUsername] = useState<string>("");
  console.log(setClickedUsername);
  const [selectedPasswordRequestId, setSelectedPasswordRequestId] =
    useState<string>("");
  const [createdPasswordURL, setCreatedPasswordURL] = useState<string>("");
  const [accountToRemove, setAccountToRemove] = useState<Users | null>(null);
  const [isActionValidationModalOpen, setIsActionValidationModalOpen] =
    useState<boolean>(false);
  const [currentValidationId, setCurrentValidationId] = useState<string>("");
  const [currentValidationType, setCurrentValidationType] = useState<
    "approve" | "reject" | null
  >(null);
  const [currentRequestType, setCurrentRequestType] = useState<
    "general" | "verify" | "exams"
  >("general");

  const handleActionValidationModalOpen = (
    id: string,
    type: "approve" | "reject",
    request_type: "general" | "verify" | "exams",
  ) => {
    setCurrentValidationId(id);
    setCurrentValidationType(type);
    setCurrentRequestType(request_type);
    setIsActionValidationModalOpen(true);
  };

  const handleActionValidationModalClose = () => {
    setIsActionValidationModalOpen(false);
  };

  const [searchParams, setSearchParams] = useSearchParams();

  const section = searchParams.get("section") || "accounts_manager";

  const [anchorPosition, setAnchorPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  console.log(activeRequestId);
  const [activeRequestMessage, setActiveRequestMessage] = useState<
    string | null
  >(null);

  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    requestId: string,
    message: string,
  ) => {
    event.preventDefault();

    setAnchorPosition({
      top: event.clientY + 20,
      left: event.clientX + 10,
    });

    setActiveRequestId(requestId);
    setActiveRequestMessage(message);
  };

  const handleClose = () => {
    setAnchorPosition(null);
    setActiveRequestId(null);
    setTimeout(() => {
      setActiveRequestMessage(null);
    }, 100);
  };

  const open = Boolean(anchorPosition);

  const { refetch } = adminHooks.useFetchClubUsersData(clickedUsername);

  const {
    data: requestingPasswordsData,
    isLoading: isPasswordRequestsLoading,
  } = adminHooks.useFetchPasswordResetRequests();

  const generatePasswordResetURL = authHooks.useCreatePasswordRecoveryURL();

  // const acountDetails = useMemo(() => {
  //   return requestAccountData?.results
  //     .filter((acount: any) => acount.id === selectedRequestId)
  //     .map((acount: any) => ({
  //       id: acount.id,
  //       id_number: acount.id_number,
  //       first_name: acount.first_name,
  //       last_name: acount.last_name,
  //       email: acount.email,
  //       username: acount.username,
  //     }))[0];
  // }, [requestAccountData, selectedRequestId]);

  const passwordRequestedDetails = useMemo(
    () =>
      requestingPasswordsData?.find(
        (acount: any) =>
          Number(acount.id) === Number(selectedPasswordRequestId),
      )?.club_user,
    [requestingPasswordsData, selectedPasswordRequestId],
  );

  useEffect(() => {
    if (clickedUsername !== "") {
      refetch();
    }
  }, [clickedUsername]);

  // const { data: isTokenAvailable } = authHooks.useFetchToken(
  //   acountDetails?.username,
  // );

  // useEffect(() => {
  //   if (isTokenAvailable?.data.error === undefined) {
  //     setCreatedToken(isTokenAvailable?.data.token);
  //   } else {
  //     setCreatedToken("");
  //   }
  // }, [isTokenAvailable]);

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    event.preventDefault();
    setSearchParams({ section: newValue });
  };

  const handlePasswordRequestAcountChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setSelectedPasswordRequestId(event.target.value);
    setCreatedPasswordURL("");
  };

  // const handleTokenCreation = () => {
  //   const data = { username: acountDetails?.username, alive_time: 3 };
  //   createSignUpToken.mutate(data, {
  //     onSuccess: (data: any) => {
  //       setCreatedToken(data.data.token);
  //     },
  //   });
  // };

  const handlePasswordURLCreation = () => {
    generatePasswordResetURL.mutate(
      { username: passwordRequestedDetails.id },
      {
        onSuccess: (data: any) => {
          setCreatedPasswordURL(`${baseURL}${data.url}`);
        },
      },
    );
  };

  // const handleAcountRejection = () => {
  //   rejectAcount.mutate(acountDetails?.id, {
  //     onSuccess: () => {
  //       setSelectedRequestId("");
  //     },
  //   });
  // };

  function copyToClipboard(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        console.log("Text copied to clipboard!");
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  }

  const {
    data: memberValidationRequestData,
    isLoading: isMemberValidationRequestsLoading,
  } = membersHooks.useFetchMemberValidationRequestsData();
  const {
    data: childAccounts,
    isLoading: isChildAccountsLoading,
    isError: isChildAccountsError,
    refetch: refetchChildAccounts,
  } = adminHooks.useFetchChildAccountsData(user?.role);
  const removeChildAccount = adminHooks.useDeleteChildAccount();

  const handleChildAccountRemoval = () => {
    if (!accountToRemove) return;
    removeChildAccount.mutate(accountToRemove.id, {
      onSuccess: () => setAccountToRemove(null),
    });
  };

  const deleteMemberValidationRequest =
    membersHooks.useDeleteMemberValidationRequest();

  // Memoize `rows` to compute only when `members` changes
  const requestsVerifyRows = useMemo(() => {
    return memberValidationRequestData?.results
      .filter((request) => request.request_type === "verify")
      .map((request) => ({
        id: request.id,
        memberId: request.person.id,
        message:
          request.message === "" ? (
            <Typography color="textDisabled">
              {t("adminSettings.requests.notAvailable")}
            </Typography>
          ) : (
            <Button
              sx={{
                borderRadius: 10,
                boxShadow: "none",
                "&:hover": {
                  transform: "none",
                  boxShadow: "none",
                },
                textTransform: "none",
              }}
              size="small"
              variant="outlined"
              onClick={(e) =>
                handleClick(e, String(request.id), request.message!)
              }
            >
              {t("adminSettings.requests.view")}
            </Button>
          ),
        fullName: request.person.full_name,
        reviewed_at:
          request.reviewed_at === null ? (
            <Typography color="textDisabled">
              {t("adminSettings.requests.pendingReview")}
            </Typography>
          ) : (
            formatDateTime(request.reviewed_at!, "both")
          ),
        created_at: formatDateTime(request.created_at, "both"),
        birthDate: request.member_birth_date,
        gender: request.person.gender === "Masculino" ? "M" : "F",
        username: request.requested_by.username,
        actions:
          request.status === "rejected" ? (
            <Grid
              container
              alignItems={"center"}
              justifyContent={"space-between"}
            >
              <Chip
                color="error"
                label={t("adminSettings.requests.rejected")}
                icon={<Block />}
              ></Chip>
              <Tooltip title={t("adminSettings.requests.remove")}>
                <span>
                  <IconButton
                    onClick={() => {
                      deleteMemberValidationRequest.mutate({
                        validationId: String(request.id),
                      });
                    }}
                    color="error"
                  >
                    <Delete color="error"></Delete>
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>
          ) : request.status === "approved" ? (
            <Grid container alignItems={"center"} justifyContent={"center"}>
              <Chip
                color="success"
                label={t("adminSettings.requests.approved")}
                icon={<ThumbUp />}
              ></Chip>
              <Tooltip title={t("adminSettings.requests.remove")}>
                <span>
                  <IconButton
                    onClick={() => {
                      deleteMemberValidationRequest.mutate({
                        validationId: String(request.id),
                      });
                    }}
                    color="error"
                  >
                    <Delete color="error"></Delete>
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>
          ) : (
            <Grid>
              <Tooltip arrow title={t("adminSettings.requests.accept")}>
                <span>
                  <IconButton
                    onClick={() => {
                      handleActionValidationModalOpen(
                        String(request.id),
                        "approve",
                        "verify",
                      );
                    }}
                    color="success"
                  >
                    <Check color="success"></Check>
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip arrow title={t("adminSettings.requests.reject")}>
                <span>
                  <IconButton
                    onClick={() => {
                      handleActionValidationModalOpen(
                        String(request.id),
                        "reject",
                        "verify",
                      );
                    }}
                    color="error"
                  >
                    <Close color="error"></Close>
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>
          ),
      }));
  }, [memberValidationRequestData, t]);

  const openFile = (fileUrl: string) => {
    window.open(fileUrl, "_blank", "noopener,noreferrer");
  };

  // Memoize `rows` to compute only when `members` changes
  const requestsExamsRows = useMemo(() => {
    return memberValidationRequestData?.results
      .filter((request) => request.request_type === "exams")
      .map((request) => ({
        id: request.id,
        memberId: request.person.id,
        message:
          request.message === "" ? (
            <Typography color="textDisabled">
              {t("adminSettings.requests.notAvailable")}
            </Typography>
          ) : (
            <Button
              sx={{
                borderRadius: 10,
                boxShadow: "none",
                "&:hover": {
                  transform: "none",
                  boxShadow: "none",
                },
                textTransform: "none",
              }}
              size="small"
              variant="outlined"
              onClick={(e) =>
                handleClick(e, String(request.id), request.message!)
              }
            >
              {t("adminSettings.requests.view")}
            </Button>
          ),
        fullName: request.person.full_name,
        reviewed_at:
          request.reviewed_at === null ? (
            <Typography color="textDisabled">
              {t("adminSettings.requests.pendingReview")}
            </Typography>
          ) : (
            formatDateTime(request.reviewed_at!, "both")
          ),
        created_at: formatDateTime(request.created_at, "both"),
        birthDate: request.member_birth_date,
        gender: request.person.gender === "Masculino" ? "M" : "F",
        username: request.requested_by.username,
        file: (
          <Tooltip
            arrow
            title={
              request.file === null
                ? t("adminSettings.requests.fileUnavailable")
                : t("adminSettings.requests.viewProposal")
            }
          >
            <span>
              <IconButton
                onClick={() => {
                  openFile(request.file!);
                }}
                disabled={request.file === null}
              >
                <PictureAsPdf
                  color={request.file === null ? "disabled" : "info"}
                ></PictureAsPdf>
              </IconButton>
            </span>
          </Tooltip>
        ),
        actions:
          request.status === "rejected" ? (
            <Grid
              container
              alignItems={"center"}
              justifyContent={"space-between"}
            >
              <Chip
                color="error"
                label={t("adminSettings.requests.rejected")}
                icon={<Block />}
              ></Chip>
              <Tooltip title={t("adminSettings.requests.remove")}>
                <span>
                  <IconButton
                    onClick={() => {
                      deleteMemberValidationRequest.mutate({
                        validationId: String(request.id),
                      });
                    }}
                    color="error"
                  >
                    <Delete color="error"></Delete>
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>
          ) : request.status === "approved" ? (
            <Grid container alignItems={"center"} justifyContent={"center"}>
              <Chip
                color="success"
                label={t("adminSettings.requests.approved")}
                icon={<ThumbUp />}
              ></Chip>
              <Tooltip title={t("adminSettings.requests.remove")}>
                <span>
                  <IconButton
                    onClick={() => {
                      deleteMemberValidationRequest.mutate({
                        validationId: String(request.id),
                      });
                    }}
                    color="error"
                  >
                    <Delete color="error"></Delete>
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>
          ) : (
            <Grid>
              <Tooltip arrow title={t("adminSettings.requests.accept")}>
                <span>
                  <IconButton
                    onClick={() => {
                      handleActionValidationModalOpen(
                        String(request.id),
                        "approve",
                        "exams",
                      );
                    }}
                    color="success"
                  >
                    <Check color="success"></Check>
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip arrow title={t("adminSettings.requests.reject")}>
                <span>
                  <IconButton
                    onClick={() => {
                      handleActionValidationModalOpen(
                        String(request.id),
                        "reject",
                        "exams",
                      );
                    }}
                    color="error"
                  >
                    <Close color="error"></Close>
                  </IconButton>
                </span>
              </Tooltip>
            </Grid>
          ),
      }));
  }, [memberValidationRequestData, t]);

  const getColumnMapping = (type: string) => {
    const columnMapping = [
      { key: "fullName", label: t("adminSettings.requests.columns.name") },
    ];

    if (type !== "exams") {
      columnMapping.push(
        {
          key: "birthDate",
          label: t("adminSettings.requests.columns.birthDate"),
        },
        { key: "gender", label: t("adminSettings.requests.columns.gender") },
      );
    }
    columnMapping.push(
      { key: "username", label: t("adminSettings.requests.columns.club") },
      { key: "message", label: t("adminSettings.requests.columns.message") },
      { key: "created_at", label: t("adminSettings.requests.columns.created") },
      {
        key: "reviewed_at",
        label: t("adminSettings.requests.columns.reviewed"),
      },
    );

    if (type === "exams") {
      columnMapping.push({
        key: "file",
        label: t("adminSettings.requests.columns.file"),
      });
    }
    columnMapping.push({
      key: "actions",
      label: t("adminSettings.requests.columns.actions"),
    });

    return columnMapping;
  };

  return (
    <Grid>
      <PageInfoCard
        description={t("paymentManager.settings.adminDescription")}
        title={t("paymentManager.settings.adminTitle")}
      ></PageInfoCard>

      {/* Tabs */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderBottomRightRadius: 0,
          borderBottomLeftRadius: 0,
          m: { xs: 1, sm: 2, md: 4 },
          pt: 1,
          bgcolor: "background.paper",
        }}
      >
        <Tabs
          sx={{
            "& .MuiTab-root": { color: "#e81c24" },
            "& .Mui-selected": { color: "#e81c24" },
            "& .MuiTabs-indicator": { backgroundColor: "#e81c24" },
            "& .MuiTab-fullWidth	": { color: "#e81c24" },
            color: "#e81c24",
          }}
          value={section}
          onChange={handleChange}
          variant="fullWidth"
          textColor="inherit"
        >
          <Tab
            value="accounts_manager"
            label={t("paymentManager.settings.accountsTab")}
          />
          <Tab
            value="payments_settings"
            label={t("paymentManager.settings.paymentsTab")}
          />
          <Tab
            value="members_manager"
            label={t("paymentManager.settings.membersTab")}
          />
        </Tabs>
      </Paper>

      {/* Sections */}
      {section === "accounts_manager" ? (
        <Grid container spacing={2} mx={{ xs: 1, sm: 2, md: 4 }} size={12}>
          {["main_admin", "single_admin", "superuser"].includes(
            user?.role ?? "",
          ) && (
            <FormAccordion title={t("adminSettings.accounts.title")}>
              <Grid size={12}>
                {isChildAccountsLoading ? (
                  <Grid container justifyContent="center" py={2}>
                    <CircularProgress size={24} />
                  </Grid>
                ) : isChildAccountsError ? (
                  <Grid
                    container
                    alignItems="center"
                    justifyContent="space-between"
                    p={2}
                  >
                    <Typography color="error">
                      {t("adminSettings.accounts.loadError")}
                    </Typography>
                    <Button onClick={() => refetchChildAccounts()}>
                      {t("adminSettings.accounts.retry")}
                    </Button>
                  </Grid>
                ) : childAccounts?.length ? (
                  <List disablePadding>
                    {childAccounts.map((account, index) => (
                      <ListItem
                        key={account.id}
                        divider={index < childAccounts.length - 1}
                        secondaryAction={
                          <Grid container spacing={1}>
                            <Tooltip
                              title={t("adminSettings.accounts.details")}
                            >
                              <span>
                                <IconButton
                                  color="info"
                                  aria-label={t(
                                    "adminSettings.accounts.viewAccountAria",
                                    { username: account.username },
                                  )}
                                  onClick={() =>
                                    navigate(`/profile/detail/${account.id}/`)
                                  }
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                            {user?.role === "main_admin" && (
                              <Tooltip
                                title={t("adminSettings.accounts.remove")}
                              >
                                <span>
                                  <IconButton
                                    color="error"
                                    aria-label={t(
                                      "adminSettings.accounts.removeAccountAria",
                                      { username: account.username },
                                    )}
                                    onClick={() => setAccountToRemove(account)}
                                  >
                                    <Delete fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                          </Grid>
                        }
                      >
                        <ListItemText primary={account.username} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography color="textDisabled" p={2}>
                    {t("adminSettings.accounts.noAccounts")}
                  </Typography>
                )}
              </Grid>
            </FormAccordion>
          )}
          {/* <FormCard title="Adicionar/Remover Clubes">
            <Grid
              container
              justifyContent="space-between"
              alignItems="center"
              size={12}
            >
              <Grid size={6} p={2}>
                <TextField
                  color="warning"
                  variant={"outlined"}
                  label="Conta Associada"
                  select
                  fullWidth
                  multiline
                  maxRows={8}
                  value={selectedUserId}
                  onChange={handleClubChange}
                >
                  {availableClubsData?.count === 0 ? (
                    <MenuItem disabled>Sem opções disponíveis.</MenuItem>
                  ) : (
                    <MenuItem sx={{ color: "lightgrey" }} value="">
                      -- Selecionar --
                    </MenuItem>
                  )}
                  {availableClubsData?.results.map((item, index: number) => (
                    <MenuItem key={index} value={item.id}>
                      {item.club}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={6} container justifyContent="space-evenly">
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleDeleteModalOpen}
                  disabled={selectedUserId === ""}
                  startIcon={<Delete />}
                >
                  Eliminar Clube
                </Button>
                <Button
                  variant="contained"
                  color={"success"}
                  type={"submit"}
                  startIcon={<Add></Add>}
                  onClick={handleAddClubModalOpen}
                >
                  Adicionar Clube
                </Button>
              </Grid>
            </Grid>
          </FormCard>

          <FormCard title="Adicionar/Remover Clubes">
            <Grid size={12}>
              <Grid size={12} p={2}>
                <TextField
                  color="warning"
                  variant={"outlined"}
                  label="Conta a Inspecionar"
                  select
                  fullWidth
                  multiline
                  maxRows={8}
                  value={selectedRequestId}
                  onChange={handleAcountChange}
                >
                  {requestAccountData?.count === 0 ? (
                    <MenuItem disabled>Sem opções disponíveis.</MenuItem>
                  ) : (
                    <MenuItem sx={{ color: "lightgrey" }} value="">
                      -- Selecionar --
                    </MenuItem>
                  )}
                  {requestAccountData?.results.map((item, index: number) => (
                    <MenuItem key={index} value={item.id}>
                      {item.username}
                    </MenuItem>
                  ))}
                </TextField>

                {acountDetails === undefined ? null : (
                  <Card sx={{ m: 2 }}>
                    <CardContent>
                      <FormControl
                        sx={{ pb: 2, justifyContent: "center" }}
                        component="fieldset"
                        variant="standard"
                      >
                        <FormControlLabel
                          sx={{ mr: 2 }}
                          labelPlacement="start"
                          label={
                            <Typography
                              sx={{ fontWeight: "bold", fontSize: 18, pr: 2 }}
                            >
                              Primeiro Nome:
                            </Typography>
                          }
                          control={
                            <TextField
                              sx={{ width: "200px" }}
                              color="warning"
                              variant="standard"
                              label=""
                              value={acountDetails.first_name}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                  disableUnderline: true,
                                  style: { fontSize: 18, marginRight: 10 },
                                },
                              }}
                            />
                          }
                        ></FormControlLabel>
                      </FormControl>
                      <FormControl
                        sx={{ pb: 2, justifyContent: "center" }}
                        component="fieldset"
                        variant="standard"
                      >
                        <FormControlLabel
                          sx={{ mr: 2 }}
                          labelPlacement="start"
                          label={
                            <Typography
                              sx={{ fontWeight: "bold", fontSize: 18, pr: 2 }}
                            >
                              Último Nome:
                            </Typography>
                          }
                          control={
                            <TextField
                              sx={{ width: "200px" }}
                              color="warning"
                              variant="standard"
                              label=""
                              value={acountDetails.last_name}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                  disableUnderline: true,
                                  style: { fontSize: 18, marginRight: 10 },
                                },
                              }}
                            />
                          }
                        ></FormControlLabel>
                      </FormControl>
                      <FormControl
                        sx={{ pb: 2, justifyContent: "center" }}
                        component="fieldset"
                        variant="standard"
                      >
                        <FormControlLabel
                          sx={{ mr: 2 }}
                          labelPlacement="start"
                          label={
                            <Typography
                              sx={{ fontWeight: "bold", fontSize: 18, pr: 2 }}
                            >
                              Identificação:
                            </Typography>
                          }
                          control={
                            <TextField
                              sx={{ width: "150px" }}
                              color="warning"
                              variant="standard"
                              label=""
                              value={acountDetails.id_number}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                  disableUnderline: true,
                                  style: { fontSize: 18, marginRight: 10 },
                                },
                              }}
                            />
                          }
                        ></FormControlLabel>
                      </FormControl>
                      <FormControl
                        sx={{ pb: 2, justifyContent: "center" }}
                        component="fieldset"
                        variant="standard"
                      >
                        <FormControlLabel
                          sx={{ mr: 2 }}
                          labelPlacement="start"
                          label={
                            <Typography
                              sx={{ fontWeight: "bold", fontSize: 18, pr: 2 }}
                            >
                              Email:
                            </Typography>
                          }
                          control={
                            <TextField
                              sx={{ width: "300px" }}
                              color="warning"
                              variant="standard"
                              label=""
                              value={
                                acountDetails.email === ""
                                  ? "N/A"
                                  : acountDetails.email
                              }
                              slotProps={{
                                input: {
                                  readOnly: true,
                                  disableUnderline: true,
                                  style: {
                                    fontSize: 18,
                                    marginRight: 10,
                                    color:
                                      acountDetails.email === ""
                                        ? "red"
                                        : undefined,
                                  },
                                },
                              }}
                            />
                          }
                        ></FormControlLabel>
                      </FormControl>
                    </CardContent>
                    <CardActions
                      sx={{
                        justifyContent: "flex-end",
                        alignContent: "center",
                      }}
                    >
                      <Stack
                        direction={{
                          xs: "row-reverse",
                          sm: "row",
                        }}
                        sx={{
                          p: 2,
                          gap: 4,
                          flexShrink: 0,
                          alignSelf: { xs: "flex-end", sm: "center" },
                        }}
                      >
                        <Button
                          size="small"
                          onClick={() => handleTokenCreation()}
                          variant="contained"
                          disabled={createdToken !== ""}
                        >
                          Aceitar e Criar Link
                        </Button>
                        <Button
                          size="small"
                          disabled={createdToken !== ""}
                          onClick={() => {
                            handleAcountRejection();
                          }}
                        >
                          Rejeitar
                        </Button>
                      </Stack>
                    </CardActions>
                    {createdToken === "" ? null : (
                      <CardContent>
                        <Grid container>
                          <FormLabel sx={{ mb: 2 }}>
                            Copie este link e envie para o email fornecido pelo
                            pedinte desta conta. Apenas a pessoa com acesso a
                            este link será capaz de criar uma conta.
                          </FormLabel>
                          <Grid size={10} sx={{ p: 2, pb: 0 }}>
                            <TextField
                              color="warning"
                              variant={"outlined"}
                              label="Link de Criação de Conta"
                              maxRows={8}
                              fullWidth
                              value={`${baseURL}/signup/${createdToken}/`}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                  disableUnderline: true,
                                  style: { fontSize: 18, marginRight: 10 },
                                },
                              }}
                            />
                            <FormHelperText sx={{ p: 1, pt: 0 }}>
                              Atenção: Este token é de uso único e irá ser
                              desativado quando a conta for criada ou passados 3
                              dias da sua criação.
                            </FormHelperText>
                          </Grid>
                          <Tooltip title="Copiar para áera de transferência">
                            <span>
                              <Button
                                onClick={() =>
                                  copyToClipboard(
                                    `${baseURL}/signup/${createdToken}/`,
                                  )
                                }
                              >
                                <ContentCopy></ContentCopy>
                              </Button>
                            </span>
                          </Tooltip>
                        </Grid>
                      </CardContent>
                    )}
                  </Card>
                )}
              </Grid>
            </Grid>
          </FormCard> */}

          <FormCard
            title={t("adminSettings.passwordRequests.title")}
            subheader={t("adminSettings.passwordRequests.description")}
          >
            <Grid container size={12} spacing={2} p={{ xs: 1, sm: 2 }}>
              <Grid size={12}>
                <TextField
                  color="warning"
                  variant="outlined"
                  label={t("adminSettings.passwordRequests.inspectAccount")}
                  select
                  fullWidth
                  disabled={
                    isPasswordRequestsLoading ||
                    !requestingPasswordsData?.length
                  }
                  value={selectedPasswordRequestId}
                  onChange={handlePasswordRequestAcountChange}
                >
                  {requestingPasswordsData?.length ? (
                    [
                      <MenuItem
                        key="placeholder"
                        sx={{ color: "text.secondary" }}
                        value=""
                      >
                        {t("adminSettings.passwordRequests.selectAccount")}
                      </MenuItem>,
                      ...requestingPasswordsData.map((item: any) => (
                        <MenuItem key={item.id} value={item.id}>
                          <Grid
                            container
                            justifyContent="space-between"
                            alignItems="center"
                            gap={1}
                            sx={{ width: "100%" }}
                          >
                            <Typography fontWeight={600}>
                              {item.club_user.username}
                            </Typography>
                          </Grid>
                        </MenuItem>
                      )),
                    ]
                  ) : (
                    <MenuItem disabled value="">
                      {isPasswordRequestsLoading
                        ? t("adminSettings.passwordRequests.loading")
                        : t("adminSettings.passwordRequests.noRequests")}
                    </MenuItem>
                  )}
                </TextField>
                {!isPasswordRequestsLoading &&
                  !requestingPasswordsData?.length && (
                    <FormHelperText>
                      {t("adminSettings.passwordRequests.noPending")}
                    </FormHelperText>
                  )}
              </Grid>

              {passwordRequestedDetails && (
                <Grid size={12} container spacing={2}>
                  <Grid size={12}>
                    <Card
                      variant="outlined"
                      sx={{
                        borderRadius: 2,
                        borderColor: "divider",
                        bgcolor: "background.default",
                      }}
                    >
                      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                        <Grid container spacing={2} alignItems="center">
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              mb={0.5}
                            >
                              {t("adminSettings.passwordRequests.account")}
                            </Typography>
                            <Typography variant="body1" fontWeight={700}>
                              {passwordRequestedDetails.username}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 12, sm: 5 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              mb={0.5}
                            >
                              {t(
                                "adminSettings.passwordRequests.recoveryEmail",
                              )}
                            </Typography>
                            <Typography
                              variant="body2"
                              color={
                                passwordRequestedDetails.email
                                  ? "text.primary"
                                  : "text.disabled"
                              }
                              sx={{ overflowWrap: "anywhere" }}
                            >
                              {passwordRequestedDetails.email ||
                                t("adminSettings.passwordRequests.notProvided")}
                            </Typography>
                          </Grid>
                          <Grid
                            size={{ xs: 12, sm: 3 }}
                            container
                            justifyContent={{
                              xs: "flex-start",
                              sm: "flex-end",
                            }}
                          >
                            <Button
                              fullWidth
                              onClick={handlePasswordURLCreation}
                              variant="contained"
                              color="warning"
                              disabled={
                                createdPasswordURL !== "" ||
                                generatePasswordResetURL.isPending
                              }
                            >
                              {generatePasswordResetURL.isPending
                                ? t(
                                    "adminSettings.passwordRequests.creatingLink",
                                  )
                                : t(
                                    "adminSettings.passwordRequests.createLink",
                                  )}
                            </Button>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                  {createdPasswordURL !== "" && (
                    <Grid size={12}>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: { xs: 2, sm: 2.5 },
                          borderRadius: 2,
                          borderColor: "divider",
                        }}
                      >
                        <Typography variant="subtitle1" fontWeight={700} mb={1}>
                          {t("adminSettings.passwordRequests.linkCreated")}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          mb={2}
                        >
                          {t("adminSettings.passwordRequests.linkDescription")}
                        </Typography>
                        <Grid container spacing={1} alignItems="flex-start">
                          <Grid size={{ xs: 12, md: 10 }}>
                            <TextField
                              color="warning"
                              variant="outlined"
                              label={t(
                                "adminSettings.passwordRequests.linkLabel",
                              )}
                              fullWidth
                              value={createdPasswordURL}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                  style: { fontSize: 15 },
                                },
                              }}
                            />
                          </Grid>
                          <Grid
                            size={{ xs: 12, md: 2 }}
                            container
                            alignItems="center"
                          >
                            <Tooltip
                              title={t("adminSettings.passwordRequests.copy")}
                            >
                              <span>
                                <Button
                                  fullWidth
                                  variant="outlined"
                                  startIcon={<ContentCopy />}
                                  onClick={() => {
                                    copyToClipboard(createdPasswordURL);
                                    enqueueSnackbar(
                                      t(
                                        "adminSettings.passwordRequests.copied",
                                      ),
                                      {
                                        variant: "success",
                                        anchorOrigin: {
                                          vertical: "top",
                                          horizontal: "center",
                                        },
                                        autoHideDuration: 3000,
                                        preventDuplicate: true,
                                      },
                                    );
                                  }}
                                >
                                  {t(
                                    "adminSettings.passwordRequests.copyButton",
                                  )}
                                </Button>
                              </span>
                            </Tooltip>
                          </Grid>
                        </Grid>
                        <FormHelperText sx={{ mt: 1 }}>
                          {t("adminSettings.passwordRequests.tokenExpiration")}
                        </FormHelperText>
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              )}
            </Grid>
          </FormCard>
        </Grid>
      ) : section === "payments_settings" ? (
        <Grid m={5}>
          {t("paymentManager.settings.annualSchedule")} <p></p>
          {t("paymentManager.settings.defaultAmount")} <p></p>
          {t("paymentManager.settings.notifyClubs")}
        </Grid>
      ) : isMemberValidationRequestsLoading ? null : (
        <Grid container spacing={2} size={12} mx={{ xs: 1, sm: 2, md: 4 }}>
          <FormCard title={t("adminSettings.requests.memberVerificationTitle")}>
            <Grid
              container
              size={12}
              justifyContent={"center"}
              alignItems={"center"}
              mx={{ xs: 1, sm: 2, md: 4 }}
              my={2}
            >
              {requestsVerifyRows?.length === 0 ? (
                <Typography color="textDisabled" py={2}>
                  {t("adminSettings.requests.noMemberVerifications")}
                </Typography>
              ) : (
                <AllUseTable
                  count={requestsVerifyRows?.length ?? 0}
                  data={requestsVerifyRows}
                  actions={false}
                  selection={false}
                  type="Atletas"
                  userRole="main_admin"
                  columnsHeaders={getColumnMapping("ola")}
                  overideInternalPage
                ></AllUseTable>
              )}
            </Grid>
          </FormCard>
          <FormCard title={t("adminSettings.requests.examProposalTitle")}>
            <Grid
              container
              size={12}
              justifyContent={"center"}
              alignItems={"center"}
              mx={{ xs: 1, sm: 2, md: 4 }}
              my={2}
            >
              {requestsExamsRows?.length === 0 ? (
                <Typography color="textDisabled" py={2}>
                  {t("adminSettings.requests.noExamProposals")}
                </Typography>
              ) : (
                <AllUseTable
                  count={requestsExamsRows?.length ?? 0}
                  data={requestsExamsRows}
                  actions={false}
                  selection={false}
                  type="Atletas"
                  userRole="main_admin"
                  columnsHeaders={getColumnMapping("exams")}
                  overideInternalPage
                ></AllUseTable>
              )}
            </Grid>
          </FormCard>
        </Grid>
      )}

      <ActionValidationModal
        handleClose={handleActionValidationModalClose}
        isOpen={isActionValidationModalOpen}
        id={currentValidationId}
        type={currentValidationType}
        request_type={currentRequestType}
        personData={
          memberValidationRequestData?.results.find(
            (item: any) => item.id === currentValidationId,
          )?.person
        }
      ></ActionValidationModal>
      <InfoBaseModal
        isModalOpen={accountToRemove !== null}
        handleModalClose={() => setAccountToRemove(null)}
        title={t("adminSettings.accounts.removeTitle")}
        size="xs"
        subheader={t("adminSettings.accounts.removeWarning")}
        chipName={t("common.confirm")}
        confirmColor="error"
        disableConfirm={removeChildAccount.isPending}
        onSubmit={handleChildAccountRemoval}
      >
        <Typography variant="body2">
          <Trans
            i18nKey="adminSettings.accounts.removeConfirmation"
            values={{ username: accountToRemove?.username }}
            components={{ account: <strong /> }}
          />
        </Typography>
      </InfoBaseModal>
      <Popover
        open={open}
        onClose={handleClose}
        anchorReference="anchorPosition"
        anchorPosition={
          anchorPosition
            ? { top: anchorPosition.top, left: anchorPosition.left }
            : undefined
        }
      >
        <Typography sx={{ p: 2 }}>{activeRequestMessage}</Typography>
      </Popover>
    </Grid>
  );
}
