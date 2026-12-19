import {
  DialogActions,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Divider,
  Typography,
  Tooltip,
  Grid,
  Checkbox,
  Box,
  CircularProgress,
  ListItemIcon,
  Chip,
} from "@mui/material";
import * as React from "react";
import { useState } from "react";
import { GraduationsOptions } from "../../config";
import {
  KeyboardArrowRight,
  KeyboardArrowLeft,
  Person,
} from "@mui/icons-material";
import { disciplinesHooks, membersHooks } from "../../hooks";
import { useSnackbar } from "notistack";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../access/GlobalAuthProvider";
import AddBaseModal from "../base-modals/AddBaseModal";

export default function CoachesModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    eventData: any;
    disciplineId: string;
  }>,
) {
  const { id: eventId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const userRole = user?.role;

  const [page, setPage] = useState<number>(0);

  const handleBackButtonClick = () => {
    setPage(page - 1);
  };

  const handleNextButtonClick = () => {
    setPage(page + 1);
  };

  const [checked, setChecked] = React.useState<string[]>([]);
  const { enqueueSnackbar } = useSnackbar();

  const handleToggle = (value: string) => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const addDisciplineMember = disciplinesHooks.useAddDisciplineMember();

  const handleIndividualsSubmit = (memberList: string[]) => {
    if (memberList.length === 0) {
      enqueueSnackbar("Tem de selecionar pelo menos um treinador!", {
        variant: "warning",
        anchorOrigin: {
          vertical: "top",
          horizontal: "center",
        },
        autoHideDuration: 5000,
        preventDuplicate: true,
      });
    } else {
      memberList.forEach((member: string) => {
        const memberData = {
          member_id: member,
          event_id: props.eventData.id,
        };
        const data = { disciplineId: props.disciplineId, data: memberData };
        addDisciplineMember.mutate(data);
      });
      setChecked([]);
      props.handleModalClose();
    }
  };

  const location = useLocation();

  const {
    data: coachesNotInEventData,
    isLoading: isCoachesNotInEventLoading,
    error: coachesNotInEventError,
    refetch,
  } = membersHooks.useFetchCoachesNotInEvent(
    eventId!,
    page + 1,
    10,
    props.disciplineId,
  );

  React.useEffect(() => {
    refetch();
  }, [location]);

  const getFilteredCoaches = (searchQuery: string) => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return coachesNotInEventData?.results ?? [];

    return coachesNotInEventData?.results.filter((member: any) => {
      return String(member.full_name ?? "")
        .toLowerCase()
        .includes(query);
    });
  };

  return (
    <AddBaseModal
      isModalOpen={props.isModalOpen}
      handleModalClose={() => {
        setPage(0);
        props.handleModalClose();
      }}
      title={`Inscrever Treinadores em ${props.eventData?.name}`}
      subheader="Selecione os treinadores que pretende inscrever neste evento."
      size="md"
      onSubmit={() => handleIndividualsSubmit(checked)}
      disableSubmit={coachesNotInEventData?.results.length === 0}
      actions={() =>
        coachesNotInEventData?.count === 0 ? null : (
          <DialogActions sx={{ pr: 4, pb: 2 }}>
            <>
              <Typography variant="body1" mr={1} color="textSecondary">
                Página:
              </Typography>
              <Typography mr={1}>{page + 1}</Typography>
              <Typography variant="body1" mr={1} color="textSecondary">
                de
              </Typography>
              <Typography mr={2}>
                {Math.ceil(coachesNotInEventData?.count! / 10)}
              </Typography>
              <Tooltip title="Página anterior">
                <span>
                  <IconButton
                    onClick={handleBackButtonClick}
                    disabled={page === 0}
                    aria-label="previous page"
                  >
                    <KeyboardArrowLeft />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Próxima página">
                <span>
                  <IconButton
                    onClick={handleNextButtonClick}
                    disabled={
                      !coachesNotInEventData?.count ||
                      coachesNotInEventData?.count <= (page + 1) * 10
                    }
                    aria-label="next page"
                  >
                    <KeyboardArrowRight />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          </DialogActions>
        )
      }
    >
      {(searchQuery) => {
        const filteredCoaches = getFilteredCoaches(searchQuery);

        return (
          <List sx={{ pb: 0 }}>
            {isCoachesNotInEventLoading ? (
              <Grid sx={{ mt: 3, p: 2 }} justifyContent="center" size={12}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <CircularProgress />
                </Box>
              </Grid>
            ) : coachesNotInEventError ? (
              <div>Ocorreu um erro</div>
            ) : filteredCoaches?.length === 0 ? (
              <ListItem>
                <ListItemText primary="Não tem Treinadores que ainda não estejam inscritos nesta prova."></ListItemText>
              </ListItem>
            ) : userRole === "free_club" && searchQuery === "" ? (
              <ListItem>
                <ListItemText primary="O seu plano não concede acesso à listagem de Treinadores. Pesquise pelo Nº de Indentificação ou nome, ou inicie uma subscrição."></ListItemText>
              </ListItem>
            ) : (
              filteredCoaches?.map((member, index: any) => (
                <ListItem
                  key={index}
                  disablePadding
                  secondaryAction={
                    <label>
                      <Checkbox
                        sx={{ "& .MuiSvgIcon-root": { fontSize: 22 } }}
                        edge="end"
                        onChange={() => handleToggle(member.id)}
                        checked={checked.includes(member.id)}
                        slotProps={{
                          input: {
                            "aria-labelledby": `checkbox-list-secondary-label-${member.full_name}`,
                          },
                        }}
                      />
                    </label>
                  }
                >
                  <ListItemButton
                    key={index}
                    onClick={() => {
                      handleToggle(member.id);
                    }}
                  >
                    <ListItemIcon>
                      <Person />
                    </ListItemIcon>
                    <ListItemText
                      primary={`${member.full_name}`}
                      secondary={
                        <Grid container spacing={2} mt={1}>
                          <Chip size="small" label={member.gender}></Chip>
                          <Chip
                            size="small"
                            label={`Graduação: ${
                              GraduationsOptions.find(
                                (grad: any) =>
                                  grad.value.toString() === member.graduation,
                              )?.label ?? "N/A"
                            }`}
                          ></Chip>
                        </Grid>
                      }
                    />
                  </ListItemButton>
                  <Divider />
                </ListItem>
              ))
            )}
          </List>
        );
      }}
    </AddBaseModal>
  );
}
