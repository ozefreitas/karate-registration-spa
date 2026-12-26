import {
  Box,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  DialogActions,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Category,
  KeyboardArrowLeft,
  KeyboardArrowRight,
} from "@mui/icons-material";
import { useState } from "react";
import * as React from "react";
import { categoriesHooks, disciplinesHooks } from "../../hooks";
import { getGraduationFromValue } from "../../config";
import AddBaseModal from "../base-modals/AddBaseModal";
import { useTranslation } from "react-i18next";

export default function AddEventCategoriesModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    disciplineData: any;
  }>,
) {
  const { t } = useTranslation();
  const [page, setPage] = useState<number>(1);
  const [checked, setChecked] = useState<string[]>([]);
  const {
    data: categoriesNotinDisciplineData,
    isLoading: iscategoriesNotinDisciplineLoading,
    error: categoriesNotinDisciplineError,
  } = categoriesHooks.useFetchCategoryNotinDiscipline(
    props.disciplineData.id,
    props.disciplineData.isTeam,
    page,
    10,
  );
  const addDisciplineCategories =
    disciplinesHooks.useAddDisciplineCategory(true);

  const handleBackButtonClick = () => {
    setPage((currentPage) => currentPage - 1);
  };

  const handleNextButtonClick = () => {
    setPage((currentPage) => currentPage + 1);
  };

  React.useEffect(() => {
    if (!props.isModalOpen) {
      setPage(1);
      setChecked([]);
    }
  }, [props.isModalOpen]);

  const handleToggle = (value: string) => {
    setChecked((currentChecked) =>
      currentChecked.includes(value)
        ? currentChecked.filter((checkedId) => checkedId !== value)
        : [...currentChecked, value],
    );
  };

  const handleSubmit = () => {
    const data = {
      disciplineId: props.disciplineData.id,
      data: { category_ids: checked },
    };
    addDisciplineCategories.mutate(data);
    setChecked([]);
    props.handleModalClose();
  };

  const pageSize = 10;

  return (
    <AddBaseModal
      isModalOpen={props.isModalOpen}
      handleModalClose={props.handleModalClose}
      title={t("events.categories.selectTitle", {
        discipline: props.disciplineData.name,
      })}
      size="sm"
      submitLabel={t("events.categories.add")}
      onSubmit={handleSubmit}
      onSearchChange={() => setPage(1)}
      disableSubmit={
        iscategoriesNotinDisciplineLoading ||
        categoriesNotinDisciplineData?.count === 0
      }
      actions={() => {
        const totalCount = categoriesNotinDisciplineData?.count ?? 0;
        if (totalCount === 0) return null;

        return (
          <DialogActions sx={{ pr: 4, pb: 2 }}>
            <Typography variant="body2" mr={1} color="textSecondary">
              {t("events.categories.page")}:
            </Typography>
            <Typography mr={1} variant="body2">
              {page}
            </Typography>
            <Typography variant="body2" mr={1} color="textSecondary">
              {t("events.categories.of")}
            </Typography>
            <Typography mr={2} variant="body2">
              {Math.ceil(totalCount / pageSize)}
            </Typography>
            <Tooltip title={t("events.categories.previousPage")}>
              <span>
                <IconButton
                  onClick={handleBackButtonClick}
                  disabled={page === 1}
                  aria-label={t("events.categories.previousPage")}
                >
                  <KeyboardArrowLeft />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title={t("events.categories.nextPage")}>
              <span>
                <IconButton
                  onClick={handleNextButtonClick}
                  disabled={page * pageSize >= totalCount}
                  aria-label={t("events.categories.nextPage")}
                >
                  <KeyboardArrowRight />
                </IconButton>
              </span>
            </Tooltip>
          </DialogActions>
        );
      }}
    >
      {(searchQuery) => {
        const query = searchQuery.trim().toLowerCase();
        const categories = categoriesNotinDisciplineData?.results ?? [];
        const filteredCategories = categories.filter(
          (category) =>
            !query || category.name.toLowerCase().includes(query),
        );

        if (iscategoriesNotinDisciplineLoading) {
          return (
            <Grid sx={{ mt: 3 }} container justifyContent="center" size={12}>
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <CircularProgress />
              </Box>
            </Grid>
          );
        }

        if (categoriesNotinDisciplineError) {
          return <div>{t("events.categories.loadError")}</div>;
        }

        if (categoriesNotinDisciplineData?.count === 0) {
          return (
            <List>
              <ListItem>
                <ListItemText
                  primary={t("events.categories.noUnassigned")}
                />
              </ListItem>
            </List>
          );
        }

        if (filteredCategories.length === 0) {
          return (
            <Grid size={12}>
              <Card
                variant="outlined"
                sx={{ borderColor: "divider", borderRadius: 3 }}
              >
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: 1,
                    py: { xs: 2, sm: 3 },
                  }}
                >
                  <Category color="disabled" />
                  <Typography variant="body2" color="text.secondary">
                    {t("events.categories.noSearchResults")}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        }

        return (
          <List sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {filteredCategories.map((category) => {
              const categoryId = String(category.id);
              const labelId = `category-checkbox-${categoryId}`;
              const gender = t(`members.genders.${category.gender}`, {
                defaultValue: category.gender,
              });

              return (
                <ListItem
                  key={categoryId}
                  alignItems="flex-start"
                  secondaryAction={
                    <Checkbox
                      edge="end"
                      onChange={() => handleToggle(categoryId)}
                      checked={checked.includes(categoryId)}
                      slotProps={{
                        input: { "aria-labelledby": labelId },
                      }}
                    />
                  }
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                    p: 0,
                  }}
                >
                  <ListItemButton
                    onClick={() => handleToggle(categoryId)}
                    aria-labelledby={labelId}
                    sx={{
                      alignItems: "flex-start",
                      borderRadius: 2,
                      pl: 2,
                      pr: 7,
                      py: 1.5,
                    }}
                  >
                    <ListItemIcon
                      sx={{ minWidth: 40, mt: 0.5, color: "error.main" }}
                    >
                      <Category />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography id={labelId} variant="body1">
                          {`${category.name} ${gender}`}
                        </Typography>
                      }
                      secondary={
                        <Typography
                          component="div"
                          variant="body2"
                          color="text.secondary"
                        >
                          <Stack spacing={1} mt={1.5}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              useFlexGap
                              flexWrap="wrap"
                            >
                              <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ minWidth: 72 }}
                              >
                                {t("events.categories.age")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.minimumAge", {
                                  value: category.min_age ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.maximumAge", {
                                  value: category.max_age ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              useFlexGap
                              flexWrap="wrap"
                            >
                              <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ minWidth: 72 }}
                              >
                                {t("events.categories.rank")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.minimum", {
                                  value:
                                    getGraduationFromValue(
                                      Number(category.min_grad),
                                    ) ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.maximum", {
                                  value:
                                    getGraduationFromValue(
                                      Number(category.max_grad),
                                    ) ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              useFlexGap
                              flexWrap="wrap"
                            >
                              <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ minWidth: 72 }}
                              >
                                {t("events.categories.weight")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.minimum", {
                                  value: category.min_weight
                                    ? t("events.categories.weightValue", {
                                        value: category.min_weight,
                                      })
                                    : "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.maximum", {
                                  value: category.max_weight
                                    ? t("events.categories.weightValue", {
                                        value: category.max_weight,
                                      })
                                    : "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                            </Stack>
                            {category.max_athletes && (
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                useFlexGap
                                flexWrap="wrap"
                              >
                                <Typography
                                  variant="caption"
                                  fontWeight={600}
                                  color="text.secondary"
                                  sx={{ minWidth: 72 }}
                                >
                                  {t("events.categories.team")}
                                </Typography>
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={t(
                                    category.max_athletes === 1
                                      ? "events.categories.maximumAthletes_one"
                                      : "events.categories.maximumAthletes_other",
                                    { count: category.max_athletes },
                                  )}
                                  sx={{ borderColor: "divider" }}
                                />
                              </Stack>
                            )}
                          </Stack>
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        );
      }}
    </AddBaseModal>
  );
}
