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

export default function AddEventCategoriesModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    disciplineData: any;
  }>,
) {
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
      title={`Selecionar Escalões para ${props.disciplineData.name}`}
      size="sm"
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
              Página:
            </Typography>
            <Typography mr={1} variant="body2">
              {page}
            </Typography>
            <Typography variant="body2" mr={1} color="textSecondary">
              de
            </Typography>
            <Typography mr={2} variant="body2">
              {Math.ceil(totalCount / pageSize)}
            </Typography>
            <Tooltip title="Página anterior">
              <span>
                <IconButton
                  onClick={handleBackButtonClick}
                  disabled={page === 1}
                  aria-label="previous page"
                >
                  <KeyboardArrowLeft />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Próxima página">
              <span>
                <IconButton
                  onClick={handleNextButtonClick}
                  disabled={page * pageSize >= totalCount}
                  aria-label="next page"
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
          return <div>Ocorreu um erro</div>;
        }

        if (categoriesNotinDisciplineData?.count === 0) {
          return (
            <List>
              <ListItem>
                <ListItemText primary="Não tem Escalões que ainda não tenham sido adicionados a esta Modalidade." />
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
                    Não existem escalões disponíveis para essa pesquisa.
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
                          {`${category.name} ${category.gender}`}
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
                                Idade
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`Mín. ${category.min_age ?? "N/A"} anos`}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`Máx. ${category.max_age ?? "N/A"} anos`}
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
                                Graduação
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`Mín. ${
                                  getGraduationFromValue(
                                    Number(category.min_grad),
                                  ) ?? "N/A"
                                }`}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`Máx. ${
                                  getGraduationFromValue(
                                    Number(category.max_grad),
                                  ) ?? "N/A"
                                }`}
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
                                Peso
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`Mín. ${
                                  category.min_weight
                                    ? `${category.min_weight} Kg`
                                    : "N/A"
                                }`}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`Máx. ${
                                  category.max_weight
                                    ? `${category.max_weight} Kg`
                                    : "N/A"
                                }`}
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
                                  Equipa
                                </Typography>
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={`Máx. ${category.max_athletes} atletas`}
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
