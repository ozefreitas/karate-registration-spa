import { Alert, Chip, Grid, Stack, Typography } from "@mui/material";
import { membershipsHooks } from "../../hooks";
import { useSnackbar } from "notistack";
import InfoBaseModal from "../base-modals/InfoBaseModal";

export default function DuplicateMemberModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    memberData?: any;
  }>,
) {
  const { enqueueSnackbar } = useSnackbar();

  const createMembership = membershipsHooks.useCreateMemberShip();
  const isCoach = props.memberData?.member_types?.some(
    (memberType: any) => memberType.member_type === "coach",
  );
  const targetMemberType = isCoach ? "student" : "coach";
  const targetMemberLabel = isCoach ? "Aluno" : "Treinador";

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
          enqueueSnackbar("Já existe um membro com esta informação!", {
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
      title={`Duplicar ${props.memberData?.full_name}`}
      onSubmit={handleSubmit}
      size="sm"
      disableConfirm={createMembership.isPending}
    >
      <Stack spacing={2} px={1} py={0.5}>
        <Typography color="text.secondary">
          Será criada uma nova associação para este membro.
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
            Novo tipo de membro
          </Typography>
          <Chip
            label={targetMemberLabel}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        </Grid>
        <Alert severity="warning">
          Esta ação duplicará o membro com o tipo{" "}
          <strong>{targetMemberLabel}</strong>. Deseja prosseguir?
        </Alert>
      </Stack>
    </InfoBaseModal>
  );
}
