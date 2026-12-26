import { useAuth } from "../../access/GlobalAuthProvider";
import { useState, useMemo, useEffect } from "react";
import { Grid, Box, CircularProgress, Typography, Button } from "@mui/material";
import { Add } from "@mui/icons-material";
import { disciplinesHooks, eventsHooks } from "../../hooks";
import AllUseTable from "../../components/Table/AllUseTable";
import AddEventCategoriesModal from "../../components/Categories/AddEventCategoriesModal";
import { Link, useParams } from "react-router-dom";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { getFullDate } from "../../utils/utils";
import NotFoundPage from "../ErrorPages/NotFoundPage";
import BooleanStatusChip from "../../components/BooleanStatusChip";
import { useTranslation, Trans } from "react-i18next";

export default function EventCategoriesPage() {
  const { t } = useTranslation();
  const { userRole } = useAuth();
  const { id: eventId } = useParams<{ id: string }>();
  const {
    data: singleEventData,
    // isLoading: isSingleEventLoading,
    error: singleEventError,
  } = eventsHooks.useFetchSingleEventData(eventId!);

  const [isCategoriesModalOpen, setIsCategoriesModalOpen] =
    useState<boolean>(false);
  const [currentDiscipline, setCurrentDiscipline] = useState<{
    name: string;
    id: string;
    isTeam?: boolean;
  }>({ name: "", id: "", isTeam: undefined });

  const handleCategoriesModalOpen = () => {
    setIsCategoriesModalOpen(true);
  };

  const handleCategoriesModalClose = () => {
    setIsCategoriesModalOpen(false);
  };

  const { data: disciplinesData, isLoading: isDisciplinesDataLoading } =
    disciplinesHooks.useFetchDisciplinesData(eventId!, undefined, false);

  useEffect(() => {}, [disciplinesData]);

  // Memoize `rows` to compute only when `members` changes
  const categoriesRows = useMemo(() => {
    return disciplinesData?.results.map((discipline) =>
      discipline.categories.map((category) => ({
        id: category.id,
        name: category.name,
        gender: t(`members.genders.${category.gender}`, {
          defaultValue: category.gender,
        }),
        sort_age: category.min_age,
        has_age: <BooleanStatusChip enabled={category.has_age === "Sim"} />,
        has_grad: <BooleanStatusChip enabled={category.has_grad === "Sim"} />,
        has_weight: (
          <BooleanStatusChip enabled={category.has_weight === "Sim"} />
        ),
        max_athletes: (
          <BooleanStatusChip enabled={category.max_athletes !== null} />
        ),
      })),
    );
  }, [disciplinesData, t]);

  const getColumnMaping = () => {
    const columnMapping = [
      { key: "name", label: t("events.categories.name") },
      { key: "gender", label: t("events.categories.gender") },
      { key: "has_age", label: t("events.categories.ageLimit") },
      { key: "has_grad", label: t("events.categories.rankLimit") },
      { key: "has_weight", label: t("events.categories.weightLimit") },
      { key: "max_athletes", label: t("events.categories.teamLimit") },
    ];
    return columnMapping;
  };

  const columnMaping = getColumnMaping();

  if (singleEventError) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageInfoCard
        description={
          ["main_admin", "superuser"].includes(userRole) ? (
            <Trans
              i18nKey="events.categories.adminDescription"
              components={{ categoriesPage: <Link to="/categories/" /> }}
            />
          ) : (
            t("events.categories.description")
          )
        }
        title={t("events.categories.title")}
      ></PageInfoCard>
      <Grid size={12} m={{ xs: 1, sm: 2 }}>
        {isDisciplinesDataLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : disciplinesData === undefined ||
          categoriesRows === undefined ? null : (
          disciplinesData.results.map((discipline, index: any) => (
            <span key={index}>
              <Typography mt={5} mb={3} ml={2} variant="h5" fontWeight={"bold"}>
                {discipline.name}
              </Typography>
              <AllUseTable
                type="EventCategories"
                data={categoriesRows[index]}
                count={categoriesRows[index].length}
                columnsHeaders={columnMaping}
                actions
                selection={
                  ["main_admin", "superuser"].includes(userRole) &&
                  singleEventData &&
                  singleEventData?.event_date > getFullDate()
                }
                deletable={
                  ["main_admin", "superuser"].includes(userRole) &&
                  singleEventData &&
                  singleEventData?.event_date > getFullDate()
                }
                userRole={userRole}
                discipline={discipline.id}
              ></AllUseTable>
              {["main_admin", "superuser"].includes(userRole) &&
              !discipline.is_coach ? (
                <Grid
                  container
                  mr={{ xs: 1, md: 2 }}
                  size={12}
                  mt={2}
                  justifyContent={"flex-end"}
                >
                  <Button
                    variant="contained"
                    size="small"
                    color="success"
                    onClick={() => {
                      setCurrentDiscipline({
                        name: discipline.name,
                        id: String(discipline.id),
                        isTeam: discipline.is_team,
                      });
                      handleCategoriesModalOpen();
                    }}
                    startIcon={<Add />}
                  >
                    {t("events.categories.add")}
                  </Button>
                </Grid>
              ) : null}
            </span>
          ))
        )}
      </Grid>
      <AddEventCategoriesModal
        handleModalClose={handleCategoriesModalClose}
        isModalOpen={isCategoriesModalOpen}
        disciplineData={currentDiscipline}
      ></AddEventCategoriesModal>
    </>
  );
}
