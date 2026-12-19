import {
  ArrowForward,
  CheckCircleOutline,
  ErrorOutline,
  InfoOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { monthlyPaymentsHooks } from "../../hooks";
import InfoBaseModal from "../base-modals/InfoBaseModal";

type Payment = Readonly<{
  id: string | number;
  month: string;
  year: number | string;
  paid: boolean;
}>;

export default function PatchMemberSubscriptionModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: () => void;
    paymentObj: Payment;
  }>,
) {
  const patchMemberSubscription =
    monthlyPaymentsHooks.usePatchMonthlyMemberSubscriptionData();
  const nextState = !props.paymentObj.paid;

  const handleSubmit = () => {
    patchMemberSubscription.mutate(
      {
        monthlySubscriptionId: String(props.paymentObj.id),
        data: { paid: nextState },
      },
      { onSuccess: props.handleClose },
    );
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={props.handleClose}
      title="Alteração de estado"
      subheader="Confirme a atualização do pagamento mensal deste membro."
      onSubmit={handleSubmit}
      size="sm"
      disableConfirm={patchMemberSubscription.isPending}
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ lineHeight: 1.5 }}
          >
            Período do pagamento
          </Typography>
          <Typography variant="h6" fontWeight={700}>
            {props.paymentObj.month} de {props.paymentObj.year}
          </Typography>
        </Box>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems="stretch"
          spacing={1.5}
        >
          <StatusPanel paid={props.paymentObj.paid} label="Estado atual" />
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              color: "text.secondary",
              transform: { xs: "rotate(90deg)", sm: "none" },
            }}
          >
            <ArrowForward />
          </Box>
          <StatusPanel paid={nextState} label="Novo estado" />
        </Stack>
        <Alert severity="info" icon={<InfoOutlined />}>
          Poderá alterar o estado novamente mais tarde.
        </Alert>
      </Stack>
    </InfoBaseModal>
  );
}

function StatusPanel({
  paid,
  label,
}: Readonly<{ paid: boolean; label: string }>) {
  const StatusIcon = paid ? CheckCircleOutline : ErrorOutline;
  const statusLabel = paid ? "Pago" : "Em falta";

  return (
    <Box
      sx={(theme) => {
        const statusColor = paid ? theme.palette.success : theme.palette.error;

        return {
          flex: 1,
          minWidth: 0,
          p: 2,
          border: "1px solid",
          borderColor: alpha(statusColor.main, 0.35),
          borderRadius: 2,
          bgcolor: alpha(
            statusColor.main,
            theme.palette.mode === "dark" ? 0.16 : 0.07,
          ),
        };
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mb: 1 }}
      >
        {label}
      </Typography>
      <Chip
        size="small"
        icon={<StatusIcon />}
        label={statusLabel}
        color={paid ? "success" : "error"}
        variant="outlined"
      />
    </Box>
  );
}
