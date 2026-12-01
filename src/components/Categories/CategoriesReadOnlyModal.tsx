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

export default function CategoriesReadOnlyModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: () => void;
    disciplineData: any;
    currentDisicpline: string;
  }>,
) {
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
      title={`Escalões para ${props.currentDisicpline}`}
      size="xs"
      onSearchChange={() => setPage(1)}
      actions={(searchQuery) => {
        const filteredCategories = getFilteredCategories(searchQuery);
        if (filteredCategories.length === 0) return null;

        return (
          <DialogActions sx={{ pr: 4, pb: 2 }}>
            <Typography variant="body2" mr={1} color="textSecondary">
              Página:
            </Typography>
            <Typography variant="body2" mr={1}>
              {page}
            </Typography>
            <Typography variant="body2" mr={1} color="textSecondary">
              de
            </Typography>
            <Typography variant="body2" mr={2}>
              {Math.ceil(filteredCategories.length / itemsPerPage)}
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
                  disabled={page * itemsPerPage >= filteredCategories.length}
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
                      Não existem escalões para essa pesquisa.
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
                    primary={`${category.name} ${category.gender}`}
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
                </ListItem>
              ))
            )}
          </List>
        );
      }}
    </SearchBaseComponent>
  );
}
