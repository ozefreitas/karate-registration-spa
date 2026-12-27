import { useAuth } from "../../access/GlobalAuthProvider";
import { useState, useMemo, useEffect } from "react";
import { Grid, Box, CircularProgress, Typography, Button } from "@mui/material";
import { Add } from "@mui/icons-material";
import { disciplinesHooks, eventsHooks } from "../../hooks";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import CategoryInfoModal from "../../components/Categories/CategoryInfoModal";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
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

  const removeCategories = disciplinesHooks.useRemoveDisciplineCategory();
  const [viewedCategoryId, setViewedCategoryId] = useState<string>("");
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  // What the confirmation window is about to remove, if it is open
  const [removal, setRemoval] = useState<{
    disciplineId: number;
    categoryIds: number[];
  } | null>(null);

  const isAdmin = ["main_admin", "superuser"].includes(userRole);
  // Categories can only be removed before the event
  const canRemove =
    isAdmin &&
    singleEventData !== undefined &&
    singleEventData.event_date > getFullDate();

  const actions = useTableActions<{ id: number }>();
  const askToRemoveCategories = (
    disciplineId: number,
    categories: { id: number }[],
  ) =>
    setRemoval({
      disciplineId,
      categoryIds: categories.map((category) => category.id),
    });

  const categoryActions = (disciplineId: number) => [
    actions.view((category) => {
      setViewedCategoryId(String(category.id));
      setIsInfoModalOpen(true);
    }),
    ...(canRemove && userRole === "main_admin"
      ? [
          actions.remove((category) =>
            askToRemoveCategories(disciplineId, [category]),
          ),
        ]
      : []),
  ];

  if (singleEventError) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageInfoCard
        description={
          isAdmin ? (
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
            <span key={discipline.id}>
              <Typography mt={5} mb={3} ml={2} variant="h5" fontWeight={"bold"}>
                {discipline.name}
              </Typography>
              <DataTable
                rows={categoriesRows[index]}
                columns={columnMaping}
                actions={categoryActions(discipline.id!)}
                onDeleteSelected={
                  canRemove
                    ? (categories) =>
                        askToRemoveCategories(discipline.id!, categories as any)
                    : undefined
                }
              />
              {isAdmin && !discipline.is_coach ? (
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
      <CategoryInfoModal
        isModalOpen={isInfoModalOpen}
        handleModalClose={() => setIsInfoModalOpen(false)}
        categoryId={viewedCategoryId}
      ></CategoryInfoModal>
      <ConfirmDeleteModal
        isOpen={removal !== null}
        title={t("deleteModal.titles.eventCategories")}
        message={t("deleteModal.confirmations.eventCategories.selected")}
        onConfirm={() => {
          if (removal === null) return;
          removeCategories.mutate({
            disciplineId: removal.disciplineId as any,
            data: { category_ids: removal.categoryIds },
          });
        }}
        onClose={() => setRemoval(null)}
      ></ConfirmDeleteModal>
    </>
  );
}
