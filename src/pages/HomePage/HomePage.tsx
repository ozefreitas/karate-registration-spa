import { Card, CardHeader, CardContent, Grid } from "@mui/material";
import MembersHomeComponent from "../../components/home-cards/MembersHomeComponent";
import TeamsHomeComponent from "../../components/home-cards/TeamsHomeComponent";
import NextEventHomeComponent from "../../components/home-cards/NextEventHomeComponent";
import LastCompQualiHomeComponent from "../../components/home-cards/LastCompQualiHomeComponent";
import { useNavigate } from "react-router-dom";
import MissingMemberQuotasCard from "../../components/home-cards/MissingMemberQuotasCard";
import HomeSearch from "../../components/home-cards/HomeSearch";
import { useState } from "react";

export default function HomePage(props: Readonly<{ userRole: string }>) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <Grid size={12} container spacing={2}>
      <Card sx={{ mx: { xs: 1, sm: 2 }, width: "100%" }}>
        <CardHeader
          title={`Bem-vindo à plataforma de registos da ${
            import.meta.env.VITE_DISPLAY_BUTTON_SIGLA
          }.`}
          sx={{
            "& .MuiCardHeader-title": {
              fontWeight: "bold",
            },
          }}
        ></CardHeader>
        <CardContent>
          {props.userRole === "technician" ? (
            <>
              Contas técnicas apenas têm acesso ao monitor de resultados.
              Carregue <a href="/events/">aqui</a> ou remeta à barra lateral
              para aceder à listagem de Eventos. Apenas o Evento que estiver a
              decorrer no dia de hoje irão aparecer na lista.
            </>
          ) : (
            <>
              Este é o ecrã principal desta plataforma. Aqui poderá ver
              informações relevantes e rápidas, assim como notificações
              específicas para si. Dúvidas devem remeter para a página de{" "}
              <a href="/help/">Ajuda</a>.
            </>
          )}
        </CardContent>
      </Card>
      {props.userRole &&
        ["main_admin", "single_admin", "subed_club"].includes(
          props.userRole,
        ) && <HomeSearch query={searchQuery} setQuery={setSearchQuery} />}
      {props.userRole === "technician" ||
      props.userRole === "superuser" ? null : (
        <Grid container size={12} mx={{ xs: 1, sm: 2 }} mt={5} spacing={2}>
          <Grid size={{ xs: 12, md: 6 }} container spacing={2}>
            <MembersHomeComponent
              userRole={props.userRole}
            ></MembersHomeComponent>
            <TeamsHomeComponent userRole={props.userRole}></TeamsHomeComponent>
          </Grid>
          <Grid
            size={{ xs: 12, md: 6 }}
            container
            spacing={2}
            alignContent={"flex-start"}
          >
            <NextEventHomeComponent
              userRole={props.userRole}
            ></NextEventHomeComponent>
            <LastCompQualiHomeComponent
              userRole={props.userRole}
            ></LastCompQualiHomeComponent>
            {props.userRole === undefined ? null : (
              <MissingMemberQuotasCard
                userRole={props.userRole}
                onResolve={() => navigate("/members/")}
              />
            )}
          </Grid>
        </Grid>
      )}
    </Grid>
  );
}
