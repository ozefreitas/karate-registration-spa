import {
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  InputBase,
  Typography,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import SearchIcon from "@mui/icons-material/Search";
import { alpha, styled } from "@mui/material/styles";
import Slide from "@mui/material/Slide";
import type { TransitionProps } from "@mui/material/transitions";
import * as React from "react";
import { useTranslation } from "react-i18next";

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.action.hover, 0.5),
  "&:hover": {
    backgroundColor: alpha(theme.palette.action.hover, 0.8),
  },
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    width: "auto",
  },
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  width: "100%",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    [theme.breakpoints.up("sm")]: {
      width: "18ch",
      "&:focus": {
        width: "24ch",
      },
    },
  },
}));

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function SearchBaseComponent(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: () => void;
    title: string;
    subheader?: string;
    children: (searchQuery: string) => React.ReactNode;
    actions?: (searchQuery: string) => React.ReactNode;
    headerAction?: React.ReactNode;
    showSearch?: boolean;
    onSearchChange?: () => void;
    searchPlaceholder?: string;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
  }>,
) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = React.useState("");
  const searchPlaceholder = props.searchPlaceholder ?? t("common.search");

  const handleClose = () => {
    setSearchQuery("");
    props.handleModalClose();
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    props.onSearchChange?.();
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    props.onSearchChange?.();
  };

  return (
    <Dialog
      fullWidth
      maxWidth={props.size ?? "md"}
      open={props.isModalOpen}
      sx={{
        "& .MuiDialog-paper": {
          bgcolor: "background.paper",
          color: "text.primary",
        },
      }}
      onClose={handleClose}
      slots={{
        transition: Transition,
      }}
    >
      <DialogTitle
        sx={{
          borderTop: "4px solid",
          borderColor: "error.main",
          width: "100%",
        }}
      >
        <Grid
          container
          justifyContent="space-between"
          size={12}
          alignItems="flex-start"
          my={1}
          gap={2}
        >
          <Grid container direction="column" ml={1} spacing={1}>
            <Typography fontWeight="bold" variant="h5">
              {props.title}
            </Typography>
            {props.subheader && (
              <Typography variant="subtitle1">{props.subheader}</Typography>
            )}
            {props.showSearch !== false && (
              <Search>
                <SearchIconWrapper>
                  <SearchIcon />
                </SearchIconWrapper>
                <StyledInputBase
                  placeholder={searchPlaceholder}
                  inputProps={{
                    "aria-label": searchPlaceholder,
                  }}
                  endAdornment={
                    searchQuery ? (
                      <InputAdornment position="end">
                        <IconButton
                          sx={{ mr: 1 }}
                          aria-label={t("common.clearSearch")}
                          size="small"
                          onClick={handleClearSearch}
                        >
                          <Close fontSize="small" color="error" />
                        </IconButton>
                      </InputAdornment>
                    ) : null
                  }
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </Search>
            )}
          </Grid>
          <Grid
            container
            justifyContent={"flex-end"}
            wrap="nowrap"
            gap={1}
            sx={{ flex: 1 }}
          >
            {props.headerAction}
            <IconButton
              onClick={handleClose}
              aria-label={t("common.close")}
              sx={{
                bgcolor: "background.default",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Grid>
        </Grid>
      </DialogTitle>
      <DialogContent sx={{ mx: 1, pb: 0 }}>
        {props.children(searchQuery)}
      </DialogContent>
      {props.actions?.(searchQuery)}
    </Dialog>
  );
}
