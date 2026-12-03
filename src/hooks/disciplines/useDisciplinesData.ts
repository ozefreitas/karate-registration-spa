import { useQuery } from "@tanstack/react-query";
import { DisciplinesService } from "../../openapi";

export const useFetchDisciplinesData = (
  eventId: string,
  restricted: boolean = false,
  is_coach?: boolean,
  is_team?: boolean,
  allRegistry: boolean = false,
) => {
  return useQuery({
    queryKey: ["disciplines", eventId, restricted, is_coach, is_team],
    queryFn: () =>
      DisciplinesService.disciplinesList(
        allRegistry,
        eventId,
        is_coach,
        is_team,
        undefined,
        undefined,
        restricted,
      ),
    refetchOnWindowFocus: false,
    enabled: !!eventId,
  });
};

export const useFetchSingleDisciplines = (
  disciplineId?: number,
  enabled = false,
) => {
  return useQuery({
    queryKey: ["single-discipline", disciplineId],
    queryFn: () => {
      if (disciplineId === undefined) {
        throw new Error("disciplineId is required");
      }
      return DisciplinesService.disciplinesRetrieve(disciplineId);
    },
    refetchOnWindowFocus: false,
    enabled: !!disciplineId && enabled,
  });
};
