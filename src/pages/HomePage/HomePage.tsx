import { useAuth } from "../../access/GlobalAuthProvider";
import { Card, CardHeader, CardContent, Grid } from "@mui/material";
import MembersHomeComponent from "../../components/home-cards/MembersHomeComponent";
import TeamsHomeComponent from "../../components/home-cards/TeamsHomeComponent";
import NextEventHomeComponent from "../../components/home-cards/NextEventHomeComponent";
import LastCompQualiHomeComponent from "../../components/home-cards/LastCompQualiHomeComponent";
import { useNavigate } from "react-router-dom";
import MissingMemberQuotasCard from "../../components/home-cards/MissingMemberQuotasCard";
import HomeSearch from "../../components/home-cards/HomeSearch";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function HomePage() {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <Grid size={12} container spacing={2}>
      <Card sx={{ mx: { xs: 1, sm: 2 }, width: "100%" }}>
        <CardHeader
          title={t("home.welcomeTitle", {
            platform: import.meta.env.VITE_DISPLAY_BUTTON_SIGLA,
          })}
          sx={{
            "& .MuiCardHeader-title": {
              fontWeight: "bold",
            },
          }}
        ></CardHeader>
        <CardContent>
          {userRole === "technician" ? (
            <>
              {t("home.technicianIntroBefore")}
              <a href="/events/">{t("home.technicianIntroLink")}</a>
              {t("home.technicianIntroAfter")}
            </>
          ) : (
            <>
              {t("home.introBefore")}
              <a href="/help/">{t("home.helpLink")}</a>
              {t("home.introAfter")}
            </>
          )}
        </CardContent>
      </Card>
      {userRole &&
        ["main_admin", "single_admin", "subed_club"].includes(userRole) && (
          <HomeSearch query={searchQuery} setQuery={setSearchQuery} />
        )}
      {userRole === "technician" || userRole === "superuser" ? null : (
        <Grid container size={12} spacing={2} mx={{ xs: 1, sm: 2 }}>
          <Grid
            size={{ xs: 12, md: 6 }}
            container
            alignContent={"flex-start"}
            spacing={2}
          >
            <MembersHomeComponent userRole={userRole}></MembersHomeComponent>
            <TeamsHomeComponent userRole={userRole}></TeamsHomeComponent>
          </Grid>
          <Grid
            size={{ xs: 12, md: 6 }}
            container
            spacing={2}
            alignContent={"flex-start"}
          >
            <NextEventHomeComponent
              userRole={userRole}
            ></NextEventHomeComponent>
            <LastCompQualiHomeComponent
              userRole={userRole}
            ></LastCompQualiHomeComponent>
            {userRole === "" ? null : (
              <MissingMemberQuotasCard
                userRole={userRole}
                onResolve={() => navigate("/members/")}
              />
            )}
          </Grid>
        </Grid>
      )}
    </Grid>
  );
}
