import { Add, Check, Close, Edit } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Grid,
  // IconButton,
  // MenuItem,
  // TextField,
  // Tooltip,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { monthlyPaymentsHooks } from "../../hooks";
import { useParams } from "react-router-dom";
import { formatDateTime } from "../../utils/utils";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
import EditMemberActivePaymentModal from "../../components/Modals/EditMemberActivePaymentModal";
import BooleanStatusChip from "../../components/BooleanStatusChip";
import QuotesOrdering from "../../components/filter_drawers/QuotesOrdering";
import PatchMemberSubscriptionModal from "../../components/Modals/PatchMemberSubscriptionModal";
import EditMemberPaymentPlanModal from "../../components/Modals/EditMemberPaymentPlanModal";
import { useForm } from "react-hook-form";
import AddMemberPaymentModal from "../../components/Modals/AddMemberPaymentModal";
import { useTranslation } from "react-i18next";

const QuotesSettingsSection = (props: { quotesConfig: any }) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en")
    ? "en-US"
    : "pt-PT";
  const { id: personId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [enabled, setEnabled] = useState<boolean>(false);
  const [isEditPlanModalOpen, setIsEditPlanModalOpen] =
    useState<boolean>(false);
  const [currentPaymentObj, setCurrentPaymentObj] = useState<any>(null);

  const now = new Date();

  // Extract date components
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  const handleModalOpen = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleAddModalOpen = () => {
    setIsAddModalOpen(true);
  };

  const handleAddModalClose = () => {
    setIsAddModalOpen(false);
  };

  const handleEditPlanModalOpen = () => {
    setEnabled(true);
    setIsEditPlanModalOpen(true);
  };

  const handleEditPlanModalClose = () => {
    setEnabled(false);
    setIsEditPlanModalOpen(false);
  };

  const preDefined =
    props.quotesConfig === undefined
      ? null
      : props.quotesConfig.is_custom_active
        ? props.quotesConfig.custom_amount
        : props.quotesConfig.base_plan_amount;

  const getColumnMaping = () => {
    const columnMapping = [
      { key: "date", label: t("members.payments.month") },
      { key: "amount", label: t("members.payments.amount") },
      { key: "paid", label: t("members.payments.status") },
      { key: "paid_at", label: t("members.payments.paymentDate") },
      { key: "insideLimit", label: t("members.payments.withinLimit") },
    ];
    return columnMapping;
  };

  const columnMaping = getColumnMaping();

  const {
    control: orderControl,
    watch: orderWatch,
    reset: orderReset,
    formState: { errors: orderErrors },
    formState: { dirtyFields: orderDirtyFields },
  } = useForm({
    defaultValues: {
      year: "",
      month: "",
      paid: "",
      paid_at: "",
    },
  });

  const orderChangedCount = Object.keys(orderDirtyFields).length;
  const [orderFields, setOrderFields] = useState([
    {
      key: "year",
      label: "members.payments.year",
      options: ["year", "-year"],
    },
    {
      key: "month",
      label: "members.payments.month",
      options: ["month", "-month"],
    },
    {
      key: "paid",
      label: "members.payments.status",
      options: ["paid", "-paid"],
    },
    {
      key: "paid_at",
      label: "members.payments.paymentDate",
      options: ["paid_at", "-paid_at"],
    },
  ]);

  const ordering = orderFields
    .map((f: any) => orderWatch(f.key))
    .filter(Boolean)
    .join(",");

  const { data, isLoading, error } =
    monthlyPaymentsHooks.useFetchMonthlyMemberSubscriptionsData(
      ordering,
      personId,
    );

  // Memoize `rows` to compute only when `members` changes
  const subscriptionRows = useMemo(() => {
    return data?.map((subscription: any) => ({
      id: subscription.id,
      date: t("members.payments.period", {
        month: new Intl.DateTimeFormat(dateLocale, {
          month: "long",
        }).format(new Date(subscription.year, subscription.month - 1, 1)),
        year: subscription.year,
      }),
      amount: `${subscription.amount}€`,
      paid: subscription.paid ? (
        <Chip
          color="success"
          label={t("members.payments.paid")}
          size="small"
          icon={<Check />}
          sx={{
            bgcolor: "#d9ffe7",
            color: "#004d1f",
            "&:hover": {
              color: "white",
            },
          }}
          clickable
          onClick={() => {
            setCurrentPaymentObj({
              id: subscription.id,
              year: subscription.year,
              month: new Date(
                2024,
                Number(subscription.month) - 1,
              ).toLocaleString(dateLocale, { month: "long" }),
              paid: subscription.paid,
            });
            handleModalOpen();
          }}
        ></Chip>
      ) : (
        <Chip
          color="error"
          label={t("members.payments.unpaid")}
          size="small"
          icon={<Close />}
          clickable
          sx={{
            bgcolor: "#ff8fa3",
            color: "#800f2f",
            "&:hover": {
              color: "white",
            },
          }}
          onClick={() => {
            setCurrentPaymentObj({
              id: subscription.id,
              year: subscription.year,
              month: new Date(
                2024,
                Number(subscription.month) - 1,
              ).toLocaleString(dateLocale, { month: "long" }),
              paid: subscription.paid,
            });
            handleModalOpen();
          }}
        ></Chip>
      ),
      paid_at:
        subscription.paid_at === null ? (
          <span style={{ color: "lightgray" }}>
            {t("members.payments.notAvailable")}
          </span>
        ) : (
          formatDateTime(subscription.paid_at, "both", dateLocale)
        ),
      insideLimit: <BooleanStatusChip enabled={subscription.inside_limit} />,
    }));
  }, [data, dateLocale, t]);

  const removePayment =
    monthlyPaymentsHooks.useDeleteMonthlyMemberSubscription();
  const [editedPaymentId, setEditedPaymentId] = useState<string>("");
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [paymentToRemove, setPaymentToRemove] = useState<number | null>(null);

  const actions = useTableActions<{ id: number }>();
  const paymentActions = [
    actions.edit((payment) => {
      setEditedPaymentId(String(payment.id));
      setIsPaymentModalOpen(true);
    }),
    actions.remove((payment) => setPaymentToRemove(Number(payment.id))),
  ];

  return (
    <>
      <Grid container alignItems={"center"} size={12}>
        <Grid size={11} ml={1} my={3}>
          <Typography
            sx={{ color: "#e81c24", fontWeight: "bold" }}
            variant="h4"
          >
            {t("members.payments.title")}
          </Typography>
        </Grid>
      </Grid>
      {isLoading ? (
        <Grid my={3} container justifyContent="center" size={12}>
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        </Grid>
      ) : data?.length === 0 ? null : (
        <Grid container justifyContent={"flex-end"} p={2} spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              elevation={4}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <CardHeader
                sx={{
                  pb: 1,
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
                title={t("members.payments.predefinedAmount")}
              ></CardHeader>
              <CardContent sx={{ px: 3 }}>
                <Grid container flexDirection={"column"}>
                  {isLoading ? (
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                      <CircularProgress />
                    </Box>
                  ) : (
                    <Grid
                      container
                      alignItems={"center"}
                      justifyContent={"space-between"}
                      spacing={3}
                    >
                      <Typography
                        color={
                          props.quotesConfig === undefined
                            ? "textDisabled"
                            : "info"
                        }
                        variant="h3"
                      >
                        {preDefined}€
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        color="warning"
                        onClick={handleEditPlanModalOpen}
                        startIcon={<Edit />}
                      >
                        {t("members.profile.edit")}
                      </Button>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              elevation={4}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <CardHeader
                sx={{
                  pb: 1,
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
                title={t("members.payments.currentPayment")}
              ></CardHeader>
              <CardContent
                sx={{
                  pl: 3,
                  maxHeight: "100%",
                }}
              >
                {isLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Grid container justifyContent={"flex-start"}>
                    <Typography color="info" variant="h3">
                      {t("members.payments.period", {
                        month: new Intl.DateTimeFormat(dateLocale, {
                          month: "long",
                        }).format(new Date(year, Number(month) - 1, 1)),
                        year,
                      })}
                    </Typography>
                  </Grid>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              elevation={4}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <CardHeader
                sx={{
                  pb: 1,
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
                title={t("members.payments.irregular")}
              ></CardHeader>
              <CardContent
                sx={{
                  display: "flex",
                  justifyContent: "flex-start",
                  pl: 3,
                }}
              >
                {isLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Typography
                    color={
                      data?.filter(
                        (item: any) =>
                          item.inside_limit === false && item.paid === false,
                      ).length === 0
                        ? "textDisabled"
                        : "error"
                    }
                    variant="h3"
                  >
                    {data?.length === 0
                      ? 0
                      : data?.filter(
                          (item: any) =>
                            item.inside_limit === false && item.paid === false,
                        ).length}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              elevation={4}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <CardHeader
                sx={{
                  pb: 1,
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
                title={t("members.payments.regular")}
              ></CardHeader>
              <CardContent
                sx={{
                  display: "flex",
                  justifyContent: "flex-start",
                  pl: 3,
                }}
              >
                {isLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Typography
                    color={data?.length === 0 ? "textDisabled" : "info"}
                    variant="h3"
                  >
                    {data?.length === 0
                      ? 0
                      : data?.filter(
                          (item: any) =>
                            item.inside_limit === true && item.paid === false,
                        ).length}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
      <Grid mt={7} mx={2}>
        {error ? null : (
          <Grid
            size={12}
            container
            mb={2}
            spacing={2}
            justifyContent={"space-between"}
            alignItems={"center"}
          >
            <Grid>
              <Button
                variant="contained"
                color="success"
                size="small"
                onClick={handleAddModalOpen}
                startIcon={<Add />}
              >
                {t("members.payments.add")}
              </Button>
            </Grid>
            {subscriptionRows?.length === 0 ? null : (
              <QuotesOrdering
                isLoading={isLoading}
                control={orderControl}
                reset={orderReset}
                errors={orderErrors}
                changedCount={orderChangedCount}
                orderFields={orderFields}
                setOrderFields={setOrderFields}
              ></QuotesOrdering>
            )}
          </Grid>
        )}

        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : subscriptionRows === undefined ? null : (
          <DataTable
            rows={subscriptionRows}
            columns={columnMaping}
            actions={paymentActions}
            showAllRows
          />
        )}
      </Grid>
      <EditMemberActivePaymentModal
        isOpen={isPaymentModalOpen}
        handleClose={() => setIsPaymentModalOpen(false)}
        paymentId={editedPaymentId}
      ></EditMemberActivePaymentModal>
      <ConfirmDeleteModal
        isOpen={paymentToRemove !== null}
        title={t("deleteModal.titles.payments")}
        message={t("deleteModal.confirmations.payment")}
        onConfirm={() => {
          if (paymentToRemove !== null) removePayment.mutate(paymentToRemove);
        }}
        onClose={() => setPaymentToRemove(null)}
      ></ConfirmDeleteModal>
      {enabled ? (
        <EditMemberPaymentPlanModal
          isOpen={isEditPlanModalOpen}
          handleClose={handleEditPlanModalClose}
          currentQuotesConfig={props.quotesConfig}
        ></EditMemberPaymentPlanModal>
      ) : null}
      {currentPaymentObj === null ? null : (
        <PatchMemberSubscriptionModal
          handleClose={handleModalClose}
          isOpen={isModalOpen}
          paymentObj={currentPaymentObj}
        ></PatchMemberSubscriptionModal>
      )}
      {personId === undefined ? null : (
        <AddMemberPaymentModal
          isOpen={isAddModalOpen}
          handleClose={handleAddModalClose}
          personId={personId}
          currentQuotesConfig={props.quotesConfig}
        ></AddMemberPaymentModal>
      )}
    </>
  );
};

export default QuotesSettingsSection;
