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
import { useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function NotificationActionModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    handleModalOpen: any;
    id?: string | Array<string>;
    mutation: any;
    setSelected: any;
  }>,
) {
  const { t } = useTranslation();
  const handleDelete = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    props.mutation(props.id);
    props.setSelected("");
    props.handleModalClose();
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
        <Typography variant="h5">
          {t("notifications.action.deleteTitle")}
        </Typography>
      </DialogTitle>
      <DialogContent
        sx={{
          borderBottom: "1px solid lightgrey",
          borderTop: "1px solid lightgrey",
        }}
      >
        <p>{t("notifications.action.deleteConfirmation")}</p>
        {t("notifications.action.deleteConsequence")}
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
            onClick={(e) => handleDelete(e)}
            variant="contained"
          >
            {t("common.confirm")}
          </Button>
          <Button
            size="small"
            onClick={() => {
              props.handleModalClose();
              props.setSelected("");
            }}
          >
            {t("common.cancel")}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
