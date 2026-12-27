import {
  ListItem,
  Grid,
  CircularProgress,
  Box,
  ListItemText,
  Chip,
  Button,
  ListItemIcon,
  ListItemButton,
  Typography,
  TextField,
  FormHelperText,
} from "@mui/material";
import { clubsHooks, monthlyPaymentsHooks } from "../../hooks";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
import EditPaymentPlanModal from "../../components/Modals/EditPaymentPlanModal";
import BooleanStatusChip from "../../components/BooleanStatusChip";
import FormCard from "../../dashboard/FormCard";
import {
  Add,
  Error,
  Info,
  Warning,
  KeyboardDoubleArrowUp,
  Save,
} from "@mui/icons-material";
import FormAccordion from "../../dashboard/FormAccordion";
import CreateMemberPaymentPlanModal from "../../components/Modals/CreateMemberPaymentPlanModal";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

export default function MemberPaymemtManagerPage(
  props: Readonly<{ userRole: string }>,
) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en")
    ? "en-US"
    : "pt-PT";
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isShowable, setIsShowable] = useState<boolean>(true);
  const [isCreatePlanModalOpen, setIsCreatePlanModalOpen] =
    useState<boolean>(false);
  const [isSelected, setIsSelected] = useState<string[]>([
    "error",
    "warning",
    "info",
  ]);

  const handleCreatePlanModalOpen = () => {
    setIsCreatePlanModalOpen(true);
  };

  const handleCreatePlanModalClose = () => {
    setIsCreatePlanModalOpen(false);
  };

  const handleIsExpandedOpen = () => {
    setIsExpanded((prev) => !prev);
    if (isExpanded) {
      setTimeout(() => {
        setIsSelected(["error", "warning", "info"]);
      }, 100);
    }
  };

  const handleSelected = (value: string) => {
    setIsSelected((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  };

  const { data, isLoading, error } =
    monthlyPaymentsHooks.useFetchMonthlyMemberSubscriptionsData("");

  const {
    data: plansData,
    isLoading: isPlansLoading,
    error: plansError,
  } = monthlyPaymentsHooks.useFetchMonthlyPaymentPlansData();

  const { data: currentSettingData } = clubsHooks.useFetchClubSettingsData();

  const patchBillingDay = clubsHooks.usePatchClubSettingsData();

  // Memoize `rows` to compute only when `members` changes
  const subscriptionRows = useMemo(() => {
    return plansData?.map((plan) => ({
      id: plan.id,
      amount: `${plan.amount}€`,
      is_default: <BooleanStatusChip enabled={plan.is_default!} />,
      name: plan.name,
    }));
  }, [plansData, t]);

  const getColumnMaping = () => {
    const columnMapping = [
      { key: "name", label: t("members.payments.planName") },
      { key: "amount", label: t("members.payments.amount") },
      { key: "is_default", label: t("paymentManager.member.isDefault") },
    ];
    return columnMapping;
  };

  const columnMaping = getColumnMaping();

  const removePlan = monthlyPaymentsHooks.useDeleteMonthlyPaymentPlanData();
  const [editedPlanId, setEditedPlanId] = useState<string>("");
  const [isEditPlanModalOpen, setIsEditPlanModalOpen] =
    useState<boolean>(false);
  const [planToRemove, setPlanToRemove] = useState<number | null>(null);

  const actions = useTableActions<{ id: number }>();
  const planActions = ["main_admin", "subed_club"].includes(props.userRole)
    ? [
        actions.edit((plan) => {
          setEditedPlanId(String(plan.id));
          setIsEditPlanModalOpen(true);
        }),
        actions.remove((plan) => setPlanToRemove(Number(plan.id))),
      ]
    : [];

  const immediateAction = data?.filter(
    (item: any) => item.paid === false && item.inside_limit === false,
  ).length;

  const warnings = data?.filter(
    (item: any) => item.paid === false && item.inside_limit === true,
  ).length;

  const infos = 0;

  const count =
    (isSelected.includes("error") ? (immediateAction ?? 0) : 0) +
    (isSelected.includes("warning") ? (warnings ?? 0) : 0) +
    (isSelected.includes("info") ? infos : 0);

  useEffect(() => {
    setIsShowable(count > 0);
  }, [count]);

  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      billing_day:
        currentSettingData === undefined
          ? ""
          : currentSettingData[0]?.billing_day,
    },
  });

  useEffect(() => {
    if (currentSettingData !== undefined) {
      setValue("billing_day", currentSettingData[0]?.billing_day);
    }
  }, [currentSettingData]);

  return (
    <Grid container spacing={2} m={{ xs: 1, sm: 2, md: 4 }}>
      <FormAccordion
        expanded={isExpanded}
        onChange={handleIsExpandedOpen}
        title={t("paymentManager.member.validationTitle")}
        summary={
          <Grid container justifyContent={"flex-end"} spacing={2}>
            <Chip
              sx={{
                p: 1,
                boxShadow: isExpanded ? 6 : "none",
                cursor: isExpanded ? "pointer" : "default",
                transition: "0.3s",
                "&:hover": {
                  transform: isExpanded ? "translateY(-3px)" : "none",
                },
              }}
              icon={<Error></Error>}
              color="error"
              clickable={isExpanded}
              variant={isSelected.includes("error") ? "filled" : "outlined"}
              onClick={(e) => {
                if (isExpanded) {
                  e.stopPropagation();
                  handleSelected("error");
                }
              }}
              label={t("paymentManager.member.errors", {
                count: immediateAction ?? 0,
              })}
            ></Chip>
            <Chip
              sx={{
                p: 1,
                boxShadow: isExpanded ? 6 : "none",
                cursor: isExpanded ? "pointer" : "default",
                transition: "0.3s",
                "&:hover": {
                  transform: isExpanded ? "translateY(-3px)" : "none",
                },
              }}
              icon={<Warning></Warning>}
              color="warning"
              clickable={isExpanded}
              variant={isSelected.includes("warning") ? "filled" : "outlined"}
              onClick={(e) => {
                if (isExpanded) {
                  e.stopPropagation();
                  handleSelected("warning");
                }
              }}
              label={t("paymentManager.member.warnings", {
                count: warnings ?? 0,
              })}
            ></Chip>
            <Chip
              sx={{
                p: 1,
                boxShadow: isExpanded ? 6 : "none",
                cursor: isExpanded ? "pointer" : "default",
                transition: "0.3s",
                "&:hover": {
                  transform: isExpanded ? "translateY(-3px)" : "none",
                },
              }}
              icon={<Info></Info>}
              color="info"
              clickable={isExpanded}
              variant={isSelected.includes("info") ? "filled" : "outlined"}
              onClick={(e) => {
                if (isExpanded) {
                  e.stopPropagation();
                  handleSelected("info");
                }
              }}
              label={t("paymentManager.member.information", {
                count: infos,
              })}
            ></Chip>
          </Grid>
        }
      >
        {isLoading ? (
          <Grid container justifyContent={"center"}>
            <CircularProgress />
          </Grid>
        ) : error ? (
          <Grid sx={{ mt: 3 }} container justifyContent="center" size={12}>
            <ListItem>
              <ListItemText
                primary={t("paymentManager.member.loadError")}
              ></ListItemText>
            </ListItem>
          </Grid>
        ) : isSelected.length === 0 ? (
          <Typography sx={{ color: "gray", my: 2 }}>
            {t("paymentManager.member.selectValidation")}{" "}
            {<KeyboardDoubleArrowUp />}
          </Typography>
        ) : isShowable ? (
          isSelected.length > 0 &&
          isShowable && (
            <Grid borderRadius={5} bgcolor={"#bad7ff63"} p={2} width={"100%"}>
              {isSelected.includes("error") &&
                data
                  ?.filter(
                    (item: any) =>
                      item.paid === false && item.inside_limit === false,
                  )
                  .map((payments: any, index: any) => (
                    <ListItem sx={{ m: 0, p: 0, px: 2, pt: 1 }} key={index}>
                      <ListItemButton
                        onClick={() =>
                          navigate(
                            `/members/${payments.person.id}/?section=payments_management`,
                          )
                        }
                      >
                        <ListItemIcon>
                          <Error color="error" />
                        </ListItemIcon>
                        <ListItemText
                          primary={payments.person.full_name}
                          secondary={t("paymentManager.member.monthlyExpired", {
                            month: new Date(
                              2024,
                              Number(payments.month) - 1,
                            ).toLocaleString(dateLocale, { month: "long" }),
                          })}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
              {isSelected.includes("warning") &&
                data
                  ?.filter(
                    (item: any) =>
                      item.paid === false && item.inside_limit === true,
                  )
                  .map((payments: any, index: any) => (
                    <ListItem sx={{ m: 0, pb: 0 }} key={index}>
                      <ListItemButton
                        onClick={() =>
                          navigate(
                            `/members/${payments.person.id}/?section=payments_management`,
                          )
                        }
                      >
                        <ListItemIcon>
                          <Warning color="warning" />
                        </ListItemIcon>
                        <ListItemText primary={payments.person.full_name} />
                      </ListItemButton>
                    </ListItem>
                  ))}
            </Grid>
          )
        ) : (
          <Typography color="textDisabled" my={2}>
            {t("paymentManager.member.noValidationResults")}
          </Typography>
        )}
      </FormAccordion>
      <FormCard title={t("paymentManager.member.managementTitle")}>
        <Grid
          container
          p={2}
          mb={2}
          size={12}
          alignItems={"center"}
          spacing={4}
        >
          <Grid size={6}>
            <Controller
              name="billing_day"
              control={control}
              render={({ field }: any) => (
                <TextField
                  color="warning"
                  variant={"outlined"}
                  label={t("paymentManager.member.billingDay")}
                  type="number"
                  slotProps={{
                    htmlInput: { inputMode: "numeric", pattern: "[0-9]*" },
                  }}
                  fullWidth
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                  }}
                  error={!!errors.billing_day}
                  helperText={errors.billing_day?.message}
                ></TextField>
              )}
            />
          </Grid>
          <Grid size={6}>
            <FormHelperText sx={{ color: "text.secondary", fontSize: 13 }}>
              {t("paymentManager.member.billingDayHelp")}
            </FormHelperText>
          </Grid>
        </Grid>
        <Grid container size={12} justifyContent={"flex-end"} pb={1}>
          <Button
            variant="contained"
            endIcon={<Save></Save>}
            disabled={watch("billing_day") === ""}
            onClick={() => {
              if (currentSettingData !== undefined) {
                patchBillingDay.mutate({
                  settingId: currentSettingData[0].id,
                  data: { billing_day: watch("billing_day") },
                });
              }
            }}
          >
            {t("paymentManager.member.save")}
          </Button>
        </Grid>
      </FormCard>
      <FormCard title={t("paymentManager.member.plansTitle")}>
        <Grid size={12}>
          {isPlansLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <CircularProgress />
            </Box>
          ) : plansError ? (
            <Grid mt={3} container justifyContent="center" size={12}>
              <ListItem>
                <ListItemText
                  primary={t("paymentManager.member.planLoadError")}
                ></ListItemText>
              </ListItem>
            </Grid>
          ) : plansData === undefined ||
            subscriptionRows === undefined ? null : (
            <DataTable
              rows={subscriptionRows as any}
              columns={columnMaping}
              actions={planActions}
              showAllRows
            />
          )}
          <Grid pb={1} mt={3} container justifyContent={"flex-end"}>
            <Button
              variant="contained"
              color={"success"}
              type={"submit"}
              startIcon={<Add></Add>}
              onClick={handleCreatePlanModalOpen}
            >
              {t("paymentManager.member.addPlan")}
            </Button>
          </Grid>
        </Grid>
      </FormCard>
      <CreateMemberPaymentPlanModal
        handleClose={handleCreatePlanModalClose}
        isOpen={isCreatePlanModalOpen}
      ></CreateMemberPaymentPlanModal>
      <EditPaymentPlanModal
        isModalOpen={isEditPlanModalOpen}
        handleModalClose={() => setIsEditPlanModalOpen(false)}
        id={editedPlanId}
      ></EditPaymentPlanModal>
      <ConfirmDeleteModal
        isOpen={planToRemove !== null}
        title={t("deleteModal.titles.paymentPlans")}
        message={t("deleteModal.confirmations.paymentPlan")}
        onConfirm={() => {
          if (planToRemove !== null) removePlan.mutate(planToRemove);
        }}
        onClose={() => setPlanToRemove(null)}
      ></ConfirmDeleteModal>
    </Grid>
  );
}
