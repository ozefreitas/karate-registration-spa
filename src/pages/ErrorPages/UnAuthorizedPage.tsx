import { Button, Grid, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export default function UnAuthorizedPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <>
      <Grid sx={{ my: 10 }} container size={10} justifyContent="center">
        <Typography variant="h3">{t("unauthorized.title")}</Typography>
      </Grid>
      <Grid container justifyContent="center" sx={{ m: 2 }}>
        <Button variant="contained" size="large" onClick={() => navigate("/")}>
          {t("unauthorized.back")}
        </Button>
      </Grid>
    </>
  );
}
