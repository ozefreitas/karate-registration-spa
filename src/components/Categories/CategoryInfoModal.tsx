import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Divider,
  CircularProgress,
  Grid,
} from "@mui/material";
import { categoriesHooks } from "../../hooks";
import * as React from "react";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import { Category, Close } from "@mui/icons-material";
import { GraduationsOptions } from "../../config";
import { useTranslation } from "react-i18next";

// ── Sub-components ────────────────────────────────────────────────────────────

function InfoRow({
  label,
  value,
  type,
  emptyLabel,
}: Readonly<{
  label: string;
  value: string | number | null | undefined;
  type?: string;
  emptyLabel: string;
}>) {
  const isEmpty = value === null || value === undefined || value === "";
  return (
    <Grid
      container
      justifyContent={"space-between"}
      alignItems={"center"}
      py={1.5}
    >
      <Typography variant="body2" fontWeight={600} color="text.primary">
        {label}
      </Typography>
      {type === "graduation" ? (
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{ color: isEmpty ? "text.disabled" : "error.main" }}
        >
          {isEmpty
            ? emptyLabel
            : GraduationsOptions.find((item) => item.value === Number(value))
                ?.label}
        </Typography>
      ) : (
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{ color: isEmpty ? "text.disabled" : "error.main" }}
        >
          {isEmpty ? emptyLabel : String(value)}
        </Typography>
      )}
    </Grid>
  );
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
// ── Main component ────────────────────────────────────────────────────────────

export default function CategoryInfoModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    categoryId: any;
  }>,
) {
  const { t } = useTranslation();
  const { data: singleCategoryData, isLoading: isSingleCategoryDataLoading } =
    categoriesHooks.useFetchSingleCategory(props.categoryId);
  const categoryRows = singleCategoryData
    ? [
        {
          key: "name",
          label: t("categories.details.name"),
          value: singleCategoryData.name,
        },
        {
          key: "gender",
          label: t("categories.details.gender"),
          value: t(`members.genders.${singleCategoryData.gender}`, {
            defaultValue: singleCategoryData.gender,
          }),
        },
        {
          key: "min_age",
          label: t("categories.details.minimumAge"),
          value: singleCategoryData.min_age,
        },
        {
          key: "max_age",
          label: t("categories.details.maximumAge"),
          value: singleCategoryData.max_age,
        },
        {
          key: "min_grad",
          label: t("categories.details.minimumRank"),
          value: singleCategoryData.min_grad,
          type: "graduation",
        },
        {
          key: "max_grad",
          label: t("categories.details.maximumRank"),
          value: singleCategoryData.max_grad,
          type: "graduation",
        },
        {
          key: "min_weight",
          label: t("categories.details.minimumWeight"),
          value: singleCategoryData.min_weight,
        },
        {
          key: "max_weight",
          label: t("categories.details.maximumWeight"),
          value: singleCategoryData.max_weight,
        },
        {
          key: "max_athletes",
          label: t("categories.details.maximumAthletes"),
          value: singleCategoryData.max_athletes,
        },
      ]
    : [];

  return (
    <Dialog
      open={props.isModalOpen}
      onClose={props.handleModalClose}
      maxWidth="xs"
      fullWidth
      slots={{
        transition: Transition,
      }}
    >
      {/* Header */}
      <DialogTitle sx={{ p: 1, width: "100%" }}>
        <Grid
          size={12}
          container
          alignItems={"center"}
          justifyContent={"space-between"}
          p={2}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Grid container alignItems={"center"} gap={2}>
            <Grid
              container
              alignItems={"center"}
              justifyContent={"center"}
              color="error.contrastText"
              bgcolor="error.main"
              borderRadius={2}
              width={35}
              height={35}
            >
              <Category sx={{ fontSize: 20 }} />
            </Grid>
            <Typography variant="h6" fontWeight={700} color="text.primary">
              {singleCategoryData
                ? t("categories.details.namedTitle", {
                    name: singleCategoryData.name,
                  })
                : t("categories.details.title")}
            </Typography>
          </Grid>
          <IconButton
            onClick={props.handleModalClose}
            aria-label={t("common.close")}
            sx={{
              bgcolor: "background.default",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Grid>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ p: 4, py: 1, pb: 2 }}>
        {isSingleCategoryDataLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} color="error" />
          </Box>
        )}
        {!isSingleCategoryDataLoading &&
          singleCategoryData &&
          categoryRows.map((row, i, arr) => (
            <Box key={row.label}>
              <InfoRow
                label={row.label}
                value={row.value}
                type={row.type}
                emptyLabel={t("categories.details.notAvailable")}
              />
              {i < arr.length - 1 && (
                <Divider sx={{ borderColor: "divider" }} />
              )}
            </Box>
          ))}
      </DialogContent>
    </Dialog>
  );
}
