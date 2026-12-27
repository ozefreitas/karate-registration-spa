import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Button,
  Stack,
} from "@mui/material";
import * as React from "react";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import { eventsHooks } from "../../hooks";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function DeleteEventModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    id?: string | Array<string>;
  }>,
) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { mutate } = eventsHooks.useRemoveEvent();

  const handleDelete = (
    event: React.MouseEvent<HTMLElement>,
    id: string | Array<string> | undefined,
  ) => {
    event.stopPropagation();
    if (id !== undefined && typeof id === "string") {
      mutate(id, {
        onSuccess: () => {
          props.handleModalClose();
          navigate("/events/");
        },
      });
    }
  };

  return (
    <Dialog
      open={props.isModalOpen}
      onClose={props.handleModalClose}
      slots={{
        transition: Transition,
      }}
    >
      <DialogTitle>
        <Typography variant="h5">{t("events.delete.title")}</Typography>
      </DialogTitle>
      <DialogContent
        sx={{
          borderBottom: "1px solid lightgrey",
          borderTop: "1px solid lightgrey",
        }}
      >
        <p></p>
        {t("events.delete.confirmation")} <p></p> {t("events.delete.irreversible")}
      </DialogContent>
      <DialogActions>
        <Stack
          direction={{
            xs: "row-reverse",
            sm: "row",
          }}
          sx={{
            p: 2,
            gap: 3,
            flexShrink: 0,
            alignSelf: { xs: "flex-end", sm: "center" },
          }}
        >
          <Button
            size="small"
            onClick={(e) => handleDelete(e, props.id)}
            variant="contained"
          >
            {t("common.confirm")}
          </Button>
          <Button size="small" onClick={props.handleModalClose}>
            {t("common.cancel")}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
