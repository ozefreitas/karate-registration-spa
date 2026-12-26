import {
  DialogActions,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Typography,
  Tooltip,
  ListItemIcon,
  Chip,
  Stack,
  Card,
  CardContent,
  Grid,
} from "@mui/material";
import { useState } from "react";
import {
  KeyboardArrowRight,
  KeyboardArrowLeft,
  Category,
} from "@mui/icons-material";
import { getGraduationFromValue } from "../../config";
import SearchBaseComponent from "../base-modals/SearchBaseComponent";
import { useTranslation } from "react-i18next";

export default function CategoriesReadOnlyModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: () => void;
    disciplineData: any;
    currentDisicpline: string;
  }>,
) {
  const { t } = useTranslation();
  type Category = {
    id: string;
    name: string;
    gender: string;
    has_age: string;
    min_age: string;
    max_age: string;
    has_grad: string;
    min_grad: number;
    max_grad: number;
    has_weight: string;
    min_weight: string;
    max_weight: string;
    max_athletes: string;
  };

  const [page, setPage] = useState<number>(1);

  const handleBackButtonClick = () => {
    setPage((currentPage) => currentPage - 1);
  };

  const handleNextButtonClick = () => {
    setPage((currentPage) => currentPage + 1);
  };

  const getFilteredCategories = (searchQuery: string): Category[] => {
    const query = searchQuery.trim().toLowerCase();
    const categories: Category[] = props.disciplineData?.[0]?.categories ?? [];

    if (!query) return categories;

    return categories.filter((category: Category) => {
      return (
        category.name.toLowerCase().includes(query) ||
        category.gender.toLowerCase().includes(query)
      );
    });
  };

  const itemsPerPage = 10;

  return (
    <SearchBaseComponent
      isModalOpen={props.isModalOpen}
      handleModalClose={() => {
        props.handleModalClose();
        setPage(1);
      }}
      title={t("categories.details.forDiscipline", {
        discipline: props.currentDisicpline,
      })}
      size="xs"
      onSearchChange={() => setPage(1)}
      actions={(searchQuery) => {
        const filteredCategories = getFilteredCategories(searchQuery);
        if (filteredCategories.length === 0) return null;

        return (
          <DialogActions sx={{ pr: 4, pb: 2 }}>
            <Typography variant="body2" mr={1} color="textSecondary">
              {t("categories.details.page")}:
            </Typography>
            <Typography variant="body2" mr={1}>
              {page}
            </Typography>
            <Typography variant="body2" mr={1} color="textSecondary">
              {t("categories.details.of")}
            </Typography>
            <Typography variant="body2" mr={2}>
              {Math.ceil(filteredCategories.length / itemsPerPage)}
            </Typography>
            <Tooltip title={t("categories.details.previousPage")}>
              <span>
                <IconButton
                  onClick={handleBackButtonClick}
                  disabled={page === 1}
                  aria-label={t("categories.details.previousPage")}
                >
                  <KeyboardArrowLeft />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title={t("categories.details.nextPage")}>
              <span>
                <IconButton
                  onClick={handleNextButtonClick}
                  disabled={page * itemsPerPage >= filteredCategories.length}
                  aria-label={t("categories.details.nextPage")}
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
        const filteredCategories = getFilteredCategories(searchQuery);
        const start = (page - 1) * itemsPerPage;
        const paginatedDisciplines = filteredCategories.slice(
          start,
          start + itemsPerPage,
        );

        return (
          <List sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {paginatedDisciplines.length === 0 ? (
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
                      {t("categories.details.noSearchResults")}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ) : (
              paginatedDisciplines.map((category: Category) => (
                <ListItem
                  key={category.id}
                  alignItems="flex-start"
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                    px: 2,
                    py: 1.5,
                  }}
                >
                  <ListItemIcon
                    sx={{ minWidth: 40, mt: 0.5, color: "error.main" }}
                  >
                    <Category />
                  </ListItemIcon>
                  <ListItemText
                    primary={`${category.name} ${t(
                      `members.genders.${category.gender}`,
                      { defaultValue: category.gender },
                    )}`}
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
                              {t("categories.details.age")}
                            </Typography>
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("categories.details.minimumAgeValue", {
                                value:
                                  category.min_age ??
                                  t("categories.details.notAvailable"),
                              })}
                              sx={{ borderColor: "divider" }}
                            />
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("categories.details.maximumAgeValue", {
                                value:
                                  category.max_age ??
                                  t("categories.details.notAvailable"),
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
                              {t("categories.details.rank")}
                            </Typography>
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("categories.details.minimumValue", {
                                value:
                                  getGraduationFromValue(
                                    Number(category.min_grad),
                                  ) ?? t("categories.details.notAvailable"),
                              })}
                              sx={{ borderColor: "divider" }}
                            />
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("categories.details.maximumValue", {
                                value:
                                  getGraduationFromValue(
                                    Number(category.max_grad),
                                  ) ?? t("categories.details.notAvailable"),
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
                              {t("categories.details.weight")}
                            </Typography>
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("categories.details.minimumValue", {
                                value: category.min_weight
                                  ? t("categories.details.weightValue", {
                                      value: category.min_weight,
                                    })
                                  : t("categories.details.notAvailable"),
                              })}
                              sx={{ borderColor: "divider" }}
                            />
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t("categories.details.maximumValue", {
                                value: category.max_weight
                                  ? t("categories.details.weightValue", {
                                      value: category.max_weight,
                                    })
                                  : t("categories.details.notAvailable"),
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
                                {t("categories.details.team")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t(
                                  Number(category.max_athletes) === 1
                                    ? "categories.details.maximumAthletes_one"
                                    : "categories.details.maximumAthletes_other",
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
                </ListItem>
              ))
            )}
          </List>
        );
      }}
    </SearchBaseComponent>
  );
}
