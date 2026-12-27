import { Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { membersHooks } from "../../hooks";
import InfoBaseModal from "../base-modals/InfoBaseModal";

export default function DeleteMembersModal(
  props: Readonly<{
    /** The members to delete; the window is open while there is at least one. */
    ids: string[];
    onClose: () => void;
  }>,
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const removeMember = membersHooks.useDeleteMemberData();

  const handleConfirm = () => {
    if (props.ids.length === 1) {
      // Back to page 1, in case that was the last row of the last page.
      removeMember.mutate(props.ids[0], {
        onSuccess: () => navigate("/members/"),
      });
    } else {
      props.ids.forEach((id) => removeMember.mutate(id));
    }
    props.onClose();
  };

  return (
    <InfoBaseModal
      isModalOpen={props.ids.length > 0}
      handleModalClose={props.onClose}
      title={t("members.requests.deleteTitle")}
      subheader={t("members.requests.irreversible")}
      chipName={t("members.requests.confirmation")}
      size="sm"
      confirmColor="error"
      onSubmit={handleConfirm}
    >
      <Typography variant="body2" color="inherit">
        {t("members.requests.deleteSingle")}
      </Typography>
    </InfoBaseModal>
  );
}
