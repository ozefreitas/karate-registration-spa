import {
  DialogActions,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Typography,
  Button,
  Tooltip,
  Grid,
  Checkbox,
  Box,
  CircularProgress,
  ListItemIcon,
  Chip,
  Stack,
  Card,
  CardContent,
} from "@mui/material";
import { useState } from "react";
import * as React from "react";
import {
  KeyboardArrowRight,
  KeyboardArrowLeft,
  Category,
  Add,
} from "@mui/icons-material";
import { categoriesHooks } from "../../hooks";
import { getGraduationFromValue } from "../../config";
import { useNavigate } from "react-router-dom";
import AddBaseModal from "../base-modals/AddBaseModal";
import { useTranslation } from "react-i18next";

export default function CategoriesModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    disciplineData: any;
    disciplineCategories: any;
    isTeam: boolean | undefined;
    setDisciplineCategories: any;
  }>,
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState<number>(1);
  const [checked, setChecked] = useState<string[]>([]);
  const {
    data: categoriesData,
    isLoading: isCategoriesLoading,
    error: categoriesError,
  } = categoriesHooks.useFetchCategoriesData(
    1,
    100,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    props.isTeam,
  );

  const handleBackButtonClick = () => {
    setPage((currentPage) => currentPage - 1);
  };

  const handleNextButtonClick = () => {
    setPage((currentPage) => currentPage + 1);
  };

  React.useEffect(() => {
    if (props.isModalOpen === false) {
      setPage(1);
    }
  }, [props.isModalOpen]);

  const handleToggle = (value: string) => {
    setChecked((currentChecked) =>
      currentChecked.includes(value)
        ? currentChecked.filter((checkedId) => checkedId !== value)
        : [...currentChecked, value],
    );
  };

  const getAvailableCategories = (searchQuery: string) => {
    const query = searchQuery.trim().toLowerCase();
    const categories = categoriesData?.results ?? [];
    const existingDiscipline = props.disciplineCategories?.find(
      (item: any) => item.discipline === props.disciplineData,
    );
    const addedCategories: string[] = existingDiscipline?.categories ?? [];

    return categories.filter((category) => {
      return (
        (!query || category.name.toLowerCase().includes(query)) &&
        !addedCategories.includes(String(category.id))
      );
    });
  };

  const itemsPerPage = 10;

  const handleSubmit = () => {
    const data = { discipline: props.disciplineData, categories: checked };
    props.setDisciplineCategories((prev: any[]) => {
      const existingIndex = prev.findIndex(
        (item) => item.discipline === props.disciplineData,
      );

      if (existingIndex === -1) {
        return [...prev, data];
      } else {
        // Merge categories without duplicates
        const updatedCategories = Array.from(
          new Set([...prev[existingIndex].categories, ...checked]),
        );
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          categories: updatedCategories,
        };

        return updated;
      }
    });
    props.handleModalClose();
    setChecked([]);
  };

  return (
    <AddBaseModal
      isModalOpen={props.isModalOpen}
      handleModalClose={props.handleModalClose}
      title={t("events.categories.selectTitle", {
        discipline: props.disciplineData,
      })}
      size="sm"
      submitLabel={t("events.categories.add")}
      onSubmit={handleSubmit}
      onSearchChange={() => setPage(1)}
      disableSubmit={
        isCategoriesLoading || categoriesData?.results.length === 0
      }
      actions={(searchQuery) => {
        const availableCategories = getAvailableCategories(searchQuery);
        if (availableCategories.length === 0) return null;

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
            <Typography variant="body2" mr={2}>
              {Math.ceil(availableCategories.length / itemsPerPage)}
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
                  disabled={page * itemsPerPage >= availableCategories.length}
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
        const availableCategories = getAvailableCategories(searchQuery);
        const start = (page - 1) * itemsPerPage;
        const paginatedCategories = availableCategories.slice(
          start,
          start + itemsPerPage,
        );

        if (isCategoriesLoading) {
          return (
            <Grid sx={{ mt: 3 }} container justifyContent="center" size={12}>
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <CircularProgress />
              </Box>
            </Grid>
          );
        }

        if (categoriesError) {
          return <div>{t("events.categories.loadError")}</div>;
        }

        if (categoriesData?.results.length === 0) {
          return (
            <>
              <ListItem>
                <ListItemText
                  primary={t("events.categories.noPlatformCategories")}
                />
              </ListItem>
              <Button
                sx={{ m: 1 }}
                variant="contained"
                color="success"
                onClick={() => navigate("/categories/new_category")}
                startIcon={<Add />}
              >
                {t("events.categories.addCategory")}
              </Button>
            </>
          );
        }

        if (paginatedCategories.length === 0) {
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
            {paginatedCategories.map((category) => {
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
                        input: {
                          "aria-labelledby": labelId,
                        },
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
