import { useAuth } from "../../access/GlobalAuthProvider";
import {
  Grid,
  Box,
  CircularProgress,
  ListItem,
  ListItemText,
  Chip,
  Tooltip,
  IconButton,
  Button,
} from "@mui/material";
import { categoriesHooks } from "../../hooks";
import AddButton from "../../components/Buttons/AddButton";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import { useUrlPagination } from "../../components/Table/useUrlPagination";
import CategoryInfoModal from "../../components/Categories/CategoryInfoModal";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
import { useMemo, useState } from "react";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import CategoriesFilters from "../../components/filter_drawers/CategoriesFilters";
import { useForm } from "react-hook-form";
import CategoriesOrdering from "../../components/filter_drawers/CategoriesOrdering";
import { Check, Close, Add } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function CategoryStatusChip({ enabled }: Readonly<{ enabled: boolean }>) {
  const { t } = useTranslation();
  return (
    <Chip
      size="small"
      variant="outlined"
      icon={enabled ? <Check /> : <Close />}
      label={enabled ? t("common.yes") : t("common.no")}
      sx={(theme) => {
        const statusColor = enabled
          ? theme.palette.success
          : theme.palette.error;

        return {
          height: 26,
          borderRadius: 999,
          color:
            theme.palette.mode === "dark"
              ? statusColor.light
              : statusColor.dark,
          borderColor: alpha(statusColor.main, 0.4),
          bgcolor: alpha(
            statusColor.main,
            theme.palette.mode === "dark" ? 0.18 : 0.08,
          ),
          "& .MuiChip-icon": {
            color: "inherit",
            fontSize: 15,
            ml: 0.75,
          },
          "& .MuiChip-label": {
            px: 0.75,
            fontSize: "0.68rem",
            fontWeight: 700,
          },
        };
      }}
    />
  );
}

