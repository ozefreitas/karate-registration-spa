import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import InfoBaseModal from "../base-modals/InfoBaseModal";

/** Asks before deleting. The page using it says what is deleted, and does it. */
export default function ConfirmDeleteModal(
  props: Readonly<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onClose: () => void;
  }>,
) {
  const { t } = useTranslation();

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={props.onClose}
      title={props.title}
      subheader={t("deleteModal.irreversible")}
      chipName={t("deleteModal.confirmation")}
      size="sm"
      confirmColor="error"
      onSubmit={() => {
        props.onConfirm();
        props.onClose();
      }}
    >
      <Typography variant="body2" color="inherit">
        {props.message}
      </Typography>
    </InfoBaseModal>
  );
}
