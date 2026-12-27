import {
  Card,
  CardContent,
  Grid,
  Box,
  CircularProgress,
  Chip,
  Avatar,
  Typography,
  Button,
} from "@mui/material";
import {
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { teamsHooks, disciplinesHooks } from "../../hooks";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import stringAvatar from "../../dashboard/utils/avatarColor";
import { Delete } from "@mui/icons-material";
import { useState } from "react";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../access/GlobalAuthProvider";

export default function SingleTeamPage() {
  const { id: teamId } = useParams<{ id: string }>();
  const [isDeleteMemberModalOpen, setIsDeleteMemberModalOpen] =
    useState<boolean>(false);

  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const removeTeam = disciplinesHooks.useDeleteDisciplineTeam();

  // The server removes the team by its own id and ignores the discipline
  const handleRemoveConfirmed = () => {
    const eventId = searchParams.get("event");
    removeTeam.mutate(
      { disciplineId: undefined as any, data: { team_id: teamId } },
      {
        onSuccess: () => {
          if (eventId !== null) navigate(`/events/${eventId}/teams/`);
        },
      },
    );
  };

  const handleModalOpen = () => {
    setIsDeleteMemberModalOpen(true);
  };

  const handleModalClose = () => {
    setIsDeleteMemberModalOpen(false);
  };

  const {
    data: singleTeamData,
    isLoading: isSingleTeamLoading,
    error: singleTeamError,
  } = teamsHooks.useFetchSingleTeamData(teamId);

  // A team can have two athletes, so the third place may be empty
  const athletes = [
    singleTeamData?.athlete1,
    singleTeamData?.athlete2,
    singleTeamData?.athlete3,
  ].filter((athlete) => !!athlete);

  // Admins can open any club's team, but only to look at it
  const isOwnTeam = singleTeamData?.club === user?.username;

  return (
    <>
      <PageInfoCard
        description={
          <>
            <p>
              Nesta página poderá consultar toda a informação inerente de uma
              Equipa, assim como remover esta mesma Equipa.
            </p>
          </>
        }
        title="Perfil de Equipa"
      ></PageInfoCard>
      {isSingleTeamLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <CircularProgress />
        </Box>
      ) : singleTeamError ? (
        <Navigate to={"/not_found/"}></Navigate>
      ) : (
        <Grid container m={4}>
          <Card>
            {isOwnTeam && (
              <Grid container size={12} justifyContent={"flex-end"}>
                <Button
                  sx={{ m: 2 }}
                  variant="contained"
                  size="small"
                  color="error"
                  startIcon={<Delete />}
                  onClick={handleModalOpen}
                >
                  Remover
                </Button>
              </Grid>
            )}
            <Grid container size={12}>
              <Grid size={6} p={2}>
                <Card>
                  <CardContent
                    sx={{
                      "&:last-child": {
                        paddingBottom: 2,
                      },
                    }}
                  >
                    {isSingleTeamLoading ? (
                      <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <CircularProgress />
                      </Box>
                    ) : (
                      <Typography
                        variant="h6"
                        px={2}
                        sx={{
                          fontWeight: "bold",
                        }}
                      >
                        Escalão: {singleTeamData?.category.name}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={6} p={2}>
                <Card>
                  <CardContent
                    sx={{
                      "&:last-child": {
                        paddingBottom: 2,
                      },
                    }}
                  >
                    {isSingleTeamLoading ? (
                      <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <CircularProgress />
                      </Box>
                    ) : (
                      <Typography
                        variant="h6"
                        px={2}
                        sx={{
                          fontWeight: "bold",
                        }}
                      >
                        Género: {singleTeamData?.gender}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
            <CardContent sx={{ display: "flex", gap: 2 }}>
              {athletes.map((athlete, index) => (
                <Grid size={4} key={index}>
                  <Card elevation={3}>
                    <CardContent sx={{ p: 4, width: "100%" }}>
                      <Grid
                        size={12}
                        container
                        justifyContent={"center"}
                        spacing={2}
                      >
                        <Avatar
                          {...stringAvatar(athlete.full_name!, 128)}
                        ></Avatar>
                        <Typography
                          width={"100%"}
                          textAlign={"center"}
                          variant="h4"
                        >
                          {athlete.full_name}
                        </Typography>
                        <Grid container justifyContent={"center"} mt={2}>
                          <Chip
                            sx={{ p: 1 }}
                            label={`${athlete.age} anos`}
                          ></Chip>
                          <Chip sx={{ p: 1 }} label={athlete.gender}></Chip>
                          <Chip
                            sx={{ p: 1 }}
                            label={`${athlete.weight} Kg`}
                          ></Chip>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </CardContent>
          </Card>
        </Grid>
      )}
      <ConfirmDeleteModal
        isOpen={isDeleteMemberModalOpen}
        title={t("deleteModal.titles.teams")}
        message={t("deleteModal.confirmations.teams.selected")}
        onConfirm={handleRemoveConfirmed}
        onClose={handleModalClose}
      ></ConfirmDeleteModal>
    </>
  );
}