export default function CategoriesPage() {
  const { t } = useTranslation();
  const { userRole } = useAuth();
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const navigate = useNavigate();
  const { onPageChange, onPageSizeChange } = useUrlPagination({
    enabled: true,
    setPage,
    setPageSize,
  });

  const {
    control: filtersControl,
    reset: filtersReset,
    watch: filtersWatch,
    setValue: filtersSetValue,
    formState: { errors: filtersErrors },
    formState: { dirtyFields: filtersDirtyFields },
  } = useForm({
    defaultValues: {
      hasGrad: false,
      minGrad: true,
      maxGrad: true,
      hasAge: false,
      minAge: true,
      maxAge: true,
      hasWeight: false,
      minWeight: true,
      maxWeight: true,
      isMasculino: true,
      isFeminino: true,
    },
  });

  const {
    control: orderControl,
    watch: orderWatch,
    reset: orderReset,
    formState: { errors: orderErrors },
    formState: { dirtyFields: orderDirtyFields },
  } = useForm({
    defaultValues: {
      name: "",
      min_age: "min_age",
      max_age: "",
      min_grad: "",
      max_grad: "",
      min_weight: "",
      max_weight: "",
    },
  });

  const filtersChangedCount = Object.keys(filtersDirtyFields).length;
  const orderChangedCount = Object.keys(orderDirtyFields).length;

  const columnMaping = [
    { key: "name", label: t("categories.list.nameColumn") },
    { key: "gender", label: t("categories.list.genderColumn") },
    { key: "has_age", label: t("categories.list.ageLimit") },
    { key: "has_grad", label: t("categories.list.rankLimit") },
    { key: "has_weight", label: t("categories.list.weightLimit") },
    { key: "max_athletes", label: t("categories.list.teamLimit") },
  ];

  const [orderFields, setOrderFields] = useState([
    {
      key: "min_age",
      label: "categories.details.minimumAge",
      options: ["min_age", "-min_age"],
    },
    {
      key: "name",
      label: "categories.details.name",
      options: ["name", "-name"],
    },
    {
      key: "max_age",
      label: "categories.details.maximumAge",
      options: ["max_age", "-max_age"],
    },
    {
      key: "min_grad",
      label: "categories.details.minimumRank",
      options: ["min_grad", "-min_grad"],
    },
    {
      key: "max_grad",
      label: "categories.details.maximumRank",
      options: ["max_grad", "-max_grad"],
    },
    {
      key: "min_weight",
      label: "categories.details.minimumWeight",
      options: ["min_weight", "-min_weight"],
    },
    {
      key: "max_weight",
      label: "categories.details.maximumWeight",
      options: ["max_weight", "-max_weight"],
    },
  ]);

  const ordering = orderFields
    .map((f: any) => orderWatch(f.key))
    .filter(Boolean)
    .join(",");

  const selectedGender =
    filtersWatch("isMasculino") && filtersWatch("isFeminino")
      ? undefined
      : filtersWatch("isMasculino")
        ? "Masculino"
        : filtersWatch("isFeminino")
          ? "Feminino"
          : undefined;

  const {
    data: categoriesData,
    isLoading: isCategoriesLoading,
    error: categoriesError,
    refetch,
  } = categoriesHooks.useFetchCategoriesData(
    page,
    pageSize,
    ordering,
    selectedGender,
    filtersWatch("hasAge") ? !!filtersWatch("minAge") : undefined,
    filtersWatch("hasAge") ? !!filtersWatch("maxAge") : undefined,
    filtersWatch("hasGrad") ? !!filtersWatch("minGrad") : undefined,
    filtersWatch("hasGrad") ? !!filtersWatch("maxGrad") : undefined,
    filtersWatch("hasWeight") ? !!filtersWatch("minWeight") : undefined,
    filtersWatch("hasWeight") ? !!filtersWatch("maxWeight") : undefined,
  );

  // Memoize `rows` to compute only when `members` changes
  const categoryRows = useMemo(() => {
    return categoriesData?.results.map((category) => ({
      id: category.id,
      name: category.name,
      gender: t(`members.genders.${category.gender}`, {
        defaultValue: category.gender,
      }),
      has_age: <CategoryStatusChip enabled={category.has_age === "Sim"} />,
      has_grad: <CategoryStatusChip enabled={category.has_grad === "Sim"} />,
      has_weight: (
        <CategoryStatusChip enabled={category.has_weight === "Sim"} />
      ),
      max_athletes: (
        <CategoryStatusChip enabled={category.max_athletes !== null} />
      ),
    }));
  }, [categoriesData, t]);

  type CategoryRow = NonNullable<typeof categoryRows>[number];
  const [viewedCategoryId, setViewedCategoryId] = useState<string>("");
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  const [categoriesToDelete, setCategoriesToDelete] = useState<number[]>([]);

  const removeCategory = categoriesHooks.useDeleteCategory();

  const canSelectRows = ["main_admin", "superuser"].includes(userRole);

  const actions = useTableActions<CategoryRow>();
  const rowActions = [
    actions.view((category) => {
      setViewedCategoryId(String(category.id));
      setIsInfoModalOpen(true);
    }),
    ...(userRole === "main_admin"
      ? [
          actions.remove((category) =>
            setCategoriesToDelete([Number(category.id)]),
          ),
        ]
      : []),
  ];

  return (
    <>
      <PageInfoCard
        description={
          t("categories.list.description")
        }
        title={t("categories.list.title")}
      ></PageInfoCard>
      <Grid size={12} m={{ xs: 1, sm: 2, md: 4 }}>
        {categoriesError ? null : (
          <Grid
            sx={{ borderBottom: 1, borderColor: "divider" }}
            size={12}
            container
            spacing={1}
            mb={2}
            pb={1}
            justifyContent={
              userRole === "main_admin" ? "space-between" : "flex-end"
            }
            alignItems={"center"}
          >
            {userRole === "main_admin" ? (
              <Grid size={{ xs: 12, sm: 3 }}>
                <Grid
                  sx={{
                    display: { xs: "none", sm: "flex" },
                  }}
                >
                  <AddButton
                    borderless
                    label={t("categories.list.add")}
                    to="new_category/"
                  ></AddButton>
                </Grid>
                <Grid
                  sx={{
                    display: { xs: "flex", sm: "none" },
                  }}
                >
                  <Tooltip
                    placement="top"
                    title={t("categories.list.add")}
                  >
                    <IconButton
                      onClick={() => navigate("new_category/")}
                      sx={{
                        border: 1,
                        borderRadius: 3,
                        bgcolor: "#2e7d32",
                        "&:hover": { bgcolor: "#2e7d32" },
                      }}
                      color="success"
                      aria-label={t("categories.list.add")}
                    >
                      <Add sx={{ color: "white" }}></Add>
                    </IconButton>
                  </Tooltip>
                </Grid>
              </Grid>
            ) : null}
            <Grid container spacing={1}>
              <CategoriesOrdering
                isLoading={isCategoriesLoading}
                control={orderControl}
                reset={orderReset}
                errors={orderErrors}
                changedCount={orderChangedCount}
                orderFields={orderFields}
                setOrderFields={setOrderFields}
              ></CategoriesOrdering>
              <CategoriesFilters
                isLoading={isCategoriesLoading}
                control={filtersControl}
                reset={filtersReset}
                watch={filtersWatch}
                errors={filtersErrors}
                setValue={filtersSetValue}
                changedCount={filtersChangedCount}
              ></CategoriesFilters>
            </Grid>
          </Grid>
        )}
        {isCategoriesLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : categoriesError ? (
          <Grid sx={{ mt: 3 }} container justifyContent="center" size={12}>
            <ListItem>
              <ListItemText
                primary={t("categories.list.loadError")}
              ></ListItemText>
            </ListItem>
            <Button
              onClick={() => {
                filtersReset();
                orderReset();
                setPage(1);
                refetch();
              }}
            >
              {t("categories.list.refresh")}
            </Button>
          </Grid>
        ) : categoriesData === undefined ? null : (
          <DataTable
            rows={categoryRows ?? []}
            columns={columnMaping}
            actions={rowActions}
            onDeleteSelected={
              canSelectRows
                ? (categories) =>
                    setCategoriesToDelete(
                      categories.map((category) => Number(category.id)),
                    )
                : undefined
            }
            pagination={{
              page,
              pageSize,
              count: categoriesData.count,
              onPageChange,
              onPageSizeChange,
            }}
          />
        )}
      </Grid>
      <CategoryInfoModal
        isModalOpen={isInfoModalOpen}
        handleModalClose={() => setIsInfoModalOpen(false)}
        categoryId={viewedCategoryId}
      ></CategoryInfoModal>
      <ConfirmDeleteModal
        isOpen={categoriesToDelete.length > 0}
        title={t("deleteModal.titles.categories")}
        message={t("deleteModal.confirmations.categories.selected")}
        onConfirm={() =>
          categoriesToDelete.forEach((id) => removeCategory.mutate(id))
        }
        onClose={() => setCategoriesToDelete([])}
      ></ConfirmDeleteModal>
    </>
  );
}
