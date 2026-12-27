import { Alert, Chip, Grid, Stack, Typography } from "@mui/material";
import { membershipsHooks } from "../../hooks";
import { useSnackbar } from "notistack";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

export default function DuplicateMemberModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    memberData?: any;
  }>,
) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const createMembership = membershipsHooks.useCreateMemberShip();
  const isCoach = props.memberData?.member_types?.some(
    (memberType: any) => memberType.member_type === "coach",
  );
  const targetMemberType = isCoach ? "student" : "coach";
  const targetMemberLabel = isCoach
    ? t("members.requests.targetStudent")
    : t("members.requests.targetCoach");

  const handleSubmit = () => {
    const formData: { member_type: any; person: string } = {
      member_type: targetMemberType,
      person: props.memberData?.id,
    };
    createMembership.mutate(formData, {
      onSuccess: () => {
        props.handleModalClose();
      },
      onError: (data: any) => {
        const errorData = data.response?.data || {};
        if (errorData.non_field_errors?.[0]) {
          enqueueSnackbar(t("members.requests.duplicateCreated"), {
            variant: "error",
            anchorOrigin: {
              vertical: "top",
              horizontal: "center",
            },
            autoHideDuration: 5000,
            preventDuplicate: true,
          });
        }
      },
    });
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isModalOpen}
      handleModalClose={() => {
        props.handleModalClose();
      }}
      title={t("members.requests.duplicateTitle", {
        name: props.memberData?.full_name,
      })}
      onSubmit={handleSubmit}
      size="sm"
      disableConfirm={createMembership.isPending}
    >
      <Stack spacing={2} px={1} py={0.5}>
        <Typography color="text.secondary">
          {t("members.requests.duplicateDescription")}
        </Typography>
        <Grid
          container
          alignItems="center"
          justifyContent="space-between"
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            bgcolor: "action.hover",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {t("members.requests.newMemberType")}
          </Typography>
          <Chip
            label={targetMemberLabel}
            color={targetMemberType === "student" ? "primary" : "secondary"}
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        </Grid>
        <Alert severity="warning">
          {t("members.requests.duplicateConfirmation", {
            type: targetMemberLabel,
          })}
        </Alert>
      </Stack>
    </InfoBaseModal>
  );
}
