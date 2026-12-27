import { useAuth } from "../../access/GlobalAuthProvider";
import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  Grid,
  Button,
  Box,
  CircularProgress,
  Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
import CoachesModal from "../../components/Modals/CoachesModal";
import { disciplinesHooks, eventsHooks } from "../../hooks";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { formatDateTime } from "../../utils/utils";
import { useTranslation } from "react-i18next";

export default function CoachesPage() {
  const { userRole } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: eventId } = useParams<{ id: string }>();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const {
    data: singleEventData,
    isLoading: isSingleEventLoading,
    error: singleEventError,
  } = eventsHooks.useFetchSingleEventData(eventId!);

  const {
    data: disciplinesData,
    isLoading: isCoachDisciplineLoading,
    error: disciplinesError,
  } = disciplinesHooks.useFetchDisciplinesData(eventId!, false, true);

  const state = singleEventData?.is_open
    ? "Inscrições abertas"
    : singleEventData?.is_retification
      ? "Período de retificações"
      : "Inscrições Encerradas";

  // Memoize `rows` to compute only when `members` changes
  const registrationRows = useMemo(() => {
    return disciplinesData?.results[0]?.individuals?.map((memberInfo: any) => ({
      id: memberInfo.person.id,
      full_name: memberInfo.person.full_name,
      added_at: formatDateTime(memberInfo.added_at, "both"),
    }));
  }, [disciplinesData]);

  const getColumnMaping = () => {
    const columnMapping = [
      { key: "full_name", label: "Nome" },
      { key: "added_at", label: "Data Inscrição" },
    ];
    return columnMapping;
  };

  const columnMaping = getColumnMaping();

  type CoachRow = NonNullable<typeof registrationRows>[number];
  const removeRegistration = disciplinesHooks.useDeleteDisciplineMember();
  const [coachesToRemove, setCoachesToRemove] = useState<string[]>([]);

  const canSelectRows = ["main_admin", "superuser", "subed_club"].includes(
    userRole,
  );

  const actions = useTableActions<CoachRow>();
  const rowActions = [
    actions.view((coach) =>
      navigate(`/members/${coach.id}/?section=personal_info`),
    ),
    ...(["main_admin", "subed_club"].includes(userRole)
      ? [actions.remove((coach) => setCoachesToRemove([coach.id]))]
      : []),
  ];

  const handleRemoveConfirmed = () => {
    coachesToRemove.forEach((memberId) => {
      removeRegistration.mutate({
        disciplineId: disciplinesData?.results[0]?.id as any,
        data: { member_id: memberId },
      });
    });
  };

  return (
    <>
      <PageInfoCard
        description={
          <>
            Aqui poderá consultar todos os Treinadores que estão inscritos para
            a prova que selecionou. <p></p> Tal como presente nas regras, no
            período de retificações apenas pode eliminar inscrições, e quando as
            inscrições estiverem fechadas não podem ser efetuadas operações,
            apenas ser visualizadas as inscrições. <p></p>
            Ao clicar em "Inscrever", apenas irão aparecer aqueles que estejam
            marcados como "Treinador". Se alguém não constar na lista, por favor
            verifique na página de perfil desse Membro, se o campo "É
            Competidor" está presente algo está errado. Caso não possua uma
            subscrição, contacte um administrador de imediato.
          </>
        }
        title={`Treinadores inscritos em ${singleEventData?.name}`}
      ></PageInfoCard>
      <Grid container mx={4} mb={4}>
        <Grid>
          <Card>
            <CardContent
              sx={{
                p: 2,
                "&:last-child": {
                  paddingBottom: 2,
                },
              }}
            >
              {isSingleEventLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Typography
                  variant="h6"
                  px={2}
                  sx={{
                    fontWeight: "bold",
                    color: singleEventData?.is_open
                      ? "green"
                      : singleEventData?.is_retification
                        ? "#ffc40c"
                        : "red",
                  }}
                >
                  Estado: {state}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid size={12} m={{ xs: 1, sm: 2, md: 4 }}>
        {isSingleEventLoading || isCoachDisciplineLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : singleEventError || disciplinesError ? (
          <Grid
            sx={{ mt: 1, mb: 3 }}
            container
            justifyContent="center"
            size={12}
          >
            <Typography variant="h6" sx={{ color: "gray", mt: 2 }}>
              Ocorreu um erro ao encontrar os Treinadores inscritos para este
              Evento.
            </Typography>
          </Grid>
        ) : disciplinesData?.results.length === 0 ? null : (
          <DataTable
            rows={registrationRows ?? []}
            columns={columnMaping}
            actions={rowActions}
            onDeleteSelected={
              canSelectRows
                ? (coaches) =>
                    setCoachesToRemove(coaches.map((coach) => coach.id))
                : undefined
            }
          />
        )}
      </Grid>
      {singleEventData?.is_open ? (
        <Grid container justifyContent="flex-end" m={4}>
          <Button
            variant="contained"
            size="large"
            color="success"
            onClick={() => setIsModalOpen(true)}
            startIcon={<Add />}
          >
            Inscrever
          </Button>
        </Grid>
      ) : null}
      <CoachesModal
        isModalOpen={isModalOpen}
        handleModalClose={handleModalClose}
        eventData={singleEventData}
        disciplineId={String(disciplinesData?.results[0]?.id ?? "")}
      ></CoachesModal>
      <ConfirmDeleteModal
        isOpen={coachesToRemove.length > 0}
        title={t("deleteModal.titles.coaches")}
        message={t("deleteModal.confirmations.coaches.selected")}
        onConfirm={handleRemoveConfirmed}
        onClose={() => setCoachesToRemove([])}
      ></ConfirmDeleteModal>
    </>
  );
}
