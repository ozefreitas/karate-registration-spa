import { useAuth } from "../../access/GlobalAuthProvider";
import {
  Grid,
  CircularProgress,
  Typography,
  Tooltip,
  Button,
  Box,
} from "@mui/material";
import DataTable from "../Table/DataTable";
import { useTableActions } from "../Table/useTableActions";
import { categoryLabel } from "../../utils/category";
import { disciplinesHooks, eventsHooks } from "../../hooks";
import { useNavigate, useParams } from "react-router-dom";
import PageInfoCard from "../info-cards/PageInfoCard";
import DisciplineTabs from "../General/DisciplineTabs";
import { formatDateTime, getFullDate } from "../../utils/utils";
import { ContentCopy } from "@mui/icons-material";
import { useState } from "react";
import DuplicateRegistrationsModal from "../Modals/DuplicateRegistrationsModal";
import { FEATURE_COPY_INSCRICOES } from "../../config/featureFlasgs";
import { useTranslation } from "react-i18next";

export default function EventAllRegistryPage() {
  const { t } = useTranslation();
  const { userRole } = useAuth();
  const { id: eventId } = useParams<{ id: string }>();
  const [disciplineToDuplicate, setDisciplineToDuplicate] =
    useState<string>("");
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] =
    useState<boolean>(false);

  const handleDuplicateModalOpen = (disciplineName: string) => {
    setDisciplineToDuplicate(disciplineName);
    setIsDuplicateModalOpen(true);
  };

  const handleDuplicateModalClose = () => {
    setIsDuplicateModalOpen(false);
  };

  const {
    data: singleEventData,
    isLoading: isSingleEventLoading,
    error: singleEventError,
  } = eventsHooks.useFetchSingleEventData(eventId!);

  const { data: disciplinesData, isLoading: isDisciplinesLoading } =
    disciplinesHooks.useFetchDisciplinesData(
      eventId!,
      !["superuser", "main_admin"].includes(userRole),
      undefined,
      undefined,
      true,
    );

  const currencyFormat = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  });

  const navigate = useNavigate();
  const actions = useTableActions<{ id: string | number }>();
  const canView = ["main_admin", "superuser"].includes(userRole);
  const athleteActions = canView
    ? [
        actions.view((athlete) =>
          navigate(`/members/${athlete.id}/?section=personal_info`),
        ),
      ]
    : [];
  const teamActions = canView
    ? [actions.view((team) => navigate(`/teams/${team.id}/?event=${eventId}`))]
    : [];

  const getPaymentCells = (registration: any) => ({
    amount_due:
      registration.amount_due === null ? (
        <Typography color="textDisabled">N/A</Typography>
      ) : (
        currencyFormat.format(Number(registration.amount_due))
      ),
    payment_status:
      registration.payment_status === null ? (
        <Typography color="textDisabled">N/A</Typography>
      ) : (
        t(`registry.paymentStatuses.${registration.payment_status}`)
      ),
  });

  const getColumnMapping = (isTeam?: boolean, isCoach?: boolean) => {
    // Base columns except the one that must be last
    const baseColumns = [];
    if (
      disciplinesData?.results.length !== 0 &&
      (isTeam === undefined || isTeam === false)
    ) {
      baseColumns.push({ key: "full_name", label: t("draw.columns.name") });
    } else if (disciplinesData?.results.length !== 0 && isTeam) {
      baseColumns.push(
        { key: "athlete1", label: t("draw.columns.athlete1") },
        { key: "athlete2", label: t("draw.columns.athlete2") },
        { key: "athlete3", label: t("draw.columns.athlete3") },
      );
    }

    // Always add these ones
    baseColumns.push({ key: "club", label: t("draw.columns.club") });

    // Conditionally add category
    if (
      disciplinesData?.results.length !== 0 &&
      (isCoach === undefined || isCoach === false)
    ) {
      baseColumns.push({ key: "category", label: t("draw.category") });
    }

    // Always add these ones last
    baseColumns.push(
      { key: "gender", label: t("draw.columns.gender") },
      { key: "added_at", label: t("registry.registeredAt") },
    );

    return baseColumns;
  };

  const columnMaping = getColumnMapping();

  return (
    <>
      <PageInfoCard
        description={<>{t("registry.allIntro")}</>}
        title={t("registry.allTitle")}
      ></PageInfoCard>
      <Grid size={12} mt={5} mx={{ xs: 1, sm: 2, md: 4 }}>
        {isSingleEventLoading || isDisciplinesLoading ? (
          <Grid container justifyContent={"center"} mt={5}>
            <CircularProgress />
          </Grid>
        ) : singleEventError ? (
          <Grid mt={5} container justifyContent="center" size={12}>
            <Typography>{t("registry.loadError")}</Typography>
          </Grid>
        ) : disciplinesData?.results.length === 0 ? (
          <DataTable
            rows={((singleEventData?.individuals as any) ?? []).map(
              (person: any) => ({
                ...person,
                added_at: formatDateTime(person.added_at, "both"),
                ...getPaymentCells(person),
              }),
            )}
            columns={columnMaping}
          />
        ) : (
          <Box mx={{ xs: 1, sm: 2, md: 4 }}>
            <DisciplineTabs disciplines={disciplinesData?.results ?? []}>
              {(discipline: any) => {
                const disciplineIndividuals = discipline?.individuals.map(
                  (personInfo: any) => {
                    const mergedFrom = personInfo.merged_from_category;
                    let category = personInfo.category && categoryLabel(personInfo.category);
                    if (category && mergedFrom) {
                      category = t("registry.mergedFrom", {
                        category,
                        from: categoryLabel(mergedFrom),
                      });
                    }

                    return {
                      id: personInfo.person.id,
                      full_name: personInfo.person.full_name,
                      gender: t(`members.genders.${personInfo.person.gender}`, {
                        defaultValue: personInfo.person.gender,
                      }),
                      club: personInfo.person.club,
                      category: category ?? (
                        <Typography color="textDisabled">N/A</Typography>
                      ),
                      added_at: formatDateTime(personInfo.added_at, "both"),
                    };
                  },
                );
                const disciplineTeams = discipline?.teams.map(
                  (teamInfo: any) => ({
                    id: teamInfo.team.id,
                    athlete1:
                      teamInfo.team.athlete1 === null ? (
                        <Typography color="textDisabled">N/A</Typography>
                      ) : (
                        teamInfo.team.athlete1?.full_name
                      ),
                    athlete2:
                      teamInfo.team.athlete2 === null ? (
                        <Typography color="textDisabled">N/A</Typography>
                      ) : (
                        teamInfo.team.athlete2?.full_name
                      ),
                    athlete3:
                      teamInfo.team.athlete3 === null ? (
                        <Typography color="textDisabled">N/A</Typography>
                      ) : (
                        teamInfo.team.athlete3?.full_name
                      ),
                    gender: t(`members.genders.${teamInfo.team.gender}`, {
                      defaultValue: teamInfo.team.gender,
                    }),
                    club: teamInfo.team.club,
                    category:
                      teamInfo.category === null ? (
                        <Typography color="textDisabled">N/A</Typography>
                      ) : (
                        teamInfo.team.category.name
                      ),
                    added_at: formatDateTime(teamInfo.added_at, "both"),
                  }),
                );
                return (
                  <>
                    <Grid
                      container
                      justifyContent={"space-between"}
                      alignItems={"center"}
                      mb={2}
                    >
                      {FEATURE_COPY_INSCRICOES &&
                      singleEventData !== undefined &&
                      singleEventData.event_date < getFullDate() &&
                      ["superuser", "subed_club"].includes(userRole) &&
                      disciplineIndividuals.length !== 0 ? (
                        <Grid size={1}>
                          <Tooltip title={t("registry.copyTitle")}>
                            <span>
                              <Button
                                startIcon={<ContentCopy></ContentCopy>}
                                variant="contained"
                                onClick={() =>
                                  handleDuplicateModalOpen(discipline.name)
                                }
                              >
                                {t("registry.copy")}
                              </Button>
                            </span>
                          </Tooltip>
                        </Grid>
                      ) : null}
                    </Grid>
                    <Box>
                      {discipline.is_team ? (
                        <DataTable
                          rows={disciplineTeams}
                          columns={getColumnMapping(
                            discipline.is_team,
                            discipline.is_coach,
                          )}
                          actions={teamActions}
                        />
                      ) : (
                        <DataTable
                          rows={disciplineIndividuals}
                          columns={getColumnMapping(
                            discipline.is_team,
                            discipline.is_coach,
                          )}
                          actions={athleteActions}
                        />
                      )}
                    </Box>
                  </>
                );
              }}
            </DisciplineTabs>
          </Box>
        )}
      </Grid>
      {disciplineToDuplicate === "" ? null : (
        <DuplicateRegistrationsModal
          handleModalClose={handleDuplicateModalClose}
          isModalOpen={isDuplicateModalOpen}
          disciplineData={disciplinesData?.results.find(
            (disicpline: any) => disicpline.name === disciplineToDuplicate,
          )}
          eventName={singleEventData?.name ?? ""}
        ></DuplicateRegistrationsModal>
      )}
    </>
  );
}
