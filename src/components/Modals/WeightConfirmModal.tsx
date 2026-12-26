import { Typography, Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

export default function WeightConfirmModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    id?: string | null;
  }>,
) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <InfoBaseModal
      isModalOpen={props.isModalOpen}
      handleModalClose={() => {
        props.handleModalClose();
      }}
      title={t("members.requests.weightAdded")}
      onSubmit={() => navigate(`/events/${props.id}/individuals/`)}
      size="sm"
    >
      <Grid px={2}>
        <Typography>
          {t("members.requests.weightAddedSuccess")}
        </Typography>
      </Grid>
    </InfoBaseModal>
  );
}
