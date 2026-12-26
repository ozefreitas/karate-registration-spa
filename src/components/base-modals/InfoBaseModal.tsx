import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Button,
  Stack,
  Chip,
  Grid,
  IconButton,
  type ButtonProps,
} from "@mui/material";
import * as React from "react";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import { Close } from "@mui/icons-material";
import { useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function InfoBaseModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    chipName?: string;
    title: string;
    subheader?: string;
    children: any;
    onSubmit: any;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
    disableConfirm?: boolean;
    hideConfirm?: boolean;
    confirmColor?: ButtonProps["color"];
  }>,
) {
  const { t } = useTranslation();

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
      onClose={() => {
        props.handleModalClose();
      }}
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
          justifyContent={"space-between"}
          alignItems={"start"}
          my={1}
        >
          <Grid
            container
            direction={"column"}
            alignItems={"flex-start"}
            spacing={1}
            wrap="nowrap"
          >
            {props.chipName && (
              <Chip size="small" label={props.chipName}></Chip>
            )}
            <Typography fontWeight={"bold"} ml={1} variant="h5">
              {props.title}
            </Typography>
            <Typography ml={1} variant="subtitle1">
              {props.subheader}
            </Typography>
          </Grid>
          <IconButton
            onClick={props.handleModalClose}
            sx={{
              bgcolor: "background.default",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Grid>
      </DialogTitle>
      <DialogContent sx={{ mx: 1 }}>{props.children}</DialogContent>
      <DialogActions>
        <Stack
          direction={{
            xs: "row-reverse",
            sm: "row",
          }}
          sx={{
            p: 2,
            pt: 1,
            gap: 2,
            flexShrink: 0,
            alignSelf: { xs: "flex-end", sm: "center" },
          }}
        >
          <Button
            variant="text"
            onClick={() => {
              props.handleModalClose();
            }}
            sx={{
              color: "text.secondary",
              "&:hover": {
                bgcolor: "action.hover",
                boxShadow: "none",
                transform: "none",
              },
            }}
          >
            {t("common.back")}
          </Button>
          {!props.hideConfirm && (
            <Button
              color={props.confirmColor ?? "info"}
              variant="contained"
              disabled={props.disableConfirm}
              onClick={() => props.onSubmit()}
              sx={{
                "&:hover": {
                  boxShadow: "none",
                  transform: "none",
                },
              }}
            >
              {t("common.confirm")}
            </Button>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
